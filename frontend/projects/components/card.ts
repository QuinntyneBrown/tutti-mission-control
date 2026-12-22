import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiCard]', host: { class: 'card' } })
export class TuttiCard {}
