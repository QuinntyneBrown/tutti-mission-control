import {Component,computed,input} from '@angular/core';
import {TileContext} from '../dashboard/tile-context';

@Component({
  selector:'app-metric-tile',
  templateUrl:'./metric-tile.html',
  styleUrl:'./metric-tile.scss'
})
export class MetricTile {
  context=input.required<TileContext>();
  series=computed(()=>{
    const context=this.context();
    return context.tile.metrics!.map(key=>{
      const [metric,source]=key.split(':');
      const samples=context.points.filter(p=>(!source||source===p.data.source)
        &&(p.data.key==='state'||p.data.key===metric)).map(p=>({
          time:p.time,at:p.data.at,source:p.data.source,
          value:metric==='active'?(source?p.localActive:p.active):(source?p.localWaiting:p.waiting)
        }));
      const peak=Math.max(1,...samples.map(p=>p.value));
      return {key,samples,peak,latest:samples.at(-1)};
    });
  });
}
