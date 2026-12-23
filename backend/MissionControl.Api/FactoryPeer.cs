namespace MissionControl.Api;

internal record FactoryPeer(Guid NodeId, string Name, string Status, bool Accepting,
    bool Unreachable, int? FreeSlots, int TotalSlots, int? Cpu)
{
    internal static bool Valid(FactoryPeer[] peers) =>
        peers.Length <= 256 && peers.All(p => p is not null && p.NodeId != Guid.Empty
            && !string.IsNullOrWhiteSpace(p.Name) && p.Name.Length <= 128
            && p.Status is "online" or "offline" or "suspect" or "incompatible"
            && p.Cpu is null or >= 0 and <= 100
            && p.TotalSlots >= 0 && (p.FreeSlots == null || p.FreeSlots >= 0 && p.TotalSlots >= p.FreeSlots))
        && peers.DistinctBy(p => p.NodeId).Count() == peers.Length;
}
