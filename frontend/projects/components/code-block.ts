import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiCodeBlock]', host: { class: 'code-block' } })
export class TuttiCodeBlock {}
