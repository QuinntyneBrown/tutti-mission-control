using System.Text.Json;

namespace MissionControl.Api;

internal sealed class Progress(BoardStore store)
{
    static Report? ReadReport(string json,long? through)
    {
        var report=JsonSerializer.Deserialize<Report>(json);
        if(through==null||report==null)return report;
        var jobs=report.Jobs?.Where(job=>job.ObservedAt==null ||
            DateTimeOffset.Parse(job.ObservedAt).ToUnixTimeMilliseconds()<=through.Value).ToArray();
        return report with { Result=null, Jobs=jobs };
    }

    public void Map(WebApplication app)
    {
        using var db=store.Open();
        db.Column("history","report","TEXT");
        db.Run("CREATE INDEX IF NOT EXISTS history_by_job ON history(job,id)");
        app.MapPost("/machine/report",(Report input,HttpRequest request)=>{
            if(input.Result?.Length>4096 || input.Jobs?.Any(j=>j==null || string.IsNullOrWhiteSpace(j.Id)
                || string.IsNullOrWhiteSpace(j.State) || j.ObservedAt!=null &&
                (!j.ObservedAt.EndsWith('Z') || !DateTimeOffset.TryParse(j.ObservedAt,out _)))==true)return Results.BadRequest();
            using var db=store.Open();
            return db.Write(()=>{
                if(MachineAccess.Authenticate(db,request) is not Machine m)return Results.StatusCode(403);
                var current=db.Rows("""
                    SELECT j.status,h.report FROM jobs j JOIN history h ON h.job=j.id
                    WHERE j.id=$0 AND j.claimant=$1 AND j.board=$2 ORDER BY h.id DESC LIMIT 1
                    """,r=>new {status=r.GetString(0),report=r.IsDBNull(1)?null:r.GetString(1)},input.Id,m.Id,m.Board)
                    .SingleOrDefault();
                if(current==null)return Results.StatusCode(403);
                var json=JsonSerializer.Serialize(input);
                if(json==current.report)return Results.NoContent();
                var allowed=current.status switch
                {
                    "Claimed"=>input.Status is "Running" or "Failed" ||
                        input.Status=="Claimed" && input.Jobs is {Length:>0} &&
                        input.Jobs.All(j=>j.State is "Accepted" or "Queued" or "Blocked"),
                    "Running"=>input.Status is "Running" or "Succeeded" or "Failed",
                    _=>false
                };
                if(!allowed)return Results.Conflict();
                if(input.Status is "Running" or "Claimed" &&
                    db.Rows("SELECT count(*) FROM history WHERE job=$0",r=>r.GetInt32(0),input.Id)[0]>=500)
                    return Results.Conflict();
                db.Run("UPDATE jobs SET status=$1 WHERE id=$0",input.Id,input.Status);
                db.Run("INSERT INTO history(job,status,actor,at,report) VALUES($0,$1,$2,$3,$4)",
                    input.Id,input.Status,m.Name,DateTime.UtcNow.ToString("O"),json);
                return Results.NoContent();
            });
        });
        app.MapGet("/api/boards/{id}/history/{job}",(string id,string job,long? through)=>{
            if(through<0||through>DateTimeOffset.MaxValue.ToUnixTimeMilliseconds())return Results.BadRequest();
            using var db=store.Open();
            var entries=db.Rows("""
                SELECT h.at,h.status,h.actor,h.report FROM history h JOIN jobs j ON h.job=j.id
                WHERE j.board=$0 AND j.id=$1 AND ($2='' OR substr(h.at,1,23)<=$2) ORDER BY h.id
                """,r=>new {at=r.GetString(0),status=r.GetString(1),actor=r.IsDBNull(2)?null:r.GetString(2),
                    report=r.IsDBNull(3)?null:ReadReport(r.GetString(3),through)},id,job,
                through.HasValue?Archive.Cutoff(through.Value):"");
            if(entries.Count==0&&through.HasValue&&db.Rows("SELECT id FROM jobs WHERE board=$0 AND id=$1",
                r=>r.GetString(0),id,job).Count!=0)return Results.Ok(entries);
            return entries.Count==0?Results.NotFound():Results.Ok(entries);
        });
    }
}
