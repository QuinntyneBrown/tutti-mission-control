using System.Text.Json;

namespace MissionControl.Api;

internal sealed class Progress(BoardStore store)
{
    public void Map(WebApplication app)
    {
        using var db=store.Open();
        db.Column("history","report","TEXT");
        db.Run("CREATE INDEX IF NOT EXISTS history_by_job ON history(job,id)");
        app.MapPost("/machine/report",(Report input,HttpRequest request)=>{
            if(input.Result?.Length>4096 || input.Jobs?.Any(j=>j==null || string.IsNullOrWhiteSpace(j.Id)
                || string.IsNullOrWhiteSpace(j.State))==true)return Results.BadRequest();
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
        app.MapGet("/api/boards/{id}/history/{job}",(string id,string job)=>{
            using var db=store.Open();
            var entries=db.Rows("""
                SELECT h.at,h.status,h.actor,h.report FROM history h JOIN jobs j ON h.job=j.id
                WHERE j.board=$0 AND j.id=$1 ORDER BY h.id
                """,r=>new {at=r.GetString(0),status=r.GetString(1),actor=r.IsDBNull(2)?null:r.GetString(2),
                    report=r.IsDBNull(3)?null:JsonSerializer.Deserialize<Report>(r.GetString(3))},id,job);
            return entries.Count==0?Results.NotFound():Results.Ok(entries);
        });
    }
}
