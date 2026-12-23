// Non-claiming setup companion for the stock connector. All origin guards run in the launcher.
// No job creation or claim routes. Only standard input carries setup secrets.
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using MissionControl.Api;

static string Setting(string key) => Environment.GetEnvironmentVariable(key)
    ?? throw new InvalidOperationException();
static HttpClient Open(string origin) => new(new HttpClientHandler {
    AllowAutoRedirect = false, UseCookies = false, UseProxy = false
}) { BaseAddress = new Uri(origin), Timeout = TimeSpan.FromSeconds(10) };
static bool Scoped(HttpResponseMessage r) =>
    r.Headers.TryGetValues("X-Tutti-Scope", out var scopes)
    && scopes.SequenceEqual(["home-machines-v1"]);

int failure = 10;
try
{
    var action = args.Single();
    if (action is not ("Boundary" or "Probe" or "Pair" or "Check" or "Guard")) return 10;
    var name = Setting("DISPATCH_NAME");
    var path = Setting("DISPATCH_JOURNAL");
    var origin = new Uri(Setting("DISPATCH_URL"));
    using var board = new HttpClient(MachineTransport.Create(origin)) {
        BaseAddress = origin, Timeout = TimeSpan.FromSeconds(10)
    };
    using var local = Open(Setting("TUTTI_URL"));
    using var presence = Open(Setting("TUTTI_URL"));
    presence.Timeout = TimeSpan.FromSeconds(2);
    var identity = $"{board.BaseAddress}|{local.BaseAddress}";
    failure = 11;
    using var probe = await board.GetAsync("/machine/session", HttpCompletionOption.ResponseHeadersRead);
    if (probe.StatusCode != HttpStatusCode.Forbidden || !Scoped(probe)) return 11;
    if (action != "Guard")
    {
        foreach (var route in new[] { "/", "/api/session" })
        {
            using var denied = await board.GetAsync(route, HttpCompletionOption.ResponseHeadersRead);
            if (denied.StatusCode is not (HttpStatusCode.NotFound or HttpStatusCode.Forbidden)) return 11;
        }
        if (action == "Boundary") return 0;
        failure = 12;
        local.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer",
            Console.ReadLine() ?? throw new InvalidOperationException());
        using var ready = await local.GetAsync("/api/jobs?limit=1");
        if (!ready.IsSuccessStatusCode) return 12;
        using var sample = await JsonDocument.ParseAsync(await ready.Content.ReadAsStreamAsync());
        if (sample.RootElement.GetProperty("items").ValueKind != JsonValueKind.Array) return 12;
    }
    if (action == "Probe") return 0;

    failure = 13;
    if (action == "Pair")
    {
        var code = Console.ReadLine();
        if (code is null || !System.Text.RegularExpressions.Regex.IsMatch(code, "^[A-F0-9]{16}$")) return 14;
        if (File.Exists(path) || File.Exists(path + ".lock")) return 13;
        // Never retry an uncertain enrollment automatically, even if SQLite fails.
        using var intent = new FileStream(path + ".attempt", FileMode.CreateNew, FileAccess.Write, FileShare.None);
        using var fresh = new Journal(path, identity);
        if (fresh["machine"] is not null || fresh["token"] is not null) return 13;
        failure = 15;
        using var enroll = await board.PostAsJsonAsync("/machine/enroll", new { name, code });
        if (enroll.StatusCode != HttpStatusCode.OK) return 15;
        var result = await enroll.Content.ReadFromJsonAsync<JsonElement>();
        var id = result.GetProperty("id").GetGuid();
        var secret = result.GetProperty("token").GetString();
        if (id == Guid.Empty || string.IsNullOrWhiteSpace(secret)) return 15;
        fresh["machine"] = id.ToString();
        fresh["token"] = secret;
    }
    failure = 13;
    if (!File.Exists(path) || new FileInfo(path).Length == 0) return 13;
    using var journal = new Journal(path, identity);
    if (journal["token"] is not string token || journal["machine"] is not string machine) return 13;
    failure = 16;
    board.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
    using var session = await board.GetAsync("/machine/session");
    if (session.StatusCode != HttpStatusCode.OK || !Scoped(session)) return 16;
    var who = await session.Content.ReadFromJsonAsync<JsonElement>();
    if (who.GetProperty("id").GetString() != machine || who.GetProperty("board").GetString() != "home"
        || who.GetProperty("name").GetString() != name) return 16;
    if (action == "Guard") return 0;

    failure = 17;
    var snapshot = await FactoryReader.Read(presence);
    FactoryPeer[]? peers = null;
    try {
        var list = await presence.GetFromJsonAsync<FactoryPeer[]>("/api/peers");
        if (list is not null && FactoryPeer.Valid(list)) peers = list;
    } catch (Exception) { /* Never send invalid discovery data. */ }
    using var ad = await board.PostAsJsonAsync("/machine/advertise",
        new { name, jobs = false, reachable = true, factory = snapshot, peers, workflows = Array.Empty<object>() });
    if (ad.StatusCode != HttpStatusCode.NoContent) return 17;
    if (snapshot?.Cpu is null || peers is null) return 18;
    if (!snapshot.Accepting || snapshot.Slots < 1) return 19;
    return 0;
}
catch (Exception) { return failure; }
