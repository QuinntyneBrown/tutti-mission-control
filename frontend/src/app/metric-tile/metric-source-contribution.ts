export interface MetricSourceContribution {
  source: string;
  label: string;
  value: number | null;
  observedAt: number | null;
  status: 'Current' | 'Stale' | 'No measurement';
}
