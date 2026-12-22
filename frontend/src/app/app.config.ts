import {PLUGIN_TILES,TileDefinition} from './dashboard/tile-definition';
import {MetricTile} from './metric-tile/metric-tile';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    ...['chart','table','list'].map(key=>({provide:PLUGIN_TILES,multi:true,useValue:{
      key,label:'Telemetry '+key,component:MetricTile,defaults:['active','waiting'],
      validate:metrics=>Array.isArray(metrics)&&metrics.length>0&&metrics.every(m=>['active','waiting'].includes(m))
    } satisfies TileDefinition})),

  ]
};
