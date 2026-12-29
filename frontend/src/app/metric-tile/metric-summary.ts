import type { Sample } from '../dashboard/sample';
import type { EffectiveSource } from './effective-source';
import type { MetricSourceContribution } from './metric-source-contribution';
import type { MetricSummaryOptions } from './metric-summary-options';
import type { MetricSummaryRow } from './metric-summary-row';

export const FRESHNESS_MS = 120_000;

export function resolveEffectiveSource(
  dashboardScope: string,
  tileSource: string | undefined,
  metricKey: string
): EffectiveSource {
  const [, keyScope = ''] = metricKey.split(':');
  const constraints = [dashboardScope, tileSource ?? '', keyScope].filter(Boolean);
  const unique = [...new Set(constraints)];
  if (unique.length > 1) return { allowed: false, source: '' };
  return { allowed: true, source: unique[0] ?? '' };
}

function sourceName(id: string, machineNames?: Record<string, string>): string {
  if (!id) return 'All machines';
  return machineNames?.[id] ?? id;
}

function sortSamples(samples: Sample[]): Sample[] {
  return [...samples].sort((a, b) => a.time - b.time || a.sequence - b.sequence);
}

function summarizeMeasured(
  rows: Sample[],
  metric: 'active' | 'waiting',
  bucketStart: number,
  referenceTime: number,
  bucketMinutes: 1 | 5,
  single: boolean,
  machineNames?: Record<string, string>
): {
  latest: number | null;
  min: number | null;
  max: number | null;
  observedAt: number | null;
  status: 'Current' | 'Partial' | 'Stale' | 'No measurement';
  coverage: string;
  contributions: MetricSourceContribution[];
} {
  const latestBySource = new Map<string, Sample>();
  const bucketValues: number[] = [];
  let lastAt: number | null = null;

  for (const row of rows) {
    const raw = row.data.value?.['count'];
    const value = typeof raw === 'number' && Number.isFinite(raw) ? raw : Number(raw);
    if (!Number.isFinite(value)) continue;
    latestBySource.set(row.data.source, row);
    lastAt = row.time;

    if (row.time >= bucketStart && row.time <= referenceTime) {
      let currentTotal = 0;
      let currentCount = 0;
      for (const s of latestBySource.values()) {
        if (row.time - s.time <= FRESHNESS_MS) {
          currentTotal += Number(s.data.value['count']);
          currentCount++;
        }
      }
      if (currentCount > 0) bucketValues.push(currentTotal);
    }
  }

  if (latestBySource.size === 0) {
    return {
      latest: null,
      min: null,
      max: null,
      observedAt: null,
      status: 'No measurement',
      coverage: '',
      contributions: [],
    };
  }

  let currentTotal = 0;
  let currentCount = 0;
  let staleCount = 0;
  let lastExcludedValue: number | null = null;
  const contributions: MetricSourceContribution[] = [];

  for (const [src, s] of latestBySource.entries()) {
    const val = Number(s.data.value['count']);
    const fresh = referenceTime - s.time <= FRESHNESS_MS;
    if (fresh) {
      currentTotal += val;
      currentCount++;
    } else {
      staleCount++;
      lastExcludedValue = val;
    }
    contributions.push({
      source: src,
      label: sourceName(src, machineNames),
      value: val,
      observedAt: s.time,
      status: fresh ? 'Current' : 'Stale',
    });
  }

  contributions.sort((a, b) => (b.observedAt ?? 0) - (a.observedAt ?? 0) || a.label.localeCompare(b.label));

  const latest = currentCount > 0 ? currentTotal : null;
  const min = bucketValues.length > 0 ? Math.min(...bucketValues) : latest;
  const max = bucketValues.length > 0 ? Math.max(...bucketValues) : latest;
  const status: 'Current' | 'Partial' | 'Stale' =
    currentCount === 0 ? 'Stale' : staleCount > 0 ? 'Partial' : 'Current';
  const baseCoverage = single ? '1 of 1' : currentCount + (currentCount === 1 ? ' current report' : ' current reports');
  const coverage = currentCount === 0
    ? (lastExcludedValue !== null ? `Last ${lastExcludedValue} · excluded` : 'Stale')
    : baseCoverage + (staleCount > 0 ? ` · ${staleCount} stale` : '');

  return {
    latest,
    min: currentCount > 0 ? min : null,
    max: currentCount > 0 ? max : null,
    observedAt: lastAt,
    status,
    coverage,
    contributions,
  };
}

