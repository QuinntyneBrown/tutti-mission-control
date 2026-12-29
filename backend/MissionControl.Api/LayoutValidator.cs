using System.Text.RegularExpressions;
namespace MissionControl.Api;

internal static class LayoutValidator
{
    private const int GridCols = 12;
    private static readonly Regex KeyPattern = new("^[a-z][a-z0-9-]*$", RegexOptions.Compiled);

    public static Layout NormalizeForRead(Layout layout)
    {
        var tiles = layout.Tiles ?? [];
        var normalized = NormalizeLegacyGeometry(tiles);
        return layout with { Machine = layout.Machine ?? "", Run = layout.Run ?? "", Tiles = normalized };
    }

    public static bool TryValidate(Layout layout, Layout? existing, HashSet<string> machines, out Layout? normalized)
    {
        normalized = null;
        if (layout.Tiles is not { Length: > 0 and <= 64 }
            || layout.Range is not (5 or 15 or 30))
            return false;

        var machine = layout.Machine ?? "";
        var run = layout.Run ?? "";
        if ((machine != "" && !Guid.TryParse(machine, out _))
            || (run != "" && !Guid.TryParse(run, out _)))
            return false;

        if (layout.Tiles.Any(t => t == null || !Guid.TryParse(t.Id, out _))
            || layout.Tiles.DistinctBy(t => t.Id).Count() != layout.Tiles.Length)
            return false;

        var catalog = new HashSet<string> { "active", "waiting" };
        foreach (var id in machines)
        {
            catalog.Add("active:" + id);
            catalog.Add("waiting:" + id);
        }

        // Temporary bridge until slice 107 migrates Angular to explicit (x, y, w, h).
        var allLegacy = layout.Tiles.All(t =>
            t.X == null && t.Y == null && t.W == null && t.H == null
            && t.Size is ("standard" or "wide" or "tall" or "large"));
        var working = allLegacy ? NormalizeLegacyGeometry(layout.Tiles) : layout.Tiles;

        var existingById = existing?.Tiles?.ToDictionary(t => t.Id) ?? new Dictionary<string, Tile>();
        var output = new Tile[working.Length];
        for (var i = 0; i < working.Length; i++)
        {
            var tile = working[i];
            if (tile.X is not int x || tile.Y is not int y || tile.W is not int w || tile.H is not int h)
                return false;
            if (x is < 0 or > 11 || w is < 2 or > 12 || x + w > GridCols || y < 0 || h < 2)
                return false;

            string? title = null;
            if (tile.Title != null)
            {
                title = tile.Title.Trim();
                if (title.Length is < 1 or > 42) return false;
            }

            string? source = null;
            if (!string.IsNullOrEmpty(tile.Source))
            {
                if (!machines.Contains(tile.Source)) return false;
                source = tile.Source;
            }

            var isBuiltIn = tile.Type is ("counts" or "machines" or "runs" or "events");
            var isTelemetry = tile.Type is ("chart" or "table" or "list");
            if (isBuiltIn || isTelemetry)
            {
                if (isTelemetry)
                {
                    if (tile.Metrics is not { Length: > 0 and <= 500 } metrics
                        || metrics.Distinct().Count() != metrics.Length
                        || metrics.Any(key => !catalog.Contains(key)))
                        return false;
                    if (tile.Type == "chart" && tile.SummaryMinutes != null) return false;
                    if (tile.Type is ("table" or "list") && tile.SummaryMinutes is not (null or 1 or 5)) return false;
                }
                else
                {
                    if (tile.Metrics is { Length: > 0 }) return false;
                    if (tile.SummaryMinutes != null) return false;
                }

                if (tile.Type != "events" && tile.Faults != null) return false;
                output[i] = tile with
                {
                    Size = allLegacy ? tile.Size : null,
                    Title = title,
                    Source = source,
                    Config = null
                };
            }
            else
            {
                if (!KeyPattern.IsMatch(tile.Type)
                    || !existingById.TryGetValue(tile.Id, out var prior)
                    || prior.Type != tile.Type)
                    return false;

                output[i] = tile with
                {
                    Size = null,
                    Title = title,
                    Source = source,
                    Config = prior.Config
                };
            }
        }

        for (var i = 0; i < output.Length; i++)
        {
            var a = output[i];
            for (var j = i + 1; j < output.Length; j++)
            {
                var b = output[j];
                if (a.X < b.X + b.W && a.X + a.W > b.X && a.Y < b.Y + b.H && a.Y + a.H > b.Y)
                    return false;
            }
        }

        normalized = layout with { Machine = machine, Run = run, Tiles = output };
        return true;
    }

    private static Tile[] NormalizeLegacyGeometry(Tile[] tiles)
    {
        if (tiles.Length == 0) return tiles;
        if (tiles.All(t => t.X != null && t.Y != null && t.W != null && t.H != null)) return tiles;

        var defaultFour = tiles.Length == 4
            && tiles[0].Type == "counts" && tiles[1].Type == "machines"
            && tiles[2].Type == "runs" && tiles[3].Type == "events"
            && tiles.All(t => t.Size is null or "standard");
        if (defaultFour)
        {
            return
            [
                tiles[0] with { X = 0, Y = 0, W = 7, H = 4 },
                tiles[1] with { X = 7, Y = 0, W = 5, H = 4 },
                tiles[2] with { X = 0, Y = 4, W = 7, H = 4 },
                tiles[3] with { X = 7, Y = 4, W = 5, H = 4 }
            ];
        }

        var occupied = new HashSet<(int, int)>();
        bool IsFree(int x, int y, int w, int h)
        {
            if (x < 0 || x + w > GridCols || y < 0) return false;
            for (var dy = 0; dy < h; dy++)
                for (var dx = 0; dx < w; dx++)
                    if (occupied.Contains((x + dx, y + dy)))
                        return false;
            return true;
        }
        void Mark(int x, int y, int w, int h)
        {
            for (var dy = 0; dy < h; dy++)
                for (var dx = 0; dx < w; dx++)
                    occupied.Add((x + dx, y + dy));
        }

        var result = new Tile[tiles.Length];
        for (var i = 0; i < tiles.Length; i++)
        {
            var t = tiles[i];
            if (t.X is int ex && t.Y is int ey && t.W is int ew && t.H is int eh && IsFree(ex, ey, ew, eh))
            {
                Mark(ex, ey, ew, eh);
                result[i] = t;
                continue;
            }
            var h = t.Size is ("tall" or "large") ? 8 : 4;
            var wide = t.Size is ("wide" or "large") || tiles.Length == 1;
            var placed = false;
            for (var y = 0; y < 256 && !placed; y++)
            {
                if (wide)
                {
                    if (IsFree(0, y, 12, h))
                    {
                        Mark(0, y, 12, h);
                        result[i] = t with { X = 0, Y = y, W = 12, H = h };
                        placed = true;
                    }
                }
                else if (IsFree(0, y, 7, h))
                {
                    Mark(0, y, 7, h);
                    result[i] = t with { X = 0, Y = y, W = 7, H = h };
                    placed = true;
                }
                else if (IsFree(7, y, 5, h))
                {
                    Mark(7, y, 5, h);
                    result[i] = t with { X = 7, Y = y, W = 5, H = h };
                    placed = true;
                }
            }
            if (!placed)
            {
                var bottom = occupied.Count == 0 ? 0 : occupied.Max(c => c.Item2) + 1;
                var w = wide ? 12 : 7;
                Mark(0, bottom, w, h);
                result[i] = t with { X = 0, Y = bottom, W = w, H = h };
            }
        }
        return result;
    }
}
