import {Tile} from './tile';
export interface Layout {revision:number;machine:string;range:number;table:boolean;faults:boolean;tiles:Tile[]}
