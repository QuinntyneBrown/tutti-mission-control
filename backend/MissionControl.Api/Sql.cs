using Microsoft.Data.Sqlite;

namespace MissionControl.Api;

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

    public static IResult Write(this SqliteConnection db, Func<IResult> action)
    {
        db.Run("BEGIN IMMEDIATE");
        try
        {
            var result = action();
            db.Run(result is IStatusCodeHttpResult { StatusCode: >= 400 } ? "ROLLBACK" : "COMMIT");
            return result;
        }
        catch { db.Run("ROLLBACK"); throw; }
    }

    public static void Column(this SqliteConnection db,string table,string name,string definition)
    {
        if(!db.Rows($"PRAGMA table_info({table})",r=>r.GetString(1)).Contains(name))
            db.Run($"ALTER TABLE {table} ADD COLUMN {name} {definition}");
    }
}
