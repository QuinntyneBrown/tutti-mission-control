import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiTextField]', host: { class: 'input' } })
export class TuttiTextField {}
