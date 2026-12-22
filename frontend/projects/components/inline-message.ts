import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiInlineMessage]', host: { class: 'inline-message' } })
export class TuttiInlineMessage {}
