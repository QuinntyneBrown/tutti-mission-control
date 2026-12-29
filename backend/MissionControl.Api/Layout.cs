namespace MissionControl.Api;

internal record Layout(int Revision, string Machine, int Range, bool Table, bool Faults, Tile[] Tiles, string Run = "");
