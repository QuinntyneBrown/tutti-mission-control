namespace MissionControl.Api;

internal record Report(string Id,string Status,string? Result,JobReference[]? Jobs,string? Execution);
