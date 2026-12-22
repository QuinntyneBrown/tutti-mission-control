using Microsoft.Data.Sqlite;
using Tutti.MissionControl.Messages;

namespace MissionControl.Api;

public sealed class SubmissionConflictException : Exception;

public sealed partial class BoardStore(string path)
{
    public JobReceiptMessage Submit(string board, SubmitJobMessage job)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(board);
        ArgumentException.ThrowIfNullOrWhiteSpace(job.SubmissionId);
        ArgumentException.ThrowIfNullOrWhiteSpace(job.Prompt);

        using var db = new SqliteConnection(new SqliteConnectionStringBuilder {
            DataSource = path, ForeignKeys = true
        }.ToString());
        db.Open();
        using var transaction = db.BeginTransaction(deferred: false);
        using var command = db.CreateCommand();
        command.Transaction = transaction;
        command.CommandText = """
            CREATE TABLE IF NOT EXISTS jobs (
                id TEXT PRIMARY KEY NOT NULL, board TEXT NOT NULL, submission TEXT NOT NULL,
                title TEXT NOT NULL, prompt TEXT NOT NULL, machine TEXT, status TEXT NOT NULL,
                created TEXT NOT NULL, UNIQUE(board, submission)
            );
            CREATE TABLE IF NOT EXISTS history (
                id INTEGER PRIMARY KEY, job TEXT NOT NULL REFERENCES jobs(id),
                status TEXT NOT NULL, at TEXT NOT NULL
            );
            """;
        command.ExecuteNonQuery();
        command.Parameters.AddWithValue("$board", board);
        command.Parameters.AddWithValue("$submission", job.SubmissionId);
        command.CommandText = "SELECT id, prompt, created FROM jobs WHERE board=$board AND submission=$submission";
        using (var row = command.ExecuteReader())
        {
            if (row.Read())
            {
                if (row.GetString(1) != job.Prompt) throw new SubmissionConflictException();
                return new(row.GetString(0), "Ready", row.GetString(2));
            }
        }

        var receipt = new JobReceiptMessage(Guid.NewGuid().ToString(), "Ready", DateTime.UtcNow.ToString("O"));
        command.Parameters.AddWithValue("$id", receipt.ItemId);
        command.Parameters.AddWithValue("$at", receipt.CreatedAt);
        command.Parameters.AddWithValue("$prompt", job.Prompt);
        command.Parameters.AddWithValue("$title", new StringReader(job.Prompt.Trim()).ReadLine()!.Trim());
        command.CommandText = """
            INSERT INTO jobs (id, board, submission, title, prompt, status, created)
                VALUES ($id, $board, $submission, $title, $prompt, 'Ready', $at);
            INSERT INTO history (job, status, at) VALUES ($id, 'Ready', $at);
            """;
        command.ExecuteNonQuery();
        transaction.Commit();
        return receipt;
    }
}
