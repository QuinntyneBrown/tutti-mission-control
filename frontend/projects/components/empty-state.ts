import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiEmptyState]', host: { class: 'empty' } })
export class TuttiEmptyState {}
