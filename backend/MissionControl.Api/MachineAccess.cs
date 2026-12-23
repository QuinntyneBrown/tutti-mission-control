using System.Text.Json;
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

    internal static object List(SqliteConnection db,string board)
    {
        var cutoff = DateTimeOffset.UtcNow.ToUnixTimeSeconds() - 60;
        return db.Rows("SELECT id,name,jobs,contact,reachable,catalog,peers,factory FROM machines WHERE board=$0", r =>
        {
            var online = !r.IsDBNull(3) && r.GetInt64(3) >= cutoff;
            return new
            {
                id = r.GetString(0), name = r.GetString(1), jobs = r.GetBoolean(2),
                contact = r.IsDBNull(3) ? (DateTimeOffset?)null : DateTimeOffset.FromUnixTimeSeconds(r.GetInt64(3)),
                online,
                factory = online && !r.IsDBNull(7) ? JsonSerializer.Deserialize<FactorySnapshot>(r.GetString(7)) : null,
                peers = online && !r.IsDBNull(6) ? JsonSerializer.Deserialize<FactoryPeer[]>(r.GetString(6)) : null,
                workflows = JsonSerializer.Deserialize<Workflow[]>(r.GetString(5)),
                reachable = r.IsDBNull(4) ? (bool?)null : r.GetBoolean(4)
            };
        }, board);
    }

    internal static bool Permits(SqliteConnection db,string board,string? target) =>
        target==null || db.Rows("SELECT jobs FROM machines WHERE board=$0 AND id=$1",r=>r.GetBoolean(0),board,target).SingleOrDefault();

    public void Map(WebApplication app)
    {
        using var db=store.Open();
        db.Run("""
            CREATE TABLE IF NOT EXISTS codes(board TEXT PRIMARY KEY REFERENCES boards(id),digest TEXT UNIQUE,expires INTEGER);
            CREATE TABLE IF NOT EXISTS machines(id TEXT PRIMARY KEY,board TEXT REFERENCES boards(id),name TEXT,digest TEXT UNIQUE);
            """);
        db.Column("machines","jobs","INTEGER DEFAULT 0");
        db.Column("machines","contact","INTEGER");
        db.Column("machines","reachable","INTEGER");
        db.Column("machines","factory","TEXT");
        db.Column("machines","peers","TEXT");
        db.Column("machines","catalog","TEXT DEFAULT '[]'");
        app.MapPost("/machine/advertise",(Advertisement ad,HttpRequest request)=>{
            if(ad.Factory is {} factory && !factory.Valid())return Results.BadRequest();
            if(ad.Peers is {} peers && !FactoryPeer.Valid(peers))return Results.BadRequest();
            var catalog=ad.Workflows??[];
            if(catalog.Any(w=>w==null||string.IsNullOrWhiteSpace(w.Key)||string.IsNullOrWhiteSpace(w.Title)
                ||w.Inputs==null||w.Inputs.Any(i=>i==null||string.IsNullOrWhiteSpace(i.Name)||string.IsNullOrWhiteSpace(i.Label))
                ||w.Inputs.DistinctBy(i=>i.Name).Count()!=w.Inputs.Length)
                ||catalog.DistinctBy(w=>w.Key).Count()!=catalog.Length)return Results.BadRequest();
            if(string.IsNullOrWhiteSpace(ad.Name)||ad.Name.Length>100) return Results.BadRequest();
            using var db=store.Open();
            return db.Write(()=>{
                if(Authenticate(db,request) is not Machine m)return Results.StatusCode(403);
                db.Run("UPDATE machines SET name=$1,jobs=$2,contact=$3,reachable=$4,catalog=$5,peers=$6,factory=$7 WHERE id=$0",
                    m.Id,ad.Name.Trim(),ad.Jobs,DateTimeOffset.UtcNow.ToUnixTimeSeconds(),ad.Reachable,JsonSerializer.Serialize(catalog),
                    ad.Peers is null ? null : JsonSerializer.Serialize(ad.Peers),
                    ad.Factory is null ? null : JsonSerializer.Serialize(ad.Factory));
                return Results.NoContent();
            });
        });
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
