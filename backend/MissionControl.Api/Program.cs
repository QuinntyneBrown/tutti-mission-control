using MissionControl.Api;
using System.Collections.Concurrent;
using System.Net;
using System.Security.Cryptography;
using System.Text;

var builder = WebApplication.CreateBuilder(new WebApplicationOptions { Args = args,
    WebRootPath = Environment.GetEnvironmentVariable("DISPATCH_WEB") ?? "frontend/dist/mission/browser" });
var config = builder.Configuration;
var origin = config["DISPATCH_ORIGIN"];
if (!Uri.TryCreate(origin, UriKind.Absolute, out var site) || site.GetLeftPart(UriPartial.Authority) != origin ||
    site.UserInfo.Length != 0 || site.Scheme != "https" &&
    !(builder.Environment.IsDevelopment() && site.Scheme == "http" && site.Host == "127.0.0.1"))
    throw new InvalidOperationException("Set DISPATCH_ORIGIN to the public HTTPS origin.");
var localOwner=config["DISPATCH_LOCAL_OWNER"]=="1";
if (localOwner && origin is not ("https://tutti-mission-control.local" or "https://tutti-dispatch.local"))
    throw new InvalidOperationException("Local access requires https://tutti-mission-control.local or https://tutti-dispatch.local.");
var password=config["DISPATCH_PASSWORD"]??"";
if (!localOwner&&password.Length<20)
    throw new InvalidOperationException("Set DISPATCH_PASSWORD to at least 20 characters.");
builder.WebHost.UseUrls($"http://127.0.0.1:{int.Parse(config["DISPATCH_PORT"] ?? "4310")}");
var app = builder.Build();
var sessions = new ConcurrentDictionary<string, DateTime>();
var failures = new Queue<DateTime>();
var lifetime = TimeSpan.FromHours(12);
var cookie = new CookieOptions { HttpOnly = true, Secure = site.Scheme == "https",
    SameSite = SameSiteMode.Strict, Path = "/", MaxAge = lifetime };

app.Use(async (context, next) =>
{
    var request = context.Request;
    var response = context.Response;
    response.Headers.CacheControl = "no-store";
    response.Headers["X-Frame-Options"] = "DENY";
    if (!string.Equals(request.Host.Value, site.Authority, StringComparison.OrdinalIgnoreCase)
        || context.Connection.RemoteIpAddress is not { } ip || !IPAddress.IsLoopback(ip))
    {
        response.StatusCode = 403;
        return;
    }
    if (!request.Path.StartsWithSegments("/api")) { await next(); return; }
    if (request.Headers.ContainsKey("Authorization") ||
        (request.Headers.ContainsKey("Origin") && request.Headers.Origin != origin) ||
        (!HttpMethods.IsGet(request.Method) && (request.Headers.Origin != origin || !request.HasJsonContentType())))
    {
        response.StatusCode = 403;
        return;
    }
    if(localOwner)
    {
        if(request.Path.StartsWithSegments("/api/login") || request.Path.StartsWithSegments("/api/logout")){response.StatusCode=403;return;}
        await next();
        return;
    }
    if (request.Path != "/api/login" &&
        (!sessions.TryGetValue(request.Cookies["owner"] ?? "", out var expires) || expires <= DateTime.UtcNow))
    {
        response.StatusCode = 401;
        await response.WriteAsJsonAsync(new { loginRequired = true });
        return;
    }
    await next();
});
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapPost("/api/login", (Login input, HttpContext context) =>
{
    var now = DateTime.UtcNow;
    lock (failures)
    {
        while (failures.TryPeek(out var at) && at <= now.AddMinutes(-1)) failures.Dequeue();
        if (failures.Count >= 10) return Results.StatusCode(429);
        if (!CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(password),
            Encoding.UTF8.GetBytes(input.Password ?? "")))
        {
            failures.Enqueue(now);
            return Results.Unauthorized();
        }
    }
    foreach (var pair in sessions.Where(p => p.Value <= now)) sessions.TryRemove(pair.Key, out _);
    var token = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
    sessions[token] = now + lifetime;
    context.Response.Cookies.Append("owner", token, cookie);
    return Results.Ok(new { localOwner = false });
});
app.MapGet("/api/session", () => new { localOwner });
app.MapPost("/api/logout", (HttpContext context) =>
{
    sessions.TryRemove(context.Request.Cookies["owner"]!, out _);
    context.Response.Cookies.Delete("owner");
    return Results.NoContent();
});
var store = new BoardStore(config["DISPATCH_DB"] ?? "mission.db");
store.MapBoards(app);
new MachineAccess(store).Map(app);
new Claims(store).Map(app);
new Observations(store).Map(app);
new Archive(store).Map(app);
new Layouts(store).Map(app);
new MissionControl.Api.Progress(store).Map(app);
app.Run();
