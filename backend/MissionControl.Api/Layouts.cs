using System.Text.Json;
namespace MissionControl.Api;

internal sealed class Layouts(BoardStore store)
{
    public void Map(WebApplication app)
    {
        using var db = store.Open();
        db.Column("boards", "layout", "TEXT");
        db.Column("boards", "revision", "INTEGER DEFAULT 0");
        app.MapGet("/api/boards/{id}/layout", (string id) =>
        {
            using var db = store.Open();
            var raw = db.Rows("SELECT coalesce(layout,'null') FROM boards WHERE id=$0", r => r.GetString(0), id).SingleOrDefault();
            if (raw == null) return Results.StatusCode(403);
            if (raw == "null") return Results.Text("null", "application/json");
            var parsed = JsonSerializer.Deserialize<Layout>(raw, JsonSerializerOptions.Web);
            if (parsed == null) return Results.Text("null", "application/json");
            var normalized = LayoutValidator.NormalizeForRead(parsed);
            return Results.Text(JsonSerializer.Serialize(normalized, JsonSerializerOptions.Web), "application/json");
        });
        app.MapPost("/api/boards/{id}/layout", (string id, Layout layout) =>
        {
            using var db = store.Open();
            var existingRaw = db.Rows("SELECT coalesce(layout,'null') FROM boards WHERE id=$0", r => r.GetString(0), id).SingleOrDefault();
            if (existingRaw == null) return Results.StatusCode(403);
            var existing = existingRaw == "null" ? null : JsonSerializer.Deserialize<Layout>(existingRaw, JsonSerializerOptions.Web);
            var machines = db.Rows("SELECT id FROM machines WHERE board=$0", r => r.GetString(0), id).ToHashSet();
            if (!LayoutValidator.TryValidate(layout, existing, machines, out var normalized) || normalized == null)
                return Results.BadRequest();

            var saved = normalized with { Revision = layout.Revision + 1 };
            return db.Run("UPDATE boards SET revision=revision+1,layout=$0 WHERE id=$1 AND revision=$2",
                JsonSerializer.Serialize(saved, JsonSerializerOptions.Web), id, layout.Revision) == 1
                ? Results.Ok(saved) : Results.Conflict();
        });
    }
}
