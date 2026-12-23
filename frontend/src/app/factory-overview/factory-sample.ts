import type {RecentJob} from './recent-job';

/** The two anonymous job readings delivered at a single check-in. */
export interface FactorySample {
  contact: string | null;
  counts: Record<string, number>;
  recent: RecentJob[];
}
