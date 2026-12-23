import { RecentJob } from './recent-job';

export interface FactorySnapshot {
  cpu: number | null;
  slots: number;
  accepting: boolean;
  counts: Record<string, number>;
  recent: RecentJob[];
}
