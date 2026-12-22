import {InjectionToken, Type} from '@angular/core';

export interface TileDefinition {
  key:string;
  label:string;
  component:Type<unknown>;
  defaults:string[];
  validate:(metrics:string[])=>boolean;
}
export const PLUGIN_TILES=new InjectionToken<TileDefinition[]>('Mission Control tiles');
