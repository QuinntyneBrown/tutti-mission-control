import { FactorySummary } from '../factory-summary/factory-summary';
import { Component, computed, input, signal } from '@angular/core';
import { DatePipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import { Machine } from '../workspace/machine';
import { RecentJob } from './recent-job';

@Component({
  selector: 'app-factory-overview',
  imports: [FactorySummary, DatePipe, DecimalPipe, TitleCasePipe],
  templateUrl: './factory-overview.html',
  styleUrl: './factory-overview.scss',
})
export class FactoryOverview {
  sources = input.required<Machine[]>();
  sourceId = signal('');
  source = computed(() => this.sources().find(m => m.id === this.sourceId()) ?? this.sources()[0]);
  data = computed(() => this.source()?.factory);
  filter = signal('');
  inspected = signal<number | null>(null);
  jobs = computed(() => this.data()?.recent ?? []);
  statuses = computed(() => new Set(this.jobs().map(job => job.status)));
  history = computed(() => [...this.jobs()].reverse());
  matching = computed(() => this.jobs().filter(j => !this.filter() || j.status === this.filter()));
  states = ['Succeeded', 'Failed', 'Cancelled', 'Running', 'Queued', 'Blocked'];
  outcomes = computed(() => {
    const counts = this.data()?.counts;
    return this.states.slice(0,3).map(label => ({label, value: counts?.[label.toLowerCase()] ?? 0}));
  });
  finished = computed(() => this.outcomes().reduce((n,v) => n+v.value,0));
  ring = computed(() => {
    const [success, failed] = this.outcomes();
    if (!this.finished()) return 'var(--color-border-default)';
    const pct = 100 / this.finished();
    return `conic-gradient(var(--color-success-icon) 0 ${success.value*pct}%,
      var(--color-danger-icon) 0 ${(success.value+failed.value)*pct}%, var(--color-info-solid) 0)`;
  });
  computers = computed(() => {
    const machine = this.source();
    const data = machine.factory!;
    return [{name:machine.name, cpu:data.cpu, slots:data.slots, status:data.accepting?'Online':'Paused'},
      ...(machine.peers ?? []).map(p => {
        const status = p.status !== 'online' ? p.status : p.unreachable ? 'unreachable' : p.accepting ? 'online' : 'paused';
        return {name:p.name, slots:p.totalSlots, cpu:['online','paused'].includes(status)?p.cpu:null, status};
      })];
  });

  duration(job: RecentJob) {
    if (!job.startedAt || !job.completedAt) return '—';
    const s = Math.max(0, Math.round((Date.parse(job.completedAt)-Date.parse(job.startedAt))/1000));
    if (s < 60) return s+'s';
    if (s < 3600) return Math.floor(s/60)+'m '+s%60+'s';
    return Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m';
  }
}
