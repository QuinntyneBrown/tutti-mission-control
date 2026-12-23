import {Component, computed, input} from '@angular/core';
import {Sample} from '../dashboard/sample';
import {Entry} from '../workspace/entry';
import {elapsed, visitDuration, waitHistory, waitSummary} from './wait-history';

@Component({
  selector: 'app-wait-evidence',
  templateUrl: './wait-evidence.html',
  styleUrl: './wait-evidence.scss',
})
export class WaitEvidence {
  readonly samples = input.required<Sample[]>();
  readonly reports = input.required<Entry[]>();
  readonly through = input.required<number>();
  readonly selected = input<Sample|null>(null);
  readonly disconnected = input(false);
  readonly elapsed = elapsed;
  readonly attempts = computed(() => waitHistory(this.samples()));
  readonly reasons = computed(() => {
    const reasons = new Map<string,{at:string;reason:string}[]>();
    for (const entry of this.reports()) {
      const report = entry.report;
      if (!report?.jobs || Date.parse(entry.at) > this.through()) continue;
      for (const job of report.jobs) {
        if (!job.reason?.trim()) continue;
        const key = this.key(report.id,job.id,job.state,job.observedAt ?? entry.at);
        const changes = reasons.get(key) ?? [];
        if (changes.at(-1)?.reason !== job.reason) changes.push({at:entry.at,reason:job.reason});
        reasons.set(key,changes);
      }
    }
    return reasons;
  });
  readonly waits = computed(() => {
    const selected = this.selected()?.sequence;
    const through = this.through();
    return this.attempts().map(attempt => {
      const {visits,first,stop} = attempt;
      const summary = waitSummary(attempt,through);
      const phases = visits.map(visit => ({
        state:visit.state, start:visit.observations[0].data.at,
        end:visit.exit?.data.at ?? new Date(through).toISOString(),
        open:!visit.exit, duration:visitDuration(visit,through),
        selected:visit.observations.some(r=>r.sequence===selected),
        reasons:visit.observations.flatMap(({data}) =>
          this.reasons().get(this.key(data.run,data.job,visit.state,data.at)) ?? [])
      }));
      return {
        job:first.data.job, id:first.sequence, phases, ...summary, stop,
        selected:phases.some(v=>v.selected) || (!!stop && stop.sequence===selected),
      };
    }).sort((a,b)=>Number(b.selected)-Number(a.selected));
  });

  private key(run:string, job:string, state:string, at:string) {
    // Keep sub-millisecond precision from the connector. ISO trailing zeros are immaterial.
    return JSON.stringify([run,job,state,at.replace(/(\.\d*?)0+Z$/,'$1Z').replace('.Z','Z')]);
  }
}
