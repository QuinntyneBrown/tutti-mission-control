using Microsoft.Data.Sqlite;
using System.Text.Json;
using Tutti.MissionControl.Messages;

namespace MissionControl.Api;

internal sealed class Observations(BoardStore store)
{
    static bool Valid(ObservationMessage input)
    {
        var fields=input.Value.EnumerateObject().ToArray();
        if(fields.Length!=1 || string.IsNullOrWhiteSpace(input.Id) || input.Id.Length>128 ||
            !input.At.EndsWith('Z') || !DateTimeOffset.TryParse(input.At,out var at) || at>DateTimeOffset.UtcNow.AddMinutes(1))
            return false;
        var field=fields[0];
        return input.Key switch
        {
            "active" or "waiting"=>field.Name=="count" && field.Value.ValueKind==JsonValueKind.Number
                && field.Value.TryGetInt32(out var count) && count>=0,
            "state"=>input.Run.Length>0 && input.Job.Length>0 && field.Name=="status"
                && field.Value.ValueKind==JsonValueKind.String && field.Value.GetString() is
                    "Accepted" or "Queued" or "Blocked" or "Running" or "Failed" or "Cancelled" or "Interrupted" or "Succeeded",
            _=>false
        };
    }

    static IResult Record(SqliteConnection db,HttpRequest request,ObservationMessage input)
    {
        var machine=MachineAccess.Authenticate(db,request);
        if(machine==null||machine.Id!=input.Source)return Results.StatusCode(403);
        if(!Valid(input))return Results.BadRequest();
        if(input.Run!="" && db.Rows("SELECT id FROM jobs WHERE board=$0 AND claimant=$1 AND id=$2",
            r=>r.GetString(0),machine.Board,machine.Id,input.Run).Count==0)return Results.StatusCode(403);
        var json=MessageJson.SerializeObservation(input);
        var old=db.Rows("SELECT seq,received,payload FROM observations WHERE board=$0 AND source=$1 AND id=$2",
            r=>new {sequence=r.GetInt64(0),received=r.GetString(1),payload=r.GetString(2)},machine.Board,machine.Id,input.Id)
            .SingleOrDefault();
        if(old!=null)return old.payload==json?Results.Ok(new {old.sequence,old.received}):Results.Conflict();
        var received=DateTime.UtcNow.ToString("O");
        var sequence=db.Rows("""
            INSERT INTO observations(board,source,id,seq,received,observed,payload)
            SELECT $0,$1,$2,COALESCE(MAX(seq),0)+1,$3,$4,$5 FROM observations WHERE board=$0 RETURNING seq
            """,r=>r.GetInt64(0),machine.Board,machine.Id,input.Id,received,
            DateTimeOffset.Parse(input.At).ToUnixTimeMilliseconds(),json).Single();
        return Results.Ok(new {sequence,received});
    }

    public void Map(WebApplication app)
    {
        using var db=store.Open();
        db.Run("""
            CREATE TABLE IF NOT EXISTS observations(board TEXT,source TEXT,id TEXT,seq INTEGER,received TEXT,
                observed INTEGER,payload TEXT,PRIMARY KEY(board,seq),UNIQUE(board,source,id));
            CREATE INDEX IF NOT EXISTS timeline ON observations(board,observed,seq);
            """);
        app.MapGet("/api/boards/{id}/observations",(string id,string? after)=>{
            using var db=store.Open();
            if(db.Rows("SELECT id FROM boards WHERE id=$0",r=>r.GetString(0),id).Count==0)
                return Results.StatusCode(403);
            var high=db.Rows("SELECT COALESCE(MAX(seq),0) FROM observations WHERE board=$0",r=>r.GetInt64(0),id)[0];
            var cursor=Math.Max(0,high-2000);
            if(after!=null)
            {
                if(!after.StartsWith(id+".",StringComparison.Ordinal) ||
                    !long.TryParse(after[(id.Length+1)..],out cursor) || cursor<0) return Results.BadRequest();
                if(cursor>high||high-cursor>2000)return Results.StatusCode(410);
            }
            return Results.Ok(db.Rows("""
                SELECT seq,payload,observed FROM observations WHERE board=$0 AND seq>$1 AND seq<=$2 ORDER BY seq
                """,r=>new {sequence=r.GetInt64(0),data=MessageJson.DeserializeObservation(r.GetString(1)),time=r.GetInt64(2)},id,cursor,high));
        });
        app.MapPost("/machine/observe",async (HttpRequest request)=>{
            try
            {
                using var reader=new StreamReader(request.Body);
                var input=MessageJson.DeserializeObservation(await reader.ReadToEndAsync());
                using var db=store.Open();
                return db.Write(()=>Record(db,request,input));
            }
            catch(JsonException){return Results.BadRequest();}
        });
    }
}
