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
}
