using Microsoft.Data.Sqlite;

internal sealed class Journal : IDisposable
{
    readonly SqliteConnection db;
    readonly FileStream lease;

    internal Journal(string path,string identity)
    {
        lease = new FileStream(path+".lock",FileMode.OpenOrCreate,FileAccess.ReadWrite,FileShare.None);
        db = new SqliteConnection(new SqliteConnectionStringBuilder{DataSource=path,Pooling=false}.ToString());
        db.Open();
        if(!OperatingSystem.IsWindows()) File.SetUnixFileMode(path,UnixFileMode.UserRead|UnixFileMode.UserWrite);
        using var cmd=db.CreateCommand();
        cmd.CommandText="CREATE TABLE IF NOT EXISTS journal(key TEXT PRIMARY KEY,value TEXT)";
        cmd.ExecuteNonQuery();
        if(this["identity"] is string existing && existing!=identity)
            throw new InvalidOperationException("Use a separate journal for this installation.");
        this["identity"]=identity;
    }

    internal string? this[string key]
    {
        get
        {
            using var cmd=db.CreateCommand();
            cmd.CommandText="SELECT value FROM journal WHERE key=$key";
            cmd.Parameters.AddWithValue("$key",key);
            return cmd.ExecuteScalar() as string;
        }
        set
        {
            using var cmd=db.CreateCommand();
            cmd.CommandText="INSERT OR REPLACE INTO journal VALUES($key,$value)";
            cmd.Parameters.AddWithValue("$key",key);
            cmd.Parameters.AddWithValue("$value",(object?)value??DBNull.Value);
            cmd.ExecuteNonQuery();
        }
    }
    public void Dispose(){db.Dispose();lease.Dispose();}
}
