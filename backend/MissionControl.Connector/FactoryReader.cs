using System.Net.Http.Json;
using System.Text.Json;
using MissionControl.Api;

internal static class FactoryReader
{
    public static async Task<FactorySnapshot?> Read(HttpClient client)
    {
        try
        {
            var node = client.GetFromJsonAsync<JsonElement>("/api/node");
            var metrics = client.GetStringAsync("/api/metrics");
            var jobs = client.GetFromJsonAsync<JsonElement>("/api/jobs?limit=100");
            await Task.WhenAll(node,metrics,jobs);
            var info = await node;
            var counts = new Dictionary<string,int>();
            foreach (var line in (await metrics).Split('\n'))
            {
                if (!line.StartsWith("jobs{status=\"",StringComparison.Ordinal)) continue;
                var parts = line.Split('"');
                if (parts.Length == 3 && parts[2].StartsWith("} ") && int.TryParse(parts[2][2..],out var count))
                    counts[parts[1]] = count;
            }
            var recent = (await jobs).GetProperty("items").Deserialize<RecentJob[]>(JsonSerializerOptions.Web);
            if (recent is null) return null;
            var snapshot = new FactorySnapshot(
                info.TryGetProperty("cpu",out var cpu) && cpu.ValueKind == JsonValueKind.Number ? cpu.GetInt32() : null,
                info.GetProperty("slots").GetInt32(),info.GetProperty("accepting").GetBoolean(),counts,recent);
            return snapshot.Valid() ? snapshot : null;
        }
        catch (Exception e) when (e is HttpRequestException or TaskCanceledException or JsonException
            or InvalidOperationException or FormatException or KeyNotFoundException)
        {
            // Missing activity must never block a claim or overwrite counters with zero.
            return null;
        }
    }
}
