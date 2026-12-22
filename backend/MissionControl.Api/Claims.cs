using Microsoft.Data.Sqlite;
using Tutti.MissionControl.Messages;

namespace MissionControl.Api;

internal sealed class Claims(BoardStore store)
{
    internal void Map(WebApplication app)
    {
        using var db=store.Open();
        db.Column("jobs","claimant","TEXT");
        db.Column("jobs","claimRequest","TEXT");
        db.Column("history","actor","TEXT");
        db.Run("CREATE UNIQUE INDEX IF NOT EXISTS claim_requests ON jobs(claimant,claimRequest)");
        app.MapPost("/machine/claim",(ClaimRequest input,HttpRequest request)=>{
            if(string.IsNullOrWhiteSpace(input.RequestId))return Results.BadRequest();
            using var db=store.Open();
            return db.Write(()=>MachineAccess.Authenticate(db,request) is Machine m
                ? Claim(db,m,input.RequestId) : Results.StatusCode(403));
        });
    }

    static IResult Claim(SqliteConnection db,Machine machine,string request)
    {
        var id=db.Rows("SELECT id FROM jobs WHERE claimant=$0 AND claimRequest=$1",
            r=>r.GetString(0),machine.Id,request).SingleOrDefault();
        if(id==null)
        {
            id=db.Rows("""
                SELECT j.id FROM jobs j JOIN machines m ON m.board=j.board
                WHERE m.id=$0 AND j.status='Ready' AND (j.machine IS NULL OR j.machine=m.id)
                AND ((j.workflow IS NULL AND m.jobs=1) OR EXISTS (
                  SELECT 1 FROM json_each(m.catalog) WHERE json_extract(value,'$.Key')=json_extract(j.workflow,'$.key')
                )) ORDER BY j.rowid LIMIT 1
                """,r=>r.GetString(0),machine.Id).SingleOrDefault();
            if(id==null)return Results.NoContent();
            if(db.Run("UPDATE jobs SET claimant=$1,claimRequest=$2,status='Claimed' WHERE id=$0 AND status='Ready'",
                id,machine.Id,request)!=1)return Results.Conflict();
            db.Run("INSERT INTO history(job,status,actor,at) VALUES($0,'Claimed',$1,$2)",
                id,machine.Name,DateTime.UtcNow.ToString("O"));
        }
        var work=db.Rows("""
            SELECT prompt,workflow,share FROM jobs WHERE id=$0 AND status IN ('Claimed','Running')
            """,r=>new {id,claimant=machine.Id,prompt=r.GetString(0),share=r.GetBoolean(2),
                workflow=r.IsDBNull(1)?null:MessageJson.DeserializeSubmitWorkflow(r.GetString(1))},id).SingleOrDefault();
        return work==null ? Results.NoContent() : Results.Ok(work);
    }
}
