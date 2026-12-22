import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiTextarea]', host: { class: 'input' } })
export class TuttiTextarea {}
