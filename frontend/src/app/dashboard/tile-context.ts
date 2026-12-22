import {Tile} from './tile';
import {Sample} from './sample';

export interface TileContext {
  tile:Tile;
  label:string;
  editing:boolean;
  maximized:boolean;
  review:boolean;
  time:number;
  points:(Sample & {active:number;waiting:number;localActive:number;localWaiting:number})[];
  focus():void;
  maximize():void;
  restore():void;
  remove():void;
}
