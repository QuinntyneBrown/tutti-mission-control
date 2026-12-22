import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiProgress]', host: { class: 'progress' } })
export class TuttiProgress {}
