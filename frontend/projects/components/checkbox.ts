import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiCheckbox]', host: { class: 'choice' } })
export class TuttiCheckbox {}
