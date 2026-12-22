import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiAlert]', host: { class: 'alert' } })
export class TuttiAlert {}
