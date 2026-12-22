import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiFormField]', host: { class: 'field' } })
export class TuttiFormField {}
