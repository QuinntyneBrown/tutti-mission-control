using System.Text.Json;
using Microsoft.Data.Sqlite;
using Tutti.MissionControl.Messages;

namespace MissionControl.Api;

public sealed class BoardStore(string path)
{
    public JobReceiptMessage Submit(string board, SubmitJobMessage job,string? machine=null,bool share=false)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(board);
        ArgumentException.ThrowIfNullOrWhiteSpace(job.SubmissionId);
        ArgumentException.ThrowIfNullOrWhiteSpace(job.Prompt);

        using var db = Open();
        Schema(db);
        using var transaction = db.BeginTransaction(deferred: false);
        using var command = db.CreateCommand();
        command.Transaction = transaction;
        command.Parameters.AddWithValue("$board", board);
        command.Parameters.AddWithValue("$submission", job.SubmissionId);
        command.CommandText = "SELECT id, prompt, created,machine,share FROM jobs WHERE board=$board AND submission=$submission";
        using (var row = command.ExecuteReader())
        {
            if (row.Read())
            {
                if (row.GetString(1) != job.Prompt || (row.IsDBNull(3)?null:row.GetString(3))!=machine || row.GetBoolean(4)!=share) throw new SubmissionConflictException();
                return new(row.GetString(0), "Ready", row.GetString(2));
            }
        }

