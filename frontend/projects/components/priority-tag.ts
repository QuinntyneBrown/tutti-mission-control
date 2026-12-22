import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiPriorityTag]', host: { class: 'priority-tag' } })
export class TuttiPriorityTag {}
