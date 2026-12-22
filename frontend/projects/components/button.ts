import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiButton]', host: { class: 'btn' } })
export class TuttiButton {}
