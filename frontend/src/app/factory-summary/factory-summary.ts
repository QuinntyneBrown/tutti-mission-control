import {Component, computed, input} from '@angular/core';
import {DecimalPipe, TitleCasePipe} from '@angular/common';
import {FactorySample} from '../factory-overview/factory-sample';

@Component({
  selector: 'app-factory-summary',
  imports: [DecimalPipe, TitleCasePipe],
  templateUrl: './factory-summary.html',
  styleUrl: './factory-summary.scss',
})
export class FactorySummary {
  readonly sample = input.required<FactorySample>();
  readonly states = ['running','queued','blocked','succeeded','failed'];
  readonly total = computed(() => Object.values(this.sample().counts).reduce((sum,count)=>sum+count,0));
}
