import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiTooltip]', host: { class: 'tooltip' } })
export class TuttiTooltip {}
