import {Component,input} from '@angular/core';
import {TileContext} from '../dashboard/tile-context';

@Component({
  selector:'app-metric-tile',
  templateUrl:'./metric-tile.html',
  styleUrl:'./metric-tile.scss'
})
export class MetricTile {
  context=input.required<TileContext>();
}
