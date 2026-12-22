import { Directive } from '@angular/core';

@Directive({ selector: '[tuttiThemeToggle]', host: { class: 'theme-toggle' } })
export class TuttiThemeToggle {}
