using System.Net;
using System.Security.Cryptography.X509Certificates;
using Microsoft.AspNetCore.Connections.Features;
using Yarp.ReverseProxy.Forwarder;

var builder=WebApplication.CreateBuilder(args);
var config=builder.Configuration;
using var certificate=X509Certificate2.CreateFromPemFile(config["GATEWAY_CERT"]!,config["GATEWAY_KEY"]!);
if (config["MACHINE_BIND"] != null || config["MACHINE_PEER"] != null)
{
    await MachineGateway.Run(builder, certificate);
    return;
}
builder.WebHost.ConfigureKestrel(options=>options.Listen(IPAddress.Loopback,
    int.Parse(config["GATEWAY_PORT"]??"443"),listen=>listen.UseHttps(tls=>tls.ServerCertificateSelector=(_,_)=>certificate)));
builder.Services.AddHttpForwarder();
var app=builder.Build();
using var client=new HttpMessageInvoker(new SocketsHttpHandler{
    UseCookies=false,AllowAutoRedirect=false,UseProxy=false
});
var board="http://127.0.0.1:"+int.Parse(config["DISPATCH_PORT"]??"4310");
var tutti="http://127.0.0.1:"+int.Parse(config["TUTTI_PORT"]!);
var forwarder=app.Services.GetRequiredService<IHttpForwarder>();
app.Run(async context=>{
    var sni=context.Features.Get<ITlsHandshakeFeature>()?.HostName;
    var host=context.Request.Host.Value?.ToLowerInvariant();
    if(context.Connection.RemoteIpAddress is not {} peer||!IPAddress.IsLoopback(peer)
        ||host is not ("tutti-mission-control.local" or "tutti-dispatch.local" or "tutti.local")
        ||!string.Equals(host,sni,StringComparison.OrdinalIgnoreCase))
    {
        context.Response.StatusCode=421;
        return;
    }
    var error=await forwarder.SendAsync(context,host=="tutti.local"?tutti:board,client,
        new ForwarderRequestConfig(),new SiteHeaders());
    if(error!=ForwarderError.None&&!context.Response.HasStarted)context.Response.StatusCode=502;
});
app.Run();
