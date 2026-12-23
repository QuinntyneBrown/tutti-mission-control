import type { Sample } from '../dashboard/sample';
import type { CountReading } from './count-reading';
import type { CountPoint } from './count-point';

export const metrics = ['active', 'waiting'] as const;
export const freshness = 120_000;
export const isWaiting = (state: unknown) => state === 'Queued' || state === 'Blocked';
export const jobKey = (s: Sample) => s.data.source + ':' + s.data.job;

function measuredSeries(single: boolean) {
  const latest = new Map<string, Sample>();
  let total = 0;
  let current = 0;
  let last: Sample | undefined;
  return {
    apply(sample: Sample, expiry: boolean) {
      const source = sample.data.source;
      if (expiry) {
        // A superseded observation cannot expire its replacement.
        if (latest.get(source) !== sample) return;
        total -= Number(sample.data.value['count']);
        current--;
      } else {
        const old = latest.get(source);
        if (old && sample.time - old.time <= freshness) total -= Number(old.data.value['count']);
        else current++;
        latest.set(source, sample);
        total += Number(sample.data.value['count']);
        last = sample;
      }
    },
    read(): CountReading {
      const excluded = latest.size - current;
      const coverage = single ? '1 of 1' : current + (current === 1 ? ' current report' : ' current reports');
      return {
        value: current ? total : null,
        status: !last ? 'No measurement' : !current ? 'Stale' : excluded ? 'Partial' : 'Current',
        coverage: !last ? '' : !current ? 'Last ' + last.data.value['count'] + ' · excluded'
          : coverage + (excluded ? ' · ' + excluded + ' stale' : ''),
        latest: last?.time,
      };
    }
  };
}

function trackedJobs() {
  const jobs = new Map<string, Sample>();
  let active = 0, queued = 0, blocked = 0;
  let last: Sample | undefined;
  function change(status: unknown, delta: number) {
    if (status === 'Running') active += delta;
    if (status === 'Queued') queued += delta;
    if (status === 'Blocked') blocked += delta;
  }
  return {
    apply(sample: Sample) {
      const key = jobKey(sample);
      change(jobs.get(key)?.data.value['status'], -1);
      change(sample.data.value['status'], 1);
      jobs.set(key, sample);
      last = sample;
    },
    read(metric: 'active' | 'waiting'): CountReading {
      return {
        value: !last ? null : metric === 'active' ? active : queued + blocked,
        status: last ? 'Reported' : 'No measurement',
        coverage: metric === 'waiting' && last ? queued + ' queued · ' + blocked + ' blocked' : '',
        latest: last?.time,
      };
    }
  };
}

// Inputs arrive sorted by observation time and then board delivery sequence.
// Group equal instants before displaying totals, without dropping their events.
export function countHistory(samples: Sample[], start: number, end: number, measured: boolean, single: boolean) {
  const rows = samples.filter(s => s.time <= end && (s.data.key !== 'state') === measured);
  const series = {active: measuredSeries(single), waiting: measuredSeries(single)};
  const jobs = trackedJobs();
  const path: CountPoint[] = [];
  let next = 0, expiry = 0;
  const nextTime = () => rows[next]?.time ?? Infinity;
  const expires = () => measured && expiry < next ? rows[expiry].time + freshness + 1 : Infinity;
  const read = (metric: 'active' | 'waiting') => measured ? series[metric].read() : jobs.read(metric);
  let time = start;
  while (time <= end) {
    // Merge the two ordered streams. On ties, retire the old value before adding the new one.
    while (Math.min(nextTime(), expires()) <= time) {
      const expired = expires() <= nextTime();
      const row = rows[expired ? expiry++ : next++];
      if (row.data.key === 'state') jobs.apply(row);
      else series[row.data.key === 'active' ? 'active' : 'waiting'].apply(row, expired);
    }
    let first = next;
    while (first && rows[first-1].time === time) first--;
    path.push({time, reports:rows.slice(first,next), active:read('active'), waiting:read('waiting')});
    if (time === end) break;
    time = Math.min(end, nextTime(), expires());
  }
  return {rows, start, end, path, measured, observed:path.filter(p => p.reports.length), latest:path.at(-1)};
}

export function countEvidence(rows: Sample[], through: number) {
  const latest = new Map<string, Sample>();
  for (const row of rows) {
    if (row.time > through) break;
    latest.set(row.data.key === 'state' ? jobKey(row) : row.data.source + ':' + row.data.key, row);
  }
  return [...latest.values()].sort((a,b) => b.time-a.time || b.sequence-a.sequence);
}
