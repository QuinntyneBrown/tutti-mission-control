import { Component, computed, effect, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { DialogFocus } from '../dialog-focus';
import { Machine } from '../workspace/machine';
import { clampRect } from './grid-geometry';
import { Tile } from './tile';
import { TileDefinition } from './tile-definition';

@Component({
  selector: 'app-card-settings-modal',
  imports: [DialogFocus],
  templateUrl: './card-settings-modal.html',
  styleUrl: './card-settings-modal.scss',
})
export class CardSettingsModal {
  readonly tile = input<Tile | null>(null);
  readonly typeLabel = input('');
  readonly entry = input<TileDefinition | null>(null);
  readonly chartEntry = input<TileDefinition | null>(null);
  readonly machines = input<Machine[]>([]);
  readonly metricOptions = input<string[]>([]);
  readonly currentFaults = input(false);

  readonly apply = output<Tile>();
  readonly remove = output<string>();
  readonly closed = output<string>();
  readonly themeChange = output<void>();

  readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');
  readonly dialogFocus = viewChild(DialogFocus);

  readonly presets = [4, 6, 7, 8, 12];
  readonly titleDraft = signal('');
  readonly colDraft = signal(1);
  readonly rowDraft = signal(1);
  readonly wDraft = signal(6);
  readonly hDraft = signal(4);
  readonly metricsDraft = signal<string[]>([]);
  readonly previousSelection = signal<string[]>([]);
  readonly typeDraft = signal('');
  readonly sourceDraft = signal('');
  readonly summaryMinutesDraft = signal<1 | 5>(1);
  readonly faultsDraft = signal(false);
  readonly error = signal('');

  readonly titleInvalid = computed(() => !this.titleDraft().trim() || this.titleDraft().trim().length > 42);
  readonly distinctMetrics = computed(() => [...new Set(this.metricsDraft())]);
  readonly identifierCount = computed(() => this.distinctMetrics().length);
  readonly metricsOverLimit = computed(() => this.identifierCount() > 500);
  readonly previewMetrics = computed(() => this.metricsDraft().slice(0, 8));
  readonly activeEntry = computed(() => {
    const t = this.typeDraft();
    if (['chart', 'table', 'list'].includes(t)) return this.entry() ?? this.chartEntry();
    return this.entry();
  });
  readonly isTelemetry = computed(() => !!this.activeEntry());
  readonly isEvents = computed(() => this.typeDraft() === 'events');
  readonly isSummaryView = computed(() => this.typeDraft() === 'table' || this.typeDraft() === 'list');
  readonly isUnavailable = computed(() => {
    const t = this.typeDraft();
    return !!t && !['counts', 'machines', 'runs', 'events'].includes(t) && !this.activeEntry();
  });
  readonly presentationLabel = computed(() => {
    const t = this.typeDraft();
    return t === 'table' ? 'Table' : t === 'list' ? 'List' : 'Chart';
  });
  readonly sourceLabel = computed(() => {
    const src = this.sourceDraft();
    if (!src) return 'Follow dashboard';
    return this.machines().find(m => m.id === src)?.name ?? src;
  });
  readonly orderedMetrics = computed(() => {
    const selected = this.metricsDraft();
    const rest = this.metricOptions().filter(m => !selected.includes(m));
    return [...selected, ...rest];
  });
  readonly modalHeading = computed(() => {
    const t = this.typeDraft();
    if (t && ['chart', 'table', 'list'].includes(t)) return this.defaultLabelFor(t);
    return this.typeLabel();
  });

  constructor() {
    effect(() => {
      const active = this.tile();
      const el = this.dialog()?.nativeElement;
      if (!active) {
        if (el?.open) el.close();
        return;
      }
      this.titleDraft.set(active.title ?? this.typeLabel());
      this.colDraft.set(active.x + 1);
      this.rowDraft.set(active.y + 1);
      this.wDraft.set(active.w);
      this.hDraft.set(active.h);
      this.typeDraft.set(active.type);
      this.sourceDraft.set(active.source ?? '');
      this.summaryMinutesDraft.set(active.summaryMinutes === 5 ? 5 : 1);
      this.faultsDraft.set(active.faults ?? this.currentFaults());
      const initialMetrics = [...(active.metrics ?? [])];
      this.metricsDraft.set(initialMetrics);
      this.previousSelection.set([...initialMetrics]);
      this.error.set('');
      if (el && !el.open) {
        el.showModal();
        requestAnimationFrame(() => this.dialogFocus()?.focusInitial());
      }
    });
  }

  defaultLabelFor(type: string): string {
    if (type === 'chart' || type === 'table' || type === 'list') return 'Telemetry ' + type;
    return this.typeLabel();
  }

  metricName(key: string): string {
    if (key === 'active') return 'Active jobs';
    if (key === 'waiting') return 'Waiting jobs';
    const [kind, machineId] = key.split(':');
    const name = this.machines().find(m => m.id === machineId)?.name ?? machineId;
    return (kind === 'active' ? 'Active jobs' : 'Waiting jobs') + ' · ' + name;
  }

  setPresentation(next: string) {
    const prev = this.typeDraft();
    if (prev === next) return;
    if (this.titleDraft().trim() === this.defaultLabelFor(prev)) {
      this.titleDraft.set(this.defaultLabelFor(next));
    }
    this.typeDraft.set(next);
  }

  selectPreset(width: number) {
    this.wDraft.set(width);
    const maxCol = 13 - width;
    if (this.colDraft() > maxCol) this.colDraft.set(maxCol);
  }

  toggleMetric(key: string, enabled: boolean) {
    this.metricsDraft.update(list =>
      enabled ? (list.includes(key) ? list : [...list, key]) : list.filter(m => m !== key)
    );
  }

  moveMetric(key: string, delta: -1 | 1) {
    this.metricsDraft.update(list => {
      const idx = list.indexOf(key);
      const nextIdx = idx + delta;
      if (idx < 0 || nextIdx < 0 || nextIdx >= list.length) return list;
      const copy = [...list];
      [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
      return copy;
    });
  }

  selectAllCatalog() {
    this.metricsDraft.set([...new Set(this.metricOptions())]);
    this.error.set('');
  }

  usePreviousSelection() {
    this.metricsDraft.set([...this.previousSelection()]);
    this.error.set('');
  }

  replaceWithChart() {
    this.typeDraft.set('chart');
    const defaults = this.chartEntry()?.defaults ?? ['active', 'waiting'];
    this.metricsDraft.set([...defaults]);
    this.previousSelection.set([...defaults]);
    this.sourceDraft.set('');
    this.summaryMinutesDraft.set(1);
    this.error.set('');
  }

  onApply() {
    const active = this.tile();
    if (!active) return;
    const title = this.titleDraft().trim();
    if (!title || title.length > 42) {
      this.error.set('Enter a title before applying changes.');
      requestAnimationFrame(() => this.dialogFocus()?.reveal());
      return;
    }
    const entry = this.activeEntry();
    const metrics = this.metricsDraft();
    if (entry) {
      const distinct = new Set(metrics);
      const catalog = new Set(this.metricOptions());
      if (metrics.length === 0) {
        this.error.set('Select at least one metric (1 to 500 identifiers).');
        requestAnimationFrame(() => this.dialogFocus()?.reveal());
        return;
      }
      if (distinct.size !== metrics.length) {
        this.error.set('Remove duplicate metric identifiers before applying.');
        requestAnimationFrame(() => this.dialogFocus()?.reveal());
        return;
      }
      if (distinct.size > 500) {
        this.error.set(`Selected ${distinct.size} identifiers. The limit is 500 identifiers per card.`);
        requestAnimationFrame(() => this.dialogFocus()?.reveal());
        return;
      }
      if (!metrics.every(k => catalog.has(k)) || !entry.validate(metrics)) {
        this.error.set('Select 1 to 500 available metrics.');
        requestAnimationFrame(() => this.dialogFocus()?.reveal());
        return;
      }
    }
    const rect = clampRect({
      x: this.colDraft() - 1,
      y: this.rowDraft() - 1,
      w: this.wDraft(),
      h: this.hDraft(),
    });
    const type = this.typeDraft() || active.type;
    const isDefaultTelemetryTitle = ['chart', 'table', 'list'].includes(type) && title === this.defaultLabelFor(type);
    const updated: Tile = {
      ...active,
      ...rect,
      type,
      title: isDefaultTelemetryTitle ? undefined : title,
      ...(type === 'events' ? { faults: this.faultsDraft() } : {}),
      ...(entry ? {
        metrics: [...metrics],
        source: this.sourceDraft() || undefined,
        summaryMinutes: type === 'chart' ? undefined : this.summaryMinutesDraft(),
        config: undefined,
      } : {}),
    };
    this.dialog()?.nativeElement.close();
    this.apply.emit(updated);
  }

  onDelete() {
    const active = this.tile();
    if (!active) return;
    this.dialog()?.nativeElement.close();
    this.remove.emit(active.id);
  }

  cancelEdit() {
    const id = this.tile()?.id ?? '';
    this.dialog()?.nativeElement.close();
    this.closed.emit(id);
  }
}
