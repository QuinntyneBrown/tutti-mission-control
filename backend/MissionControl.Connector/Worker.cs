using Tutti.MissionControl.Messages;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using MissionControl.Api;

internal sealed class Worker(HttpClient board,HttpClient local,HttpClient? presence,bool factoryEnabled,Journal journal,string name,bool jobs,bool results)
{
    void Save(Checkpoint? checkpoint)=>journal["state"]=checkpoint==null?null:JsonSerializer.Serialize(checkpoint);

    async Task<FactoryPeer[]?> ReadPeers()
    {
        if (presence is null) return null;
        try
        {
            var peers = await presence.GetFromJsonAsync<FactoryPeer[]>("/api/peers");
            if (peers is not null && FactoryPeer.Valid(peers)) return peers;
        }
        catch (Exception e) when (e is HttpRequestException or TaskCanceledException or JsonException)
        {
            // Discovery is optional. Still advertise and process pending jobs.
        }
        return null;
    }

    public async Task Tick(Template[] templates)
    {
        await Flush();
        bool reachable;
        try { using var check=await local.GetAsync("/api/jobs?limit=1"); reachable=check.IsSuccessStatusCode; }
        catch(HttpRequestException){reachable=false;}
        var activity = reachable && factoryEnabled && presence is not null ? FactoryReader.Read(presence) : null;
        using var ad=await board.PostAsJsonAsync("/machine/advertise",new {name,jobs,reachable,
            peers=reachable ? await ReadPeers() : null,
            factory=activity is null ? null : await activity,
            workflows=templates.Select(w=>new {w.Key,w.Title,w.Inputs})});
        ad.EnsureSuccessStatusCode();
        if(!reachable)return;
        var state=journal["state"] is string json?JsonSerializer.Deserialize<Checkpoint>(json)!
            :new Checkpoint(Guid.NewGuid().ToString(),[]);
        Save(state);
        using var response=await board.PostAsJsonAsync("/machine/claim",new {state.RequestId});
        if(response.StatusCode==HttpStatusCode.NoContent){Save(null);return;}
        var work=(await response.EnsureSuccessStatusCode().Content.ReadFromJsonAsync<Work>())!;
        if(work.Claimant!=journal["machine"])throw new InvalidOperationException("Wrong claimant.");
        // A retry must refer to the same confirmed transition, including after a restart.
        var confirmed=journal["confirmed"] is string saved?MessageJson.DeserializeObservation(saved):null;
        async Task Report(string status,string? result=null,string? execution=null,string? reason=null,string? jobState=null)
        {
            var refs=state.Jobs.Select((id,i)=>i<state.Step
                ?new JobReference(id,"Succeeded",null)
                :new JobReference(id,jobState??status,reason,jobState==null?null:confirmed?.At)).ToArray();
            using var reply=await board.PostAsJsonAsync("/machine/report",new Report(work.Id,status,result,refs,execution));
            reply.EnsureSuccessStatusCode();
            if(status is "Failed" or "Succeeded")Save(null);
        }
        if(state.Submitting){await Report("Failed","Submission uncertain. Inspect Tutti before retrying.");return;}
        var steps=work.Workflow is {} w?templates.SingleOrDefault(t=>t.Key==w.Key)?.Bind(w.Inputs)
            :jobs?[work.Prompt]:null;
        if(steps==null||steps.Length<=state.Step||steps.Any(string.IsNullOrWhiteSpace)){
            await Report("Failed","Local permission or workflow version changed.");return;
        }
        if(state.Step==state.Jobs.Length)
        {
            Save(state with {Submitting=true});
            var prompt=steps[state.Step];
            var title=new StringReader(prompt.Trim()).ReadLine()!;
            using var submit=await local.PostAsJsonAsync("/api/jobs",new {kind="custom",title=title[..Math.Min(200,title.Length)],
                prompt,dedupKey=$"dispatch:{state.RequestId}:{state.Step}",maxAttempts=1});
            var accepted=await submit.EnsureSuccessStatusCode().Content.ReadFromJsonAsync<JsonElement>();
            var id=accepted.GetProperty("jobId").GetGuid().ToString();
            state=state with {Jobs=[..state.Jobs,id]};
            Save(state);
        }
        var path="/api/jobs/"+state.Jobs[^1];
        // Reconcile against the authoritative snapshot even on an empty or interrupted event read.
        try
        {
            using var request = new HttpRequestMessage(HttpMethod.Get, path + "/events?include=status");
            request.Headers.Accept.ParseAdd("text/event-stream");
            using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(2));
            using var events = await local.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, timeout.Token);
            if (events.IsSuccessStatusCode && events.Content.Headers.ContentType?.MediaType == "text/event-stream")
            {
                await using var stream = await events.Content.ReadAsStreamAsync(timeout.Token);
                using var reader = new StreamReader(stream);
                // Use the first status notification as a wakeup. Ignore retry directives and keepalives.
                var isStatus = false;
                while (await reader.ReadLineAsync(timeout.Token) is string line)
                {
                    if (line.Length == 0) isStatus = false;
                    if (line.StartsWith("event:")) isStatus = line[6..].Trim() == "status";
                    if (isStatus && line.StartsWith("data:")) break;
                }
            }
        }
        catch(Exception e) when(e is IOException or HttpRequestException or OperationCanceledException) { }
        var run=await local.GetFromJsonAsync<JsonElement>(path);
        var status=run.GetProperty("status").GetString();
        if(status is "Queued" or "Blocked" or "Running" or "Succeeded" or "Failed" or "Cancelled")
        {
            var job=state.Jobs[^1];
            var unchanged=confirmed==null ? journal["last"]==job+":"+status :
                confirmed.Run==work.Id && confirmed.Job==job && confirmed.Value.GetProperty("status").GetString()==status;
            if(!unchanged)
            {
                var observation=new ObservationMessage(Guid.NewGuid().ToString(),work.Claimant,DateTime.UtcNow.ToString("O"),
                    work.Id,state.Jobs[^1],"state",JsonSerializer.SerializeToElement(new {status}));
                journal["pending"]=MessageJson.SerializeObservation(observation);
                await Flush();
                confirmed=observation;
            }
        }
        if(status is "Queued" or "Blocked")
        {
            var reason=run.TryGetProperty("waiting",out var waiting)&&waiting.ValueKind==JsonValueKind.Object
                &&waiting.TryGetProperty("message",out var message)?message.GetString():null;
            await Report(state.Step==0?"Claimed":"Running",reason:reason,jobState:status);
            return;
        }
        if(status is "Failed" or "Cancelled"){await Report("Failed");return;}
        var node=run.TryGetProperty("nodeName",out var n)?n.GetString():null;
        await Report("Running",execution:node);
        if(status!="Succeeded")return;
        if(state.Step+1<steps.Length){Save(state with {Step=state.Step+1});return;}
        string? answer=null;
        if(results&&work.Share&&run.TryGetProperty("result",out var r)&&r.ValueKind==JsonValueKind.Object
            &&r.TryGetProperty("outputFromSummary",out var source)&&source.ValueKind==JsonValueKind.False
            &&r.TryGetProperty("output",out var output)&&output.ValueKind==JsonValueKind.String)
        {
            var text=output.GetString()!;
            answer=text.Length<=4096?text:text[..4095]+"…";
        }
        await Report("Succeeded",answer,node);
    }

    async Task Flush()
    {
        if(journal["pending"] is not string json)return;
        using var body=new StringContent(json,System.Text.Encoding.UTF8,"application/json");
        using var response=await board.PostAsync("/machine/observe",body);
        response.EnsureSuccessStatusCode();
        journal["confirmed"]=json;
        journal["pending"]=null;
    }
}
