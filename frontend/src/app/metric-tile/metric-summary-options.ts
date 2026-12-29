import type { Sample } from '../dashboard/sample';

export interface MetricSummaryOptions {
  samples: Sample[];
  metrics: string[];
  start: number;
  referenceTime: number;
  summaryMinutes: 1 | 5;
  measured: boolean;
  dashboardScope: string;
  tileSource?: string;
  machineNames?: Record<string, string>;
}
