using System.Text.Json;
using System.Text.Json.Serialization;

namespace Tutti.MissionControl.Messages;

public static class MessageJson
{
    internal static readonly JsonSerializerOptions Options = new()
    {
        RespectRequiredConstructorParameters = true,
        RespectNullableAnnotations = true,
        UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow,
        AllowDuplicateProperties = false
    };

    internal static SubmitJobMessage Validate(SubmitJobMessage? value)
    {
        if (value is null || value.SubmissionId is null || value.Prompt is null) throw new JsonException("Invalid SubmitJob.");
        return value;
    }

    public static string SerializeSubmitJob(SubmitJobMessage value) =>
        JsonSerializer.Serialize(Validate(value), Options);

    public static SubmitJobMessage DeserializeSubmitJob(string json) =>
        Validate(JsonSerializer.Deserialize<SubmitJobMessage>(json, Options));

    internal static SubmitWorkflowMessage Validate(SubmitWorkflowMessage? value)
    {
        if (value is null || value.SubmissionId is null || value.Key is null || value.Machine is null || value.Inputs.ValueKind != JsonValueKind.Object) throw new JsonException("Invalid SubmitWorkflow.");
        return value;
    }

    public static string SerializeSubmitWorkflow(SubmitWorkflowMessage value) =>
        JsonSerializer.Serialize(Validate(value), Options);

    public static SubmitWorkflowMessage DeserializeSubmitWorkflow(string json) =>
        Validate(JsonSerializer.Deserialize<SubmitWorkflowMessage>(json, Options));

    internal static ObservationMessage Validate(ObservationMessage? value)
    {
        if (value is null || value.Id is null || value.Source is null || value.At is null || value.Run is null || value.Job is null || value.Key is null || value.Value.ValueKind != JsonValueKind.Object) throw new JsonException("Invalid Observation.");
        return value;
    }

    public static string SerializeObservation(ObservationMessage value) =>
        JsonSerializer.Serialize(Validate(value), Options);

    public static ObservationMessage DeserializeObservation(string json) =>
        Validate(JsonSerializer.Deserialize<ObservationMessage>(json, Options));

    internal static JobReceiptMessage Validate(JobReceiptMessage? value)
    {
        if (value is null || value.ItemId is null || value.Status is null || value.CreatedAt is null) throw new JsonException("Invalid JobReceipt.");
        return value;
    }

    public static string SerializeJobReceipt(JobReceiptMessage value) =>
        JsonSerializer.Serialize(Validate(value), Options);

    public static JobReceiptMessage DeserializeJobReceipt(string json) =>
        Validate(JsonSerializer.Deserialize<JobReceiptMessage>(json, Options));
}
