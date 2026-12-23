namespace MissionControl.Api;

internal record Advertisement(string Name,bool Jobs,bool? Reachable,Workflow[]? Workflows,FactoryPeer[]? Peers,FactorySnapshot? Factory);
