using Microsoft.Data.Sqlite;

using Tutti.MissionControl.Messages;
using System.Text.Json;
namespace MissionControl.Api;

public sealed partial class BoardStore
{
    private record Board(string Id, string Name);
    private record CreateBoard(string Name);

    private SqliteConnection Open()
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
            INSERT OR IGNORE INTO boards VALUES('home','Home');
            """);
        Schema(db);
        app.MapPost("/api/boards/{id}/jobs", async (string id, HttpRequest request) =>
        {
            using var db = Open();
            if (!Exists(db,id)) return Results.StatusCode(403);
            try
            {
                using var reader = new StreamReader(request.Body);
                var job = MessageJson.DeserializeSubmitJob(await reader.ReadToEndAsync());
                return Results.Text(MessageJson.SerializeJobReceipt(Submit(id,job)), "application/json");
            }
            catch (SubmissionConflictException) { return Results.Conflict(); }
            catch (Exception e) when (e is ArgumentException or JsonException) { return Results.BadRequest(); }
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
            return db.Run("INSERT OR IGNORE INTO boards VALUES($0,$1)",board.Id,board.Name)==1
                ? Results.Ok(board) : Results.Conflict();
        });
        app.MapGet("/api/boards/{id}", (string id) =>
        {
            using var db = Open();
            if (!Exists(db,id)) return Results.StatusCode(403);
            return Results.Ok(new { id, items = db.Rows(
                "SELECT id,title,status,created FROM jobs WHERE board=$0 ORDER BY rowid DESC",
                r=>new {id=r.GetString(0),title=r.GetString(1),status=r.GetString(2),created=r.GetString(3)},id) });
        });
    }

    static bool Exists(SqliteConnection db,string id) =>
        db.Rows("SELECT id FROM boards WHERE id=$0",r=>r.GetString(0),id).Count == 1;
}

static class Sql
{
    static SqliteCommand Command(SqliteConnection db,string sql,object?[] values)
    {
        var cmd = db.CreateCommand();
        cmd.CommandText = sql;
        for (int i=0; i<values.Length; i++) cmd.Parameters.AddWithValue("$"+i,values[i]??DBNull.Value);
        return cmd;
    }

    public static int Run(this SqliteConnection db,string sql,params object?[] values)
    {
        using var cmd = Command(db,sql,values);
        return cmd.ExecuteNonQuery();
    }

    public static List<T> Rows<T>(this SqliteConnection db,string sql,Func<SqliteDataReader,T> read,params object?[] values)
    {
        using var cmd = Command(db,sql,values);
        using var rows = cmd.ExecuteReader();
        List<T> list = [];
        while(rows.Read()) list.Add(read(rows));
        return list;
    }
}
