export interface CountReading {
  value: number | null;
  status: 'Reported' | 'Current' | 'Partial' | 'Stale' | 'No measurement';
  coverage: string;
  latest?: number;
}
