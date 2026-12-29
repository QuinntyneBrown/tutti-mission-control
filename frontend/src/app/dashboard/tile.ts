export interface Tile {
  id: string;
  type: string;
  x: number;
  y: number;
  w: number;
  h: number;
  title?: string;
  source?: string;
  summaryMinutes?: 1 | 5;
  faults?: boolean;
  metrics?: string[];
  config?: unknown;
}
