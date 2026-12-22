using System.Text.Json;
using System.Text.Json.Serialization;

namespace Tutti.MissionControl.Messages;

public sealed record ObservationMessage([property: JsonPropertyName("id")] string Id,
    [property: JsonPropertyName("source")] string Source,
    [property: JsonPropertyName("at")] string At,
    [property: JsonPropertyName("run")] string Run,
    [property: JsonPropertyName("job")] string Job,
    [property: JsonPropertyName("key")] string Key,
    [property: JsonPropertyName("value")] JsonElement Value);