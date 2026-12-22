using Microsoft.Data.Sqlite;
using System.Security.Cryptography;
using System.Text;

namespace MissionControl.Api;

internal sealed class MachineAccess(BoardStore store)
{
    static string Digest(string value) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(value)));
    static string Secret(int bytes) => Convert.ToHexString(RandomNumberGenerator.GetBytes(bytes));

    internal static Machine? Authenticate(SqliteConnection db, HttpRequest request)
    {
        var header = request.Headers.Authorization.ToString();
        if(!header.StartsWith("Bearer ",StringComparison.Ordinal)) return null;
        return db.Rows("SELECT id,board,name FROM machines WHERE digest=$0",
            r=>new Machine(r.GetString(0),r.GetString(1),r.GetString(2)),Digest(header[7..])).SingleOrDefault();
    }

    internal static object List(SqliteConnection db,string board) =>
        db.Rows("SELECT id,name FROM machines WHERE board=$0",r=>new {id=r.GetString(0),name=r.GetString(1)},board);

    public void Map(WebApplication app)
    {
        using var db=store.Open();
        db.Run("""
            CREATE TABLE IF NOT EXISTS codes(board TEXT PRIMARY KEY REFERENCES boards(id),digest TEXT UNIQUE,expires INTEGER);
            CREATE TABLE IF NOT EXISTS machines(id TEXT PRIMARY KEY,board TEXT REFERENCES boards(id),name TEXT,digest TEXT UNIQUE);
            """);
        app.MapPost("/api/boards/{id}/pair",(string id)=>{
            using var db=store.Open();
            var code=Secret(8);
            var expires=DateTimeOffset.UtcNow.AddMinutes(10);
            if(db.Run("INSERT OR REPLACE INTO codes SELECT id,$1,$2 FROM boards WHERE id=$0",
                id,Digest(code),expires.ToUnixTimeSeconds())!=1) return Results.StatusCode(403);
            return Results.Ok(new {code,expires});
        });
        app.MapPost("/machine/enroll",(Enrollment input)=>{
            if(string.IsNullOrWhiteSpace(input.Name)||input.Name.Length>100||string.IsNullOrWhiteSpace(input.Code))
                return Results.BadRequest();
            using var db=store.Open();
            return db.Write(()=>{
                var board=db.Rows("DELETE FROM codes WHERE digest=$0 AND expires>$1 RETURNING board",
                    r=>r.GetString(0),Digest(input.Code),DateTimeOffset.UtcNow.ToUnixTimeSeconds()).SingleOrDefault();
                if(board==null)return Results.StatusCode(403);
                var id=Guid.NewGuid().ToString();
                var token=Secret(32);
                db.Run("INSERT INTO machines(id,board,name,digest) VALUES($0,$1,$2,$3)",id,board,input.Name.Trim(),Digest(token));
                return Results.Ok(new {id,token});
            });
        });
        app.MapGet("/machine/session",(HttpRequest request)=>{
            using var db=store.Open();
            return Authenticate(db,request) is Machine m ? Results.Ok(m) : Results.StatusCode(403);
        });
        app.MapPost("/api/boards/{id}/revoke/{machine}",(string id,string machine)=>{
            using var db=store.Open();
            return db.Run("DELETE FROM machines WHERE id=$0 AND board=$1",machine,id)==1
                ? Results.NoContent() : Results.NotFound();
        });
    }
}
