using System.Text.Json;
using System.Text.Json.Serialization;

namespace Tutti.MissionControl.Messages;

public sealed record SubmitJobMessage([property: JsonPropertyName("submissionId")] string SubmissionId,
    [property: JsonPropertyName("prompt")] string Prompt);