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
  readonly heading = input('Job counts');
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

  private lastRevealKey = '';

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
    afterRenderEffect(onCleanup => {
      const table = this.table();
      const jump = this.jump();
      const selected = this.selected();
      const scope = this.scope();
      const eventSeq = this.event()?.sequence ?? null;
      const revealKey = JSON.stringify([scope, table, selected, jump, eventSeq]);
      const shouldReveal = revealKey !== this.lastRevealKey;
      this.lastRevealKey = revealKey;

      if (this.event() && shouldReveal) {
        const axis = this.axis()?.nativeElement;
        const tile = axis?.closest('section');
        if (axis && tile) {
          const bottom = axis.getBoundingClientRect().bottom - tile.getBoundingClientRect().bottom;
          if (bottom > 0) tile.scrollTop += bottom;
        }
      }

      const grid = this.grid()?.nativeElement;
      if (!table || !grid) return;

      const sheet = grid.querySelector('table');
      const revealCurrent = () => {
        const eventRow = eventSeq !== null ? grid.querySelector<HTMLElement>('[aria-current="true"]') : null;
        if (eventRow) {
          const edge = grid.getBoundingClientRect(), row = eventRow.getBoundingClientRect();
          const head = sheet?.tHead?.getBoundingClientRect().height ?? 0;
          if (row.top < edge.top + head) grid.scrollTop -= edge.top + head - row.top;
          else if (row.bottom > edge.bottom) grid.scrollTop += row.bottom - edge.bottom;
        } else {
          this.followSample(grid);
        }
      };

      const measureHeight = () => {
        if (!sheet || !grid.clientHeight) return;
        const heading = sheet.tHead?.getBoundingClientRect().height ?? 0;
        let tallest = 0;
        const bodyRows = sheet.tBodies[0]?.rows ?? [];
        for (const row of Array.from(bodyRows)) {
          tallest = Math.max(tallest, row.getBoundingClientRect().height);
        }
        const border = grid.offsetHeight - grid.clientHeight;
        grid.style.setProperty('--count-minimum', Math.ceil(heading + tallest + border) + 'px');
      };

      measureHeight();
      if (shouldReveal) revealCurrent();

      let lastWidth = grid.clientWidth;
      let lastHeight = grid.clientHeight;
      let resizeFrame = 0;
      const onFocusIn = (event: FocusEvent) => {
        const button = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-sample]');
        if (button) this.revealSample(grid, button, false);
      };
      const observer = new ResizeObserver(() => {
        const width = grid.clientWidth;
        const height = grid.clientHeight;
        const resized = width !== lastWidth || height !== lastHeight;
        lastWidth = width;
        lastHeight = height;
        cancelAnimationFrame(resizeFrame);
        resizeFrame = requestAnimationFrame(() => {
          measureHeight();
          if (resized) this.followSample(grid);
        });
      });
      grid.addEventListener('focusin', onFocusIn);
      observer.observe(grid);
      if (sheet) observer.observe(sheet);
      onCleanup(() => {
        cancelAnimationFrame(resizeFrame);
        grid.removeEventListener('focusin', onFocusIn);
        observer.disconnect();
      });
    });
  }

  private revealSample(grid: HTMLElement, button: HTMLElement, center = false) {
    if (!grid.clientHeight) return;
    const selectedRow = button.closest('tr');
    const thead = grid.querySelector('thead');
    if (!selectedRow || !thead) return;
    const rowRect = selectedRow.getBoundingClientRect();
    const heading = thead.getBoundingClientRect().height;
    const origin = grid.getBoundingClientRect().top + grid.clientTop;
    const top = origin + heading;
    const bottom = origin + grid.clientHeight;
    if (center) {
      const ideal = rowRect.top - Math.max(0, bottom - top - rowRect.height) / 2;
      let start = rowRect.top;
      for (let prior = selectedRow.previousElementSibling; prior; prior = prior.previousElementSibling) {
        const candidate = prior.getBoundingClientRect().top;
        if (Math.abs(candidate - ideal) >= Math.abs(start - ideal)) break;
        start = candidate;
      }
      grid.scrollTop += start - top;
    } else if (rowRect.top < top) {
      grid.scrollTop += rowRect.top - top;
    } else if (rowRect.bottom > bottom) {
      grid.scrollTop += rowRect.bottom - bottom;
    }
  }

  private followSample(grid: HTMLElement) {
    const focused = grid.querySelector<HTMLElement>('[data-sample]:focus');
    const held = grid.querySelector<HTMLElement>('[data-sample][aria-pressed="true"]');
    if (focused) this.revealSample(grid, focused, false);
    else if (held) this.revealSample(grid, held, true);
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
