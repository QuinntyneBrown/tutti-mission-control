using Microsoft.AspNetCore.SignalR.Client;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Tutti.MissionControl.Messages;

public sealed record SubmitJobMessage([property: JsonPropertyName("submissionId")] string SubmissionId,
    [property: JsonPropertyName("prompt")] string Prompt);

public sealed record JobReceiptMessage([property: JsonPropertyName("itemId")] string ItemId,
    [property: JsonPropertyName("status")] string Status,
    [property: JsonPropertyName("createdAt")] string CreatedAt);

public static class MessageJson
{
    private static readonly JsonSerializerOptions Options = new()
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

public sealed class MessageClient(HubConnection connection)
{
    public Task SendSubmitJobAsync(SubmitJobMessage value, CancellationToken cancellationToken = default)
    {
        return connection.InvokeAsync("SubmitJob", MessageJson.Validate(value), cancellationToken);
    }

    public IDisposable OnSubmitJob(Action<SubmitJobMessage> handler) =>
        connection.On<JsonElement>("SubmitJob", element =>
        {
            SubmitJobMessage value;
            try { value = MessageJson.DeserializeSubmitJob(element.GetRawText()); }
            catch (JsonException) { return; }
            handler(value);
        });

    public Task SendJobReceiptAsync(JobReceiptMessage value, CancellationToken cancellationToken = default)
    {
        return connection.InvokeAsync("JobReceipt", MessageJson.Validate(value), cancellationToken);
    }

    public IDisposable OnJobReceipt(Action<JobReceiptMessage> handler) =>
        connection.On<JsonElement>("JobReceipt", element =>
        {
            JobReceiptMessage value;
            try { value = MessageJson.DeserializeJobReceipt(element.GetRawText()); }
            catch (JsonException) { return; }
            handler(value);
        });
}