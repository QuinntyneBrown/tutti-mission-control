import { Component, computed, input } from '@angular/core';
import { TileContext } from '../dashboard/tile-context';
import { countEvidence } from '../job-counts/count-history';

@Component({
  selector: 'app-metric-tile',
  templateUrl: './metric-tile.html',
  styleUrl: './metric-tile.scss',
})
export class MetricTile {
  readonly context = input.required<TileContext>();
  readonly series = computed(() => {
    const context = this.context();
    return context.tile.metrics!.map(key => {
      const [name, source] = key.split(':');
      const metric = name === 'active' ? 'active' : 'waiting';
      const history = context.history(source);
      const latest = history.latest![metric];
      const reporters = countEvidence(history.rows, history.end)
        .filter(s => !history.measured || s.data.key === metric)
        .map(s => s.data.source);
      const samples = context.tile.type !== 'chart' ? [] : history.observed.flatMap(point => {
        const rows = point.reports.filter(r => r.data.key === 'state' || r.data.key === metric);
        if (!rows.length) return [];
        return [{...point[metric], at:rows[0].data.at, source:[...new Set(rows.map(s => s.data.source))].join(', ')}];
      });
      const peak = samples.reduce((n,s) => Math.max(n,s.value ?? 0),1);
      return {
        key, samples, latest, peak,
        at: latest.latest == null ? '—' : new Date(latest.latest).toISOString(),
        source: source || [...new Set(reporters)].join(', ') || '—',
        basis: history.measured ? 'Machine reports' : 'Tracked jobs',
      };
    });
  });
}
