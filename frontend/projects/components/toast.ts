import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiToast]', host: { class: 'toast' } })
export class TuttiToast {}
