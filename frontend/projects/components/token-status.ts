import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiTokenStatus]', host: { class: 'token-status' } })
export class TuttiTokenStatus {}
