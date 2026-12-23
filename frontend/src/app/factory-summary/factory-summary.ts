import { Component, computed, input, model } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Machine } from '../workspace/machine';

@Component({
  selector: 'app-factory-summary',
  imports: [DatePipe, DecimalPipe],
  templateUrl: './factory-summary.html',
  styleUrl: './factory-summary.scss',
})
export class FactorySummary {
  sources = input.required<Machine[]>();
  source = input.required<Machine>();
  sourceId = model('');
  counts = computed(() => this.source().factory!.counts);
  total = computed(() => Object.values(this.counts()).reduce((a,b) => a+b, 0));
  online = computed(() => (this.source().peers ?? []).filter(p => p.status === 'online' && !p.unreachable));
  slots = computed(() => {
    const local = this.source().factory!;
    return this.online().reduce((n,p) => n + (p.accepting ? p.totalSlots : 0), local.accepting ? local.slots : 0);
  });
}