function summarizeTrackedJobs(
  rows: Sample[],
  metric: 'active' | 'waiting',
  bucketStart: number,
  referenceTime: number,
  machineNames?: Record<string, string>
): {
  latest: number | null;
  min: number | null;
  max: number | null;
  observedAt: number | null;
  status: 'Reported' | 'No measurement';
  coverage: string;
  contributions: MetricSourceContribution[];
} {
  const jobs = new Map<string, Sample>();
  let active = 0;
  let queued = 0;
  let blocked = 0;
  let lastAt: number | null = null;
  const bucketValues: number[] = [];

  const applyDelta = (status: unknown, delta: number) => {
    if (status === 'Running') active += delta;
    else if (status === 'Queued') queued += delta;
    else if (status === 'Blocked') blocked += delta;
  };

  let i = 0;
  while (i < rows.length) {
    const t = rows[i].time;
    while (i < rows.length && rows[i].time === t) {
      const row = rows[i++];
      const jobKey = row.data.source + ':' + row.data.job;
      applyDelta(jobs.get(jobKey)?.data.value?.['status'], -1);
      applyDelta(row.data.value?.['status'], 1);
      jobs.set(jobKey, row);
      lastAt = row.time;
    }
    if (t >= bucketStart && t <= referenceTime) {
      bucketValues.push(metric === 'active' ? active : queued + blocked);
    }
  }

  if (lastAt === null) {
    return {
      latest: null,
      min: null,
      max: null,
      observedAt: null,
      status: 'No measurement',
      coverage: '',
      contributions: [],
    };
  }

  const latest = metric === 'active' ? active : queued + blocked;
  const min = bucketValues.length > 0 ? Math.min(...bucketValues) : latest;
  const max = bucketValues.length > 0 ? Math.max(...bucketValues) : latest;
  const coverage = metric === 'waiting' ? `${queued} queued · ${blocked} blocked` : '';

  const countsBySource = new Map<string, { count: number; observedAt: number }>();
  for (const s of jobs.values()) {
    const status = s.data.value?.['status'];
    const matches = metric === 'active' ? status === 'Running' : status === 'Queued' || status === 'Blocked';
    const prev = countsBySource.get(s.data.source) ?? { count: 0, observedAt: 0 };
    countsBySource.set(s.data.source, {
      count: prev.count + (matches ? 1 : 0),
      observedAt: Math.max(prev.observedAt, s.time),
    });
  }

  const contributions: MetricSourceContribution[] = [...countsBySource.entries()]
    .map(([src, info]) => ({
      source: src,
      label: sourceName(src, machineNames),
      value: info.count,
      observedAt: info.observedAt,
      status: 'Current' as const,
    }))
    .sort((a, b) => (b.observedAt ?? 0) - (a.observedAt ?? 0) || a.label.localeCompare(b.label));

  return { latest, min, max, observedAt: lastAt, status: 'Reported', coverage, contributions };
}

export function summarizeMetricSeries(options: MetricSummaryOptions): MetricSummaryRow[] {
  const bucketMs = options.summaryMinutes * 60_000;
  const bucketStart = Math.floor(options.referenceTime / bucketMs) * bucketMs;
  const ordered = sortSamples(options.samples.filter(s => s.time <= options.referenceTime));
  const basis = options.measured ? 'Machine reports' : 'Tracked jobs';

  return options.metrics.map(key => {
    const [rawName] = key.split(':');
    const metric: 'active' | 'waiting' = rawName === 'active' ? 'active' : 'waiting';
    const eff = resolveEffectiveSource(options.dashboardScope, options.tileSource, key);

    if (!eff.allowed) {
      return {
        key,
        metric,
        unit: 'jobs',
        source: options.tileSource || options.dashboardScope,
        sourceLabel: sourceName(options.tileSource || options.dashboardScope, options.machineNames),
        basis,
        latest: null,
        min: null,
        max: null,
        observedAt: null,
        bucketStart,
        bucketMinutes: options.summaryMinutes,
        status: 'No measurement',
        coverage: 'Outside dashboard filter',
        contributions: [],
      };
    }

    const scopedRows = ordered.filter(s =>
      (!eff.source || s.data.source === eff.source)
      && (options.measured ? s.data.key === metric : s.data.key === 'state')
    );

    const summary = options.measured
      ? summarizeMeasured(scopedRows, metric, bucketStart, options.referenceTime, options.summaryMinutes, !!eff.source, options.machineNames)
      : summarizeTrackedJobs(scopedRows, metric, bucketStart, options.referenceTime, options.machineNames);

    return {
      key,
      metric,
      unit: 'jobs',
      source: eff.source,
      sourceLabel: sourceName(eff.source, options.machineNames),
      basis,
      latest: summary.latest,
      min: summary.min,
      max: summary.max,
      observedAt: summary.observedAt,
      bucketStart,
      bucketMinutes: options.summaryMinutes,
      status: summary.status,
      coverage: summary.coverage,
      contributions: summary.contributions,
    };
  });
}
