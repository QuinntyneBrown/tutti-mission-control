using Microsoft.Data.Sqlite;
using Tutti.MissionControl.Messages;

namespace MissionControl.Api;

internal sealed class Archive(BoardStore store)
{
    const string Scope="""
        WITH scoped AS (
          SELECT seq,observed,payload,source,json_extract(payload,'$.job') job,
            json_extract(payload,'$.key') metric,json_extract(payload,'$.value.count') n
          FROM observations WHERE board=$0 AND seq<=$1 AND observed<=$3
            AND ($4='' OR source=$4) AND ($5='' OR json_extract(payload,'$.run')=$5)
        )
        """;

    static object Read(SqliteDataReader row)=>new {
        sequence=row.GetInt64(0),time=row.GetInt64(1),data=MessageJson.DeserializeObservation(row.GetString(2)),
        min=row.IsDBNull(3)?(int?)null:row.GetInt32(3),max=row.IsDBNull(4)?(int?)null:row.GetInt32(4)
    };

    internal static string Cutoff(long ms)=>DateTimeOffset.FromUnixTimeMilliseconds(ms).UtcDateTime.ToString("O")[..23];

    public void Map(WebApplication app)
    {
        app.MapGet("/api/boards/{id}/archive",(string id,long start,long end,string? machine,string? run,
            int page=0,int buckets=0,long? high=null)=>{
            if(start<0||start>=end||end>DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()||
                page<0||buckets is <0 or >2000||string.IsNullOrEmpty(machine)&&string.IsNullOrEmpty(run))
                return Results.BadRequest();
            using var db=store.Open();
            if(db.Rows("SELECT id FROM boards WHERE id=$0",r=>r.GetString(0),id).Count==0)return Results.StatusCode(403);
            var limit=db.Rows("SELECT COALESCE(max(seq),0) FROM observations WHERE board=$0",r=>r.GetInt64(0),id)[0];
            var cursor=Math.Min(high??limit,limit);
            var baseline=page==0?db.Rows(Scope+"""
                , prior AS (SELECT *,row_number() OVER(PARTITION BY source,job,metric ORDER BY observed DESC,seq DESC) rn
                   FROM scoped WHERE observed<$2)
                SELECT seq,observed,payload,n,n FROM prior WHERE rn=1 ORDER BY observed,seq
                """,Read,id,cursor,start,end,machine??"",run??""):[];
            var rows=db.Rows(Scope+"""
                , grouped AS (
                  SELECT *,CASE WHEN $6=0 OR metric='state' THEN seq ELSE (observed-$2)*$6/($3-$2+1) END bucket
                  FROM scoped WHERE observed>=$2
                ), ranked AS (
                  SELECT *,min(n) OVER w lo,max(n) OVER w hi,
                    row_number() OVER(PARTITION BY source,job,metric,bucket ORDER BY observed DESC,seq DESC) rn
                  FROM grouped WINDOW w AS (PARTITION BY source,job,metric,bucket)
                )
                SELECT seq,observed,payload,lo,hi FROM ranked WHERE rn=1 ORDER BY observed,seq LIMIT 100 OFFSET $7
                """,Read,id,cursor,start,end,machine??"",run??"",buckets,page*100L);
            var earliest=db.Rows("SELECT MIN(observed) FROM observations WHERE board=$0 AND ($1='' OR source=$1) AND ($2='' OR json_extract(payload,'$.run')=$2)",
                r=>r.IsDBNull(0)?start:r.GetInt64(0),id,machine??"",run??"")[0];
            // History is written in UTC round-trip format. Match the playhead's millisecond
            // precision and use the board's history order for changes in one millisecond.
            var commands=page==0?db.Rows("""
                WITH changes AS (
                  SELECT h.job,h.at,h.status,h.id,substr(h.at,1,23) instant,
                    lead(substr(h.at,1,23)) OVER (PARTITION BY h.job ORDER BY substr(h.at,1,23),h.id) following
                  FROM history h JOIN jobs j ON j.id=h.job
                  WHERE j.board=$0 AND ($1='' OR coalesce(j.claimant,j.machine)=$1)
                    AND ($2='' OR j.id=$2) AND substr(h.at,1,23)<=$4
                )
                SELECT job,at,status FROM changes
                WHERE instant>=$3 OR following IS NULL OR following>=$3 ORDER BY instant,id
                """,r=>new {run=r.GetString(0),at=r.GetString(1),status=r.GetString(2)},
                id,machine??"",run??"",Cutoff(start),Cutoff(end)):[];
            return Results.Ok(new {baseline,rows,high=cursor,earliest,commands});
        });
    }
}
