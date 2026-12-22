import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiSkeleton]', host: { class: 'skeleton' } })
export class TuttiSkeleton {}
