import { Component, computed, input } from '@angular/core';
import { TileContext } from '../dashboard/tile-context';
import { countEvidence } from '../job-counts/count-history';
import { resolveEffectiveSource, summarizeMetricSeries } from './metric-summary';

@Component({
  selector: 'app-metric-tile',
  templateUrl: './metric-tile.html',
  styleUrl: './metric-tile.scss',
})
export class MetricTile {
  readonly context = input.required<TileContext>();
  readonly heading = computed(() => this.context().tile.title || this.context().label);
  readonly summaryMinutes = computed<1 | 5>(() => this.context().tile.summaryMinutes === 5 ? 5 : 1);
  readonly machineNames = computed<Record<string, string>>(() =>
    Object.fromEntries(this.context().machines.map(m => [m.id, m.name]))
  );
  readonly summaries = computed(() => {
    const context = this.context();
    return summarizeMetricSeries({
      samples: context.samples,
      metrics: context.tile.metrics ?? [],
      start: context.start,
      referenceTime: context.time,
      summaryMinutes: this.summaryMinutes(),
      measured: context.measured,
      dashboardScope: context.scope,
      tileSource: context.tile.source,
      machineNames: this.machineNames(),
    });
  });
  readonly series = computed(() => {
    const context = this.context();
    const names = this.machineNames();
    return (context.tile.metrics ?? []).map(key => {
      const [name] = key.split(':');
      const metric = name === 'active' ? 'active' : 'waiting';
      const eff = resolveEffectiveSource(context.scope, context.tile.source, key);
      if (!eff.allowed) {
        return {
          key,
          allowed: false,
          samples: [],
          latest: { value: null, status: 'No measurement', coverage: 'Outside dashboard filter', latest: undefined },
          peak: 1,
          at: '—',
          source: names[context.tile.source || context.scope] ?? (context.tile.source || context.scope || '—'),
          basis: context.measured ? 'Machine reports' : 'Tracked jobs',
        };
      }
      const history = context.history(eff.source);
      const latest = history.latest![metric];
      const reporters = countEvidence(history.rows, history.end)
        .filter(s => !history.measured || s.data.key === metric)
        .map(s => names[s.data.source] ?? s.data.source);
      const samples = context.tile.type !== 'chart' ? [] : history.observed.flatMap(point => {
        const rows = point.reports.filter(r => r.data.key === 'state' || r.data.key === metric);
        if (!rows.length) return [];
        return [{
          ...point[metric],
          at: rows[0].data.at,
          source: [...new Set(rows.map(s => names[s.data.source] ?? s.data.source))].join(', '),
        }];
      });
      const peak = samples.reduce((n, s) => Math.max(n, s.value ?? 0), 1);
      return {
        key,
        allowed: true,
        samples,
        latest,
        peak,
        at: latest.latest == null ? '—' : new Date(latest.latest).toISOString(),
        source: (eff.source ? (names[eff.source] ?? eff.source) : [...new Set(reporters)].join(', ')) || '—',
        basis: history.measured ? 'Machine reports' : 'Tracked jobs',
      };
    });
  });

  iso(ms: number | null | undefined): string {
    return ms == null ? '—' : new Date(ms).toISOString();
  }

  formatRange(min: number | null, max: number | null): string {
    if (min === null || max === null) return '—';
    return `${min}–${max} jobs`;
  }
}
