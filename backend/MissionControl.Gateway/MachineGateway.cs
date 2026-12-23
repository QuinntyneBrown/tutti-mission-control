using System.Net;
using System.Security.Cryptography.X509Certificates;
using Microsoft.AspNetCore.Connections.Features;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.Server.Kestrel.Core;

internal static class MachineGateway
{
    const string Name = "machines.home.arpa";

    internal static async Task Run(WebApplicationBuilder builder, X509Certificate2 certificate)
    {
        var config = builder.Configuration;
        var bind = MachineAddress.Parse(config["MACHINE_BIND"]);
        var peer = MachineAddress.Parse(config["MACHINE_PEER"]);
        var upstream = new Uri($"http://127.0.0.1:{int.Parse(config["DISPATCH_PORT"]!)}/");
        var port = int.Parse(config["GATEWAY_PORT"]!);
        builder.Logging.AddFilter("Microsoft.AspNetCore.Hosting.Diagnostics", LogLevel.Warning);
        builder.WebHost.ConfigureKestrel(options => options.Listen(bind, port, listener =>
        {
            listener.Protocols = HttpProtocols.Http1;
            listener.Use(next => connection =>
                connection.RemoteEndPoint is IPEndPoint remote && remote.Address.Equals(peer)
                    ? next(connection) : Task.CompletedTask);
            listener.UseHttps(https => https.ServerCertificateSelector = (_, _) => certificate);
        }));
        var app = builder.Build();
        using var client = new HttpClient(new SocketsHttpHandler {
            AllowAutoRedirect = false, UseProxy = false, UseCookies = false
        }) { BaseAddress = upstream, Timeout = TimeSpan.FromSeconds(20) };
        app.Run(context => Forward(context, client, peer));
        await app.RunAsync();
    }

    static async Task Forward(HttpContext context, HttpClient client, IPAddress peer)
    {
        var request = context.Request;
        var response = context.Response;
        response.Headers.CacheControl = "no-store";
        var authority = context.Connection.LocalPort == 443 ? Name : $"{Name}:{context.Connection.LocalPort}";
        if (!peer.Equals(context.Connection.RemoteIpAddress) || !request.IsHttps ||
            request.Host.Value != authority || context.Features.Get<ITlsHandshakeFeature>()?.HostName != Name)
        {
            response.StatusCode = 421;
            return;
        }

        var target = context.Features.Get<IHttpRequestFeature>()?.RawTarget;
        var session = request.Method == "GET" && target == "/machine/session";
        var post = request.Method == "POST" && target is "/machine/enroll" or "/machine/advertise"
            or "/machine/claim" or "/machine/observe" or "/machine/report";
        if (session) response.Headers["X-Tutti-Scope"] = "home-machines-v1";
        if ((!session && !post) || request.Headers.Keys.Any(h =>
            h.Equals("X-Method-Override",StringComparison.OrdinalIgnoreCase) ||
            h.Equals("X-HTTP-Method",StringComparison.OrdinalIgnoreCase) ||
            h.Equals("X-HTTP-Method-Override",StringComparison.OrdinalIgnoreCase)))
        {
            response.StatusCode = 404;
            return;
        }
        if (post && !request.HasJsonContentType())
        {
            response.StatusCode = 415;
            return;
        }
        using var message = new HttpRequestMessage(post ? HttpMethod.Post : HttpMethod.Get, target);
        message.Headers.Host = "tutti-mission-control.local";
        if (request.Headers.Authorization.Count == 1)
            message.Headers.TryAddWithoutValidation("Authorization", request.Headers.Authorization.ToString());
        if (post)
        {
            message.Content = new StreamContent(request.Body);
            message.Content.Headers.ContentType = new("application/json");
        }
        try
        {
            using var reply = await client.SendAsync(message, context.RequestAborted);
            response.StatusCode = (int)reply.StatusCode;
            if (reply.StatusCode != HttpStatusCode.NoContent)
            {
                response.ContentType = "application/json";
                await reply.Content.CopyToAsync(response.Body, context.RequestAborted);
            }
        }
        catch (Exception e) when (e is HttpRequestException or OperationCanceledException)
        {
            if (!response.HasStarted) response.StatusCode = 502;
        }
    }
}
