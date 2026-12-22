using Microsoft.AspNetCore.SignalR.Client;
using System.Text.Json;

namespace Tutti.MissionControl.Messages;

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

    public Task SendSubmitWorkflowAsync(SubmitWorkflowMessage value, CancellationToken cancellationToken = default)
    {
        return connection.InvokeAsync("SubmitWorkflow", MessageJson.Validate(value), cancellationToken);
    }

    public IDisposable OnSubmitWorkflow(Action<SubmitWorkflowMessage> handler) =>
        connection.On<JsonElement>("SubmitWorkflow", element =>
        {
            SubmitWorkflowMessage value;
            try { value = MessageJson.DeserializeSubmitWorkflow(element.GetRawText()); }
            catch (JsonException) { return; }
            handler(value);
        });

    public Task SendObservationAsync(ObservationMessage value, CancellationToken cancellationToken = default)
    {
        return connection.InvokeAsync("Observation", MessageJson.Validate(value), cancellationToken);
    }

    public IDisposable OnObservation(Action<ObservationMessage> handler) =>
        connection.On<JsonElement>("Observation", element =>
        {
            ObservationMessage value;
            try { value = MessageJson.DeserializeObservation(element.GetRawText()); }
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