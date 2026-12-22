using System.Text.Json;
using System.Text.RegularExpressions;
using MissionControl.Api;

internal record Template(string Key,string Title,WorkflowInput[] Inputs,string[] Steps)
{
    public string[]? Bind(JsonElement inputs)
    {
        var values=inputs.EnumerateObject().ToArray();
        if(values.Any(p=>p.Value.ValueKind!=JsonValueKind.String||!Inputs.Any(i=>i.Name==p.Name))
            || Inputs.Any(i=>i.Required && (!inputs.TryGetProperty(i.Name,out var v)||string.IsNullOrWhiteSpace(v.GetString()))))
            return null;
        return Steps.Select(s=>Regex.Replace(s,@"\{\{([^{}]+)\}\}",m=>
            inputs.TryGetProperty(m.Groups[1].Value,out var value)?value.GetString()!:"")).ToArray();
    }
}
