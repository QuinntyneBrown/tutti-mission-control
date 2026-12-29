import { Component, computed, effect, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { DialogFocus } from '../dialog-focus';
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
  readonly typeDraft = signal('');
  readonly faultsDraft = signal(false);
  readonly error = signal('');

  readonly titleInvalid = computed(() => !this.titleDraft().trim() || this.titleDraft().trim().length > 42);
  readonly activeEntry = computed(() => this.typeDraft() === 'chart' && !this.entry() ? this.chartEntry() : this.entry());
  readonly isTelemetry = computed(() => !!this.activeEntry());
  readonly isEvents = computed(() => this.typeDraft() === 'events');
  readonly isUnavailable = computed(() => {
    const t = this.typeDraft();
    return !!t && !['counts', 'machines', 'runs', 'events'].includes(t) && !this.activeEntry();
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
      this.faultsDraft.set(active.faults ?? this.currentFaults());
      this.metricsDraft.set([...(active.metrics ?? [])]);
      this.error.set('');
      if (el && !el.open) {
        el.showModal();
        requestAnimationFrame(() => this.dialogFocus()?.focusInitial());
      }
    });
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

  replaceWithChart() {
    this.typeDraft.set('chart');
    const defaults = this.chartEntry()?.defaults ?? ['active', 'waiting'];
    this.metricsDraft.set([...defaults]);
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
    if (entry && (!entry.validate(metrics) || !metrics.every(k => this.metricOptions().includes(k)))) {
      this.error.set('Select 1 to 500 available metrics.');
      return;
    }
    const rect = clampRect({
      x: this.colDraft() - 1,
      y: this.rowDraft() - 1,
      w: this.wDraft(),
      h: this.hDraft(),
    });
    const type = this.typeDraft() || active.type;
    const updated: Tile = {
      ...active,
      ...rect,
      type,
      title,
      ...(type === 'events' ? { faults: this.faultsDraft() } : {}),
      ...(entry ? { metrics: [...metrics], config: undefined } : {}),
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
