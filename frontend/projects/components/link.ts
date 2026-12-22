import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiLink]', host: { class: 'btn--link' } })
export class TuttiLink {}
