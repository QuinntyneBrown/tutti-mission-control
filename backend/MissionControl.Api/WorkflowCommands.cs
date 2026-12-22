using Microsoft.Data.Sqlite;
using System.Text.Json;
using Tutti.MissionControl.Messages;

namespace MissionControl.Api;

internal static class WorkflowCommands
{
    public static bool Accepts(Workflow workflow,JsonElement inputs)
    {
        var fields=inputs.EnumerateObject().ToArray();
        return fields.DistinctBy(f=>f.Name).Count()==fields.Length &&
            fields.All(f=>f.Value.ValueKind==JsonValueKind.String && workflow.Inputs.Any(i=>i.Name==f.Name)) &&
            workflow.Inputs.Where(i=>i.Required).All(i=>inputs.TryGetProperty(i.Name,out var value)
                && !string.IsNullOrWhiteSpace(value.GetString()));
    }

    public static IResult Submit(SqliteConnection db,string board,SubmitWorkflowMessage job,bool share)
    {
        if(string.IsNullOrWhiteSpace(job.SubmissionId))return Results.BadRequest();
        var payload=MessageJson.SerializeSubmitWorkflow(job);
        var existing=db.Rows("SELECT id,created,workflow,share FROM jobs WHERE board=$0 AND submission=$1",
            r=>new {id=r.GetString(0),at=r.GetString(1),share=r.GetBoolean(3),json=r.IsDBNull(2)?null:r.GetString(2)},board,job.SubmissionId).SingleOrDefault();
        if(existing!=null)return existing.json==payload&&existing.share==share
            ? Results.Ok(new JobReceiptMessage(existing.id,"Ready",existing.at)) : Results.Conflict();
        var choices=db.Rows("SELECT catalog FROM machines WHERE board=$0 AND ($1='' OR id=$1)",
            r=>JsonSerializer.Deserialize<Workflow[]>(r.GetString(0))!,board,job.Machine)
            .SelectMany(c=>c).Where(w=>w.Key==job.Key).ToArray();
        if(choices.Length==0)return Results.StatusCode(412);
        if(!choices.All(w=>Accepts(w,job.Inputs)))return Results.BadRequest();
        var id=Guid.NewGuid().ToString();
        var now=DateTime.UtcNow.ToString("O");
        db.Run("""
            INSERT INTO jobs(id,board,submission,title,prompt,status,created,machine,workflow,share)
            VALUES($0,$1,$2,$3,'','Ready',$4,NULLIF($5,''),$6,$7)
            """,id,board,job.SubmissionId,choices[0].Title,now,job.Machine,payload,share);
        db.Run("INSERT INTO history(job,status,at) VALUES($0,'Ready',$1)",id,now);
        return Results.Ok(new JobReceiptMessage(id,"Ready",now));
    }
}
