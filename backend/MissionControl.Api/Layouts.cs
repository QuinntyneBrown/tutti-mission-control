using System.Text.Json;
namespace MissionControl.Api;

internal sealed class Layouts(BoardStore store)
{
    public void Map(WebApplication app)
    {
        using var db=store.Open();
        db.Column("boards","layout","TEXT");
        db.Column("boards","revision","INTEGER DEFAULT 0");
        app.MapGet("/api/boards/{id}/layout",(string id)=>{
            using var db=store.Open();
            var layout=db.Rows("SELECT coalesce(layout,'null') FROM boards WHERE id=$0",r=>r.GetString(0),id).SingleOrDefault();
            return layout==null?Results.StatusCode(403):Results.Text(layout,"application/json");
        });
        app.MapPost("/api/boards/{id}/layout",(string id,Layout layout)=>{
            if(layout.Tiles is not {Length:>0 and <=64}||layout.Range is not (5 or 15 or 30)
                ||layout.Machine!=""&&!Guid.TryParse(layout.Machine,out _)
                ||layout.Tiles.Any(t=>t==null||!Guid.TryParse(t.Id,out _)||
                    t.Type is not ("counts" or "machines" or "runs" or "events" or "chart" or "table" or "list")||
                    t.Type is ("chart" or "table" or "list") && t.Metrics is not {Length:>0 and <=500}||
                    t.Size is not ("standard" or "wide" or "tall" or "large"))
                ||layout.Tiles.DistinctBy(t=>t.Id).Count()!=layout.Tiles.Length)return Results.BadRequest();
            using var db=store.Open();
            var catalog=new HashSet<string>{"active","waiting"};
            foreach(var source in db.Rows("SELECT id FROM machines WHERE board=$0",r=>r.GetString(0),id))
            {
                catalog.Add("active:"+source);
                catalog.Add("waiting:"+source);
            }
            foreach(var tile in layout.Tiles)
                if(tile.Metrics is {} metrics && (metrics.Length>500||metrics.Distinct().Count()!=metrics.Length
                    ||metrics.Any(key=>!catalog.Contains(key))))return Results.BadRequest();

            var saved=layout with {Revision=layout.Revision+1};
            return db.Run("UPDATE boards SET revision=revision+1,layout=$0 WHERE id=$1 AND revision=$2",
                JsonSerializer.Serialize(saved,JsonSerializerOptions.Web),id,layout.Revision)==1
                ?Results.Ok(saved):Results.Conflict();
        });
    }
}
