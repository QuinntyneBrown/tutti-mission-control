import type { MetricSourceContribution } from './metric-source-contribution';

export interface MetricSummaryRow {
  key: string;
  metric: 'active' | 'waiting';
  unit: string;
  source: string;
  sourceLabel: string;
  basis: string;
  latest: number | null;
  min: number | null;
  max: number | null;
  observedAt: number | null;
  bucketStart: number | null;
  bucketMinutes: 1 | 5;
  status: 'Current' | 'Partial' | 'Stale' | 'Reported' | 'No measurement';
  coverage: string;
  contributions: MetricSourceContribution[];
}
