using Microsoft.Data.Sqlite;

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
            return Results.Ok(new { id, items = Array.Empty<object>() });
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
