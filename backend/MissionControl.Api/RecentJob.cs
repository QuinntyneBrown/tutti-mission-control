namespace MissionControl.Api;

internal record RecentJob(string Kind, string Status, DateTimeOffset CreatedAt,
    DateTimeOffset? StartedAt, DateTimeOffset? CompletedAt);
