import type { Tile } from './tile';
import type { TileRect } from './tile-rect';

export interface GridInteraction {
  mode: 'move' | 'resize-e' | 'resize-s' | 'resize-se';
  tileId: string;
  pointerId: number;
  startX: number;
  startY: number;
  originRect: TileRect;
  previewRect: TileRect;
  beforeTiles: Tile[];
  colStep: number;
  rowStep: number;
}
