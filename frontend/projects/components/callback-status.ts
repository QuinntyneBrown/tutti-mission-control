import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiCallbackStatus]', host: { class: 'callback-status' } })
export class TuttiCallbackStatus {}
