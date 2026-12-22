import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiStatusDot]', host: { class: 'status-dot' } })
export class TuttiStatusDot {}
