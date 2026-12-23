using System.Text.Json.Serialization;

namespace MissionControl.Api;

internal record JobReference(string Id,string State,string? Reason,
    [property: JsonIgnore(Condition=JsonIgnoreCondition.WhenWritingNull)] string? ObservedAt=null);
