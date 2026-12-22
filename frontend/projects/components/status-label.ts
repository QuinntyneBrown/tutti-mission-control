import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiStatusLabel]', host: { class: 'status-label' } })
export class TuttiStatusLabel {}
