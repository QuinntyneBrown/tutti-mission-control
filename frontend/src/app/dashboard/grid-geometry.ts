import type { TileRect } from './tile-rect';

export const GRID_COLUMNS = 12;
export const MIN_TILE_WIDTH = 2;
export const MAX_TILE_WIDTH = 12;
export const MIN_TILE_HEIGHT = 2;

export function clampRect<T extends TileRect>(tile: T): T {
  const rawW = Number.isFinite(tile.w) ? Math.round(tile.w) : 6;
  const w = Math.max(MIN_TILE_WIDTH, Math.min(MAX_TILE_WIDTH, rawW));
  const rawH = Number.isFinite(tile.h) ? Math.round(tile.h) : 4;
  const h = Math.max(MIN_TILE_HEIGHT, rawH);
  const rawX = Number.isFinite(tile.x) ? Math.round(tile.x) : 0;
  const x = Math.max(0, Math.min(GRID_COLUMNS - w, rawX));
  const rawY = Number.isFinite(tile.y) ? Math.round(tile.y) : 0;
  const y = Math.max(0, rawY);
  return { ...tile, x, y, w, h };
}

export function rectsOverlap(a: TileRect, b: TileRect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function resolveCollisions<T extends TileRect & { id: string }>(
  tiles: readonly T[],
  anchorId = '',
): T[] {
  const list = tiles.map(tile => clampRect(tile));
  for (let pass = 0; pass < 64; pass++) {
    let moved = false;
    const ordered = [...list].sort((a, b) => {
      if (a.id === anchorId) return -1;
      if (b.id === anchorId) return 1;
      return a.y - b.y || a.x - b.x;
    });
    for (let i = 0; i < ordered.length; i++) {
      const a = ordered[i];
      for (let j = i + 1; j < ordered.length; j++) {
        const b = ordered[j];
        if (rectsOverlap(a, b)) {
          b.y = a.y + a.h;
          moved = true;
        }
      }
    }
    if (!moved) break;
  }
  return list;
}

export function findNextSpot(
  existing: readonly TileRect[],
  w = 6,
  h = 4,
): TileRect {
  const cw = Math.max(MIN_TILE_WIDTH, Math.min(MAX_TILE_WIDTH, Math.round(w)));
  const ch = Math.max(MIN_TILE_HEIGHT, Math.round(h));
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x <= GRID_COLUMNS - cw; x++) {
      const probe: TileRect = { x, y, w: cw, h: ch };
      if (!existing.some(tile => rectsOverlap(probe, tile))) return probe;
    }
  }
  const bottom = existing.reduce((max, tile) => Math.max(max, tile.y + tile.h), 0);
  return { x: 0, y: bottom, w: cw, h: ch };
}

export function defaultTileRect(type: string): TileRect {
  switch (type) {
    case 'counts': return { x: 0, y: 0, w: 7, h: 4 };
    case 'machines': return { x: 7, y: 0, w: 5, h: 4 };
    case 'runs': return { x: 0, y: 4, w: 7, h: 4 };
    case 'events': return { x: 7, y: 4, w: 5, h: 4 };
    default: return { x: 0, y: 0, w: 6, h: 4 };
  }
}

export function sortReadingOrder<T extends TileRect>(tiles: readonly T[]): T[] {
  return [...tiles].sort((a, b) => a.y - b.y || a.x - b.x);
}
