import {Component, computed, input, linkedSignal, output, signal} from '@angular/core';
import {DatePipe, DecimalPipe} from '@angular/common';
import {Machine} from '../workspace/machine';
import {FactoryActivity} from '../factory-activity/factory-activity';
import {FactoryCapacity} from '../factory-capacity/factory-capacity';
import {FactorySummary} from '../factory-summary/factory-summary';
import {FactorySample} from './factory-sample';

@Component({
  selector: 'app-factory-overview',
  imports: [FactoryCapacity, FactoryActivity, FactorySummary, DatePipe, DecimalPipe],
  templateUrl: './factory-overview.html',
  styleUrl: './factory-overview.scss',
  host: {class:'activity factory-review'},
})
export class FactoryOverview {
  readonly machines = input.required<Machine[]>();
  readonly sourceId = input.required<string>();
  readonly sourceName = input.required<string>();
  readonly disconnected = input.required<boolean>();
  readonly switchSource = output<string>();
  readonly refresh = output<void>();
  readonly source = computed(() => this.machines().find(m=>m.id===this.sourceId()));
  readonly choices = computed(() => this.machines().filter(m=>m.factory || m.id===this.sourceId()));
  readonly alternatives = computed(() => this.choices().filter(m=>m.id!==this.sourceId()));
  readonly identity = computed(() => this.source()?.factory ? this.sourceId() : null);
  readonly held = linkedSignal({source:this.identity,computation:():FactorySample|null=>null});
  label(machine:Machine) {
    const repeated = this.choices().some(other=>other.name===machine.name && other.id!==machine.id);
    return repeated ? machine.name+' · '+machine.id.slice(0,8) : machine.name;
  }
  private readonly awaiting = signal('');
  readonly returned = computed(() => this.alternatives().find(m=>m.id===this.awaiting()));
  choose(id:string) {
    this.awaiting.set(this.latest() ? '' : this.sourceId());
    this.switchSource.emit(id);
  }
  readonly expired = computed(() => !this.disconnected() && this.source()?.online===false);
  readonly latest = computed(() => {
    const machine = this.source();
    if (!machine?.factory) return null;
    const {recent,counts} = machine.factory;
    return {recent,counts,contact:machine.contact};
  });
  readonly sample = computed(() => this.held() ?? this.latest());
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
}
