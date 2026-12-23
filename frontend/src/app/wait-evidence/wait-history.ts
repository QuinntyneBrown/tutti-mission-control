import type {Sample} from '../dashboard/sample';
import type {WaitAttempt} from './wait-attempt';
import type {WaitVisit} from './wait-visit';

// Consume rows in observed time and then delivery order. A repeated update within a
// visit may explain it, but only a change of phase moves the entry clock.
export function waitHistory(rows: Sample[]) {
  const waits: WaitAttempt[] = [];
  const pending = new Map<string,WaitAttempt>();
  const previous = new Map<string,unknown>();
  for (const row of rows) {
    if (row.data.key !== 'state') continue;
    const key = JSON.stringify([row.data.source,row.data.run,row.data.job]);
    const state = row.data.value['status'];
    const prior = previous.get(key);
    previous.set(key,state);
    let attempt = pending.get(key);
    const visit = attempt?.visits.at(-1);
    if (visit && visit.state === state) {
      visit.observations.push(row);
      continue;
    }
    if (visit) visit.exit = row;
    if (state === 'Blocked' || state === 'Queued') {
      if (!attempt) {
        attempt = {first:row,visits:[]};
        pending.set(key,attempt);
        waits.push(attempt);
      }
      attempt.visits.push({state,observations:[row]});
    } else if (attempt) {
      attempt.stop = row;
      pending.delete(key);
    } else if (state === 'Running' && prior !== 'Running') {
      waits.push({first:row,visits:[],stop:row});
    }
  }
  return waits;
}

export function visitDuration(visit: WaitVisit, through: number) {
  if (visit.state === 'Blocked' && visit.exit?.data.value['status'] === 'Running') return null;
  return (visit.exit?.time ?? through) - visit.observations[0].time;
}

export function waitSummary(attempt: WaitAttempt, through: number) {
  const {first,visits,stop} = attempt;
  const last = visits.at(-1);
  const started = stop?.data.value['status'] === 'Running';
  const gap = started && last?.state !== 'Queued';
  const total = last ? (stop?.time ?? through) - first.time : null;
  const duration = (state: WaitVisit['state']) => {
    const matching = visits.filter(v => v.state === state);
    if (!matching.length || gap) return null;
    return matching.reduce((sum,v) => sum + visitDuration(v,through)!,0);
  };
  return {
    started, gap, total, blocked:duration('Blocked'),
    queued:started ? duration('Queued') : null,
    open:last && !stop ? through - last.observations[0].time : null
  };
}

export function elapsed(ms: number | null) {
  if (ms === null) return 'Unknown';
  if (ms > 0 && ms < 1000) return '<1s';
  const seconds = Math.floor(ms/1000);
  const h = Math.floor(seconds/3600), m = Math.floor(seconds/60)%60, s = seconds%60;
  return [h && h+'h',m && m+'m',s && s+'s'].filter(Boolean).join(' ') || '0s';
}
