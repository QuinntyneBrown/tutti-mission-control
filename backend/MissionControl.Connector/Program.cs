using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;

static string? Env(string key)=>Environment.GetEnvironmentVariable(key);
static string Required(string key)=>Env(key)??throw new InvalidOperationException("Set "+key);

static HttpClient Client(string origin,bool local)
{
    var uri=new Uri(origin);
    if(origin!=uri.GetLeftPart(UriPartial.Authority)||uri.UserInfo.Length!=0||
        !(uri.Scheme=="https"&&(!local||origin=="https://tutti.local") ||
          uri.Scheme=="http"&&uri.Host=="127.0.0.1"))
        throw new InvalidOperationException("Invalid service origin.");
    var handler = !local && (Env("DISPATCH_ADDRESS") != null || Env("DISPATCH_CA") != null)
        ? MachineTransport.Create(uri) : new HttpClientHandler{AllowAutoRedirect=false,UseCookies=false};
    return new HttpClient(handler)
        {BaseAddress=uri,Timeout=TimeSpan.FromSeconds(20)};
}

using var board=Client(Required("DISPATCH_URL"),false);
using var local=Client(Env("TUTTI_URL")??"https://tutti.local",true);
local.DefaultRequestHeaders.Authorization=new AuthenticationHeaderValue("Bearer",Required("TUTTI_TOKEN"));
var name=Required("DISPATCH_NAME");
using var journal=new Journal(Required("DISPATCH_JOURNAL"),$"{board.BaseAddress}|{local.BaseAddress}");
if(journal["token"]==null)
{
    using var pair=await board.PostAsJsonAsync("/machine/enroll",new {name,code=Required("DISPATCH_PAIR_CODE")});
    var result=await pair.EnsureSuccessStatusCode().Content.ReadFromJsonAsync<JsonElement>();
    journal["machine"]=result.GetProperty("id").GetString();
    journal["token"]=result.GetProperty("token").GetString();
}
board.DefaultRequestHeaders.Authorization=new AuthenticationHeaderValue("Bearer",journal["token"]);
// Peer presence is a local Tutti read. Keep job credentials on the job client.
var factoryEnabled=Env("DISPATCH_FACTORY")=="1";
using var presence=factoryEnabled || Env("DISPATCH_PEERS")=="1" ? Client(local.BaseAddress!.GetLeftPart(UriPartial.Authority),true) : null;
if(presence is not null) presence.Timeout=TimeSpan.FromSeconds(2);
var worker=new Worker(board,local,presence,factoryEnabled,journal,name,Env("DISPATCH_JOBS")=="1",Env("DISPATCH_RESULTS")=="1");
do
{
    try
    {
        var templates=Env("DISPATCH_TEMPLATES") is string file
            ? JsonSerializer.Deserialize<Template[]>(File.ReadAllText(file),JsonSerializerOptions.Web)! : [];
        await worker.Tick(templates);
    }
    catch(Exception e) when(!args.Contains("--once") && e is HttpRequestException or TaskCanceledException)
    {
        Console.Error.WriteLine("Connection interrupted. Retrying from journal.");
    }
    if(args.Contains("--once")) break;
    await Task.Delay(10000);
}while(true);
