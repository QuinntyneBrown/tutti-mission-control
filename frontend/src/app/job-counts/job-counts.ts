import { effect, inject, afterRenderEffect, ElementRef, viewChild, Component, computed, input, linkedSignal, model, signal } from '@angular/core';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { Review } from '../dashboard/review';
import { Sample } from '../dashboard/sample';
import { Machine } from '../workspace/machine';
import { waitHistory, waitSummary, elapsed } from '../wait-evidence/wait-history';
import { countEvidence, countHistory, freshness, isWaiting, metrics } from './count-history';

@Component({
  selector: 'app-job-counts',
  imports: [DatePipe, TitleCasePipe],
  templateUrl: './job-counts.html',
  styleUrl: './job-counts.scss',
  host: { class: 'job-count' },
})
export class JobCounts {
  readonly history = input.required<ReturnType<typeof countHistory>>();
  readonly jump = input.required<number>();
  readonly event = input<Sample>();
  readonly axis = viewChild<ElementRef<HTMLElement>>('axis');
  readonly grid = viewChild<ElementRef<HTMLElement>>('grid');
  readonly scope = input.required<string>();
  readonly machines = input.required<Machine[]>();
  readonly loaded = input.required<boolean>();
  readonly table = model.required<boolean>();
  readonly expanded = signal(false);
  readonly metrics = metrics;
  readonly freshness = freshness;
  readonly selected = linkedSignal({
    source: () => [this.scope(),this.jump()],
    computation: (): number | null => null,
  });
  readonly index = computed(() => this.history().observed.findIndex(p => p.time === this.selected()));
  readonly reading = computed(() => this.history().observed[this.index()] ?? this.history().latest);
  readonly sources = computed(() => new Map(this.machines().map(m => [m.id, m.name])));
  readonly evidence = computed(() => countEvidence(this.history().rows, this.reading()!.time));
  readonly peak = computed(() => this.history().path.reduce((peak,p) =>
    Math.max(peak,p.active.value ?? 0,p.waiting.value ?? 0), 1));

  // The latest state is retained until a new observation. A numeric expiry breaks the line.
  readonly lines = computed(() => this.metrics.map(metric => {
    let connected = false;
    const segments: string[] = [];
    for (const point of this.history().path) {
      const value = point[metric].value;
      const x = this.x(point.time);
      if (connected) segments.push('H' + x);
      if (value !== null) segments.push((connected ? 'V' : 'M' + x + ' ') + this.y(value));
      connected = value !== null;
    }
    const marks = this.history().observed.filter(p =>
      p.reports.some(s => s.data.key === metric || s.data.key === 'state'));
    return {metric, d:segments.join(' '), marks};
  }));

  readonly elapsed = elapsed;
  private readonly review = inject(Review);
  private readonly priorRuns = computed(() => {
    const scope = this.review.interval();
    if (!scope || !this.table()) return new Set<string>();
    const rows = this.history().rows;
    const started = new Set(rows.filter(s => s.time>=scope.start && s.data.value['status']==='Running').map(s=>s.data.run));
    return new Set(rows.filter(s => s.time<scope.start && isWaiting(s.data.value['status']) && started.has(s.data.run))
      .map(s=>s.data.run));
  });
  readonly waits = computed(() => {
    const waits = new Map<number,ReturnType<typeof waitSummary>>();
    const rows = this.history().rows;
    const scope = this.review.interval();
    const runs = this.priorRuns();
    const context = this.review.prior();
    const full = scope && runs.size ? [
      ...[...runs].flatMap(run=>context.get(run) ?? []),
      ...rows.filter(s=>s.time>=scope.start && (!runs.has(s.data.run)||context.has(s.data.run)))
    ] : rows;
    for (const attempt of waitHistory(full)) {
      if (attempt.stop?.data.value['status'] === 'Running') {
        waits.set(attempt.stop.sequence,waitSummary(attempt,attempt.stop.time));
      }
    }
    return waits;
  });

  constructor() {
    effect(onCleanup => {
      const runs = this.priorRuns();
      let active = true;
      onCleanup(() => { active = false; });
      const load = async () => {
        for (const run of runs) {
          if (!active) return;
          try { await this.review.earlierVisits(run); }
          catch { /* An unverified queue duration stays unknown. */ }
        }
      };
      void load();
    });
    afterRenderEffect(() => {
      this.jump();
      if (!this.event()) return;
      const axis = this.axis()?.nativeElement;
      const tile = axis?.closest('section');
      if (axis && tile) {
        const bottom = axis.getBoundingClientRect().bottom-tile.getBoundingClientRect().bottom;
        if (bottom > 0) tile.scrollTop += bottom;
      }
      const grid = this.grid()?.nativeElement;
      const current = grid?.querySelector('[aria-current="true"]');
      if (grid && current) {
        const edge = grid.getBoundingClientRect(), row = current.getBoundingClientRect();
        const head = grid.querySelector('thead')!.getBoundingClientRect().height;
        if (row.top < edge.top+head) grid.scrollTop -= edge.top+head-row.top;
        else if (row.bottom > edge.bottom) grid.scrollTop += row.bottom-edge.bottom;
      }
    });
  }

  x(time: number) {
    const {start,end} = this.history();
    return 100 * (time-start) / Math.max(end-start,1);
  }
  y(value: number) { return 100 - 100 * value / this.peak(); }
  iso(time: number) { return new Date(time).toISOString(); }

  move(index: number) {
    const rows = this.history().observed;
    this.selected.set(rows[Math.max(0, Math.min(rows.length-1, index))]?.time ?? null);
  }
  inspect(event: MouseEvent) {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const position = 100*(event.clientX-box.left)/box.width;
    let nearest = Infinity, time: number | null = null;
    for (const point of this.history().observed) {
      const distance = Math.abs(this.x(point.time)-position);
      if (distance < nearest) {
        nearest = distance;
        time = point.time;
      }
    }
    this.selected.set(time);
  }
  navigate(event: KeyboardEvent) {
    const last = this.history().observed.length-1;
    const index = this.index();
    switch(event.key) {
      case 'Home': this.move(0); break;
      case 'End': this.move(last); break;
      case 'ArrowLeft': case 'ArrowDown': this.move(index < 0 ? last : index-1); break;
      case 'ArrowRight': case 'ArrowUp': this.move(index+1); break;
      default: return;
    }
    event.preventDefault();
  }
}
