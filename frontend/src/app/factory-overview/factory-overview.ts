import {Component, computed, input, linkedSignal, signal} from '@angular/core';
import {DatePipe, DecimalPipe, TitleCasePipe} from '@angular/common';
import {Machine} from '../workspace/machine';
import {FactoryActivity} from '../factory-activity/factory-activity';
import {FactorySummary} from '../factory-summary/factory-summary';
import {FactorySample} from './factory-sample';

@Component({
  selector: 'app-factory-overview',
  imports: [FactoryActivity, FactorySummary, DatePipe, DecimalPipe, TitleCasePipe],
  templateUrl: './factory-overview.html',
  styleUrl: './factory-overview.scss',
  host: {class:'activity factory-review'},
})
export class FactoryOverview {
  readonly sources = input.required<Machine[]>();
  readonly sourceId = signal('');
  readonly source = computed(() => this.sources().find(m=>m.id===this.sourceId()) ?? this.sources()[0]);
  readonly identity = computed(() => this.source()?.id);
  readonly held = linkedSignal({source:this.identity,computation:():FactorySample|null=>null});
  readonly latest = computed(() => {
    const machine = this.source();
    if (!machine?.factory) return null;
    const {recent,counts} = machine.factory;
    return {recent,counts,contact:machine.contact};
  });
  readonly sample = computed(() => this.latest() && (this.held() ?? this.latest()));
  readonly newer = computed(() => {
    const held = this.held(), latest = this.latest();
    return !!held && !!latest && (held.contact!==latest.contact || JSON.stringify(held)!==JSON.stringify(latest));
  });
  readonly outcomes = computed(() => ['Succeeded','Failed','Cancelled'].map(label => ({
    label, value:this.sample()?.counts[label.toLowerCase()] ?? 0
  })));
  readonly finished = computed(() => this.outcomes().reduce((n,v)=>n+v.value,0));
  readonly ring = computed(() => {
    const [success, failed] = this.outcomes();
    if (!this.finished()) return 'var(--color-border-default)';
    const pct = 100 / this.finished();
    return `conic-gradient(var(--color-success-icon) 0 ${success.value*pct}%,
      var(--color-danger-icon) 0 ${(success.value+failed.value)*pct}%, var(--color-info-solid) 0)`;
  });
  readonly computers = computed(() => {
    const machine = this.source();
    const data = machine.factory!;
    return [{name:machine.name, cpu:data.cpu, slots:data.slots, status:data.accepting?'Online':'Paused'},
      ...(machine.peers ?? []).map(p => {
        const status = p.status !== 'online' ? p.status : p.unreachable ? 'unreachable' : p.accepting ? 'online' : 'paused';
        return {name:p.name, slots:p.totalSlots, cpu:['online','paused'].includes(status)?p.cpu:null, status};
      })];
  });
}
