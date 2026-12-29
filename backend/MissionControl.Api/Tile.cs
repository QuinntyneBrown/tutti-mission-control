using System.Text.Json;
namespace MissionControl.Api;

internal record Tile(
    string Id,
    string Type,
    string? Size = null,
    string[]? Metrics = null,
    int? X = null,
    int? Y = null,
    int? W = null,
    int? H = null,
    string? Title = null,
    string? Source = null,
    int? SummaryMinutes = null,
    bool? Faults = null,
    JsonElement? Config = null);
