import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiLatency]', host: { class: 'latency' } })
export class TuttiLatency {}
