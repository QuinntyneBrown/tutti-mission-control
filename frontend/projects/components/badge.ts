import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiBadge]', host: { class: 'badge' } })
export class TuttiBadge {}
