import { Tile } from './tile';

export interface Layout {
  revision: number;
  machine: string;
  run?: string;
  range: number;
  table: boolean;
  faults: boolean;
  tiles: Tile[];
}