        if(machine!=null)
        {
            command.CommandText="SELECT jobs FROM machines WHERE board=$board AND id=$machine";
            command.Parameters.AddWithValue("$machine",machine);
            if(command.ExecuteScalar() is not 1L)throw new ArgumentException("Invalid assignment");
        }
        else command.Parameters.AddWithValue("$machine",DBNull.Value);
        command.Parameters.AddWithValue("$share",share);
        var receipt = new JobReceiptMessage(Guid.NewGuid().ToString(), "Ready", DateTime.UtcNow.ToString("O"));
        command.Parameters.AddWithValue("$id", receipt.ItemId);
        command.Parameters.AddWithValue("$at", receipt.CreatedAt);
        command.Parameters.AddWithValue("$prompt", job.Prompt);
        command.Parameters.AddWithValue("$title", new StringReader(job.Prompt.Trim()).ReadLine()!.Trim());
        command.CommandText = """
            INSERT INTO jobs (id, board, submission, title, prompt, status, created,machine,share)
                VALUES ($id, $board, $submission, $title, $prompt, 'Ready', $at,$machine,$share);
            INSERT INTO history (job, status, at) VALUES ($id, 'Ready', $at);
            """;
        command.ExecuteNonQuery();
        transaction.Commit();
        return receipt;
    }
    static void Schema(SqliteConnection db)
    {
        db.Run( """
            CREATE TABLE IF NOT EXISTS jobs (
                id TEXT PRIMARY KEY NOT NULL, board TEXT NOT NULL, submission TEXT NOT NULL,
                title TEXT NOT NULL, prompt TEXT NOT NULL, machine TEXT, status TEXT NOT NULL,
                created TEXT NOT NULL, share INTEGER DEFAULT 0, UNIQUE(board, submission)
            );
            CREATE TABLE IF NOT EXISTS history (
                id INTEGER PRIMARY KEY, job TEXT NOT NULL REFERENCES jobs(id),
                status TEXT NOT NULL, at TEXT NOT NULL
            );
            """);
    }
    internal SqliteConnection Open()
    {
        var db = new SqliteConnection(new SqliteConnectionStringBuilder {
            DataSource = path, ForeignKeys = true
        }.ToString());
        db.Open();
        return db;
    }

    public void MapBoards(WebApplication app)
    {
        using var db = Open();
        db.Run("""
            CREATE TABLE IF NOT EXISTS boards(id TEXT PRIMARY KEY, name TEXT UNIQUE COLLATE NOCASE);
            INSERT OR IGNORE INTO boards(id,name) VALUES('home','Home');
            """);
        Schema(db);
        db.Column("jobs","share","INTEGER DEFAULT 0");
        db.Column("jobs","workflow","TEXT");
        app.MapPost("/api/boards/{id}/workflows", async (string id,HttpRequest request)=>{
            using var reader=new StreamReader(request.Body);
            try
            {
                var job=MessageJson.DeserializeSubmitWorkflow(await reader.ReadToEndAsync());
                using var db=Open();
                return db.Write(()=>WorkflowCommands.Submit(db,id,job,request.Query["share"]=="1"));
            }
            catch(JsonException){return Results.BadRequest();}
        });
        app.MapPost("/api/boards/{id}/jobs", async (string id, HttpRequest request) =>
        {
            using var db = Open();
            if (!Exists(db,id)) return Results.StatusCode(403);
            try
            {
                using var reader = new StreamReader(request.Body);
                var job = MessageJson.DeserializeSubmitJob(await reader.ReadToEndAsync());
                return Results.Text(MessageJson.SerializeJobReceipt(Submit(id,job,request.Query["machine"].FirstOrDefault(),request.Query["share"]=="1")), "application/json");
            }
            catch (SubmissionConflictException) { return Results.Conflict(); }
            catch (Exception e) when (e is ArgumentException or JsonException) { return Results.BadRequest(); }
        });
        app.MapPost("/api/boards/{id}/drafts", (string id, Draft draft) =>
        {
            if (string.IsNullOrWhiteSpace(draft.Title) || string.IsNullOrWhiteSpace(draft.Description))
                return Results.BadRequest();
            using var db = Open();
            if (!Exists(db,id)) return Results.StatusCode(403);
            var job = Guid.NewGuid().ToString();
            var now = DateTime.UtcNow.ToString("O");
            return db.Write(() =>
            {
                if(!MachineAccess.Permits(db,id,draft.Machine))return Results.BadRequest();
                db.Run("INSERT INTO jobs(id,board,submission,title,prompt,status,created,machine) VALUES($0,$1,$0,$2,$3,'Backlog',$4,$5)",
                    job,id,draft.Title.Trim(),draft.Description,now,draft.Machine);
                db.Run("INSERT INTO history(job,status,at) VALUES($0,'Backlog',$1)",job,now);
                return Results.Ok(new {id=job});
            });
        });
        app.MapPost("/api/boards/{id}/release/{job}", (string id,string job,Release input) =>
        {
            using var db = Open();
            return db.Write(() =>
            {
                var saved=db.Rows("SELECT machine FROM jobs WHERE id=$0 AND board=$1",
                    r=>r.IsDBNull(0)?null:r.GetString(0),job,id).SingleOrDefault();
                var pin=input.Machine==""?null:input.Machine??saved;
                if(pin!=saved&&!MachineAccess.Permits(db,id,pin))return Results.BadRequest();
                if(db.Run("UPDATE jobs SET status='Ready',machine=$2,share=$3 WHERE board=$0 AND id=$1 AND status='Backlog'",id,job,pin,input.Share)!=1)
                    return Results.Conflict();
                var now = DateTime.UtcNow.ToString("O");
                db.Run("INSERT INTO history(job,status,at) VALUES($0,'Ready',$1)",job,now);
                return Results.Ok(new JobReceiptMessage(job,"Ready",now));
            });
        });
        app.MapGet("/api/boards", () =>
        {
            using var db = Open();
            return db.Rows("SELECT id,name FROM boards ORDER BY rowid", r => new Board(r.GetString(0),r.GetString(1)));
        });
        app.MapPost("/api/boards", (CreateBoard input) =>
        {
            if (string.IsNullOrWhiteSpace(input.Name) || input.Name.Length > 100) return Results.BadRequest();
            var board = new Board(Guid.NewGuid().ToString(), input.Name.Trim());
            using var db = Open();
            return db.Run("INSERT OR IGNORE INTO boards(id,name) VALUES($0,$1)",board.Id,board.Name)==1
                ? Results.Ok(board) : Results.Conflict();
        });
        app.MapPost("/api/boards/{id}/rename", (string id, RenameBoard input) =>
        {
            if (string.IsNullOrWhiteSpace(input.Name) || input.Name.Length > 100)
                return Results.BadRequest();

            using var db = Open();
            if (!Exists(db, id)) return Results.StatusCode(403);

            var name = input.Name.Trim();
            return db.Run("UPDATE OR IGNORE boards SET name=$0 WHERE id=$1", name, id) == 1
                ? Results.Ok(new Board(id, name))
                : Results.Conflict();
        });
        app.MapGet("/api/boards/{id}", (string id) =>
        {
            using var db = Open();
            if (!Exists(db,id)) return Results.StatusCode(403);
            return Results.Ok(new { id, machines = MachineAccess.List(db,id), items = db.Rows(
                "SELECT id,title,status,created,prompt,machine,claimant FROM jobs WHERE board=$0 ORDER BY rowid DESC",
                r=>new {id=r.GetString(0),title=r.GetString(1),status=r.GetString(2),created=r.GetString(3),prompt=r.GetString(4),machine=r.IsDBNull(5)?null:r.GetString(5),claimant=r.IsDBNull(6)?null:r.GetString(6)},id) });
        });
    }

    static bool Exists(SqliteConnection db,string id) =>
        db.Rows("SELECT id FROM boards WHERE id=$0",r=>r.GetString(0),id).Count == 1;
}
