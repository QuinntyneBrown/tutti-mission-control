import {Tile} from './tile';
import type {countHistory} from '../job-counts/count-history';

export interface TileContext {
  tile:Tile;
  label:string;
  editing:boolean;
  maximized:boolean;
  review:boolean;
  time:number;
  history:(source?:string)=>ReturnType<typeof countHistory>;
  focus():void;
  maximize():void;
  restore():void;
  remove():void;
}
