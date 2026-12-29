import { Tile } from './tile';
import type { Sample } from './sample';
import type { Machine } from '../workspace/machine';
import type { countHistory } from '../job-counts/count-history';

export interface TileContext {
  tile: Tile;
  label: string;
  editing: boolean;
  maximized: boolean;
  review: boolean;
  time: number;
  start: number;
  scope: string;
  measured: boolean;
  samples: Sample[];
  machines: Machine[];
  history: (source?: string) => ReturnType<typeof countHistory>;
  focus(): void;
  maximize(): void;
  restore(): void;
  remove(): void;
}
