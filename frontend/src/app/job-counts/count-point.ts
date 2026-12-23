import type { Sample } from '../dashboard/sample';
import type { CountReading } from './count-reading';

export interface CountPoint {
  time: number;
  active: CountReading;
  waiting: CountReading;
  reports: Sample[];
}
