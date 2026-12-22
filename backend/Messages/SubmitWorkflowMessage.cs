using System.Text.Json;
using System.Text.Json.Serialization;

namespace Tutti.MissionControl.Messages;

public sealed record SubmitWorkflowMessage([property: JsonPropertyName("submissionId")] string SubmissionId,
    [property: JsonPropertyName("key")] string Key,
    [property: JsonPropertyName("machine")] string Machine,
    [property: JsonPropertyName("inputs")] JsonElement Inputs);