import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiSelect]', host: { class: 'select' } })
export class TuttiSelect {}
