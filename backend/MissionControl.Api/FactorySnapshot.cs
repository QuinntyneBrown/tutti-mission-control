namespace MissionControl.Api;

internal record FactorySnapshot(int? Cpu, int Slots, bool Accepting,
    Dictionary<string,int> Counts, RecentJob[] Recent)
{
    internal static readonly string[] States = ["running","queued","blocked","succeeded","failed","cancelled"];

    internal bool Valid() => Cpu is null or >= 0 and <= 100 && Slots >= 0
        && Counts is { Count: 6 } && States.All(key => Counts.TryGetValue(key,out var n) && n >= 0)
        && Recent is { Length: <= 100 } && Recent.All(job => job is not null
            && job.Kind is "custom" or "implement" or "review" or "test" or "spec" or "design"
            && job.Status is "Running" or "Queued" or "Blocked" or "Succeeded" or "Failed" or "Cancelled"
            && job.CreatedAt != default);
}
