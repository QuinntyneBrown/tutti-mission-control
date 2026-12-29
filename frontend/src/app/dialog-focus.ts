import { DestroyRef, Directive, ElementRef, inject } from '@angular/core';

@Directive({
  selector: 'dialog[appDialogFocus], [role="dialog"][appDialogFocus]',
})
export class DialogFocus {
  private readonly host: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly onFocusIn = (event: FocusEvent) => {
    this.reveal(event.target as HTMLElement | null);
  };
  private readonly onResize = () => {
    this.reveal(document.activeElement as HTMLElement | null);
  };

  constructor() {
    this.host.addEventListener('focusin', this.onFocusIn);
    window.addEventListener('resize', this.onResize);
    inject(DestroyRef).onDestroy(() => {
      this.host.removeEventListener('focusin', this.onFocusIn);
      window.removeEventListener('resize', this.onResize);
    });
  }

  focusInitial() {
    const selectors = [
      '[aria-invalid="true"]',
      '.dialog__body input:enabled, .dialog__body textarea:enabled, .dialog__body select:enabled',
      'button:enabled',
    ];
    const target = selectors
      .flatMap(selector => Array.from(this.host.querySelectorAll<HTMLElement>(selector)))
      .find(el => !el.closest('[inert]') && el.getClientRects().length > 0);
    if (!target) return;
    target.focus({ preventScroll: true });
    const body = target.closest<HTMLElement>('.dialog__body');
    if (!body) return;
    body.scrollTop = 0;
    this.reveal(target);
    document.fonts?.ready?.then(() => {
      if (document.activeElement !== target) return;
      body.scrollTop = 0;
      this.reveal(target);
    });
  }

  reveal(target?: HTMLElement | null) {
    const field = target ?? (document.activeElement as HTMLElement | null);
    const body = field?.closest<HTMLElement>('.dialog__body');
    if (!body || !field || field === body || !this.host.contains(field) || !field.getClientRects().length) return;
    const view = body.getBoundingClientRect();
    const box = field.getBoundingClientRect();
    const inset = parseFloat(getComputedStyle(body).paddingBottom) || 0;
    const scale = view.height / body.offsetHeight || 1;
    const room = view.height - 2 * inset * scale;
    if (box.height > room) return;
    let top = box.top;
    let bottom = box.bottom;
    const help = (field.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
    const context = [field.closest<HTMLElement>('label, .field'), ...help.map(id => document.getElementById(id))];
    for (const el of context) {
      if (!el || !body.contains(el) || !el.getClientRects().length) continue;
      const rect = el.getBoundingClientRect();
      const first = Math.min(top, rect.top);
      const last = Math.max(bottom, rect.bottom);
      if (last - first <= room) {
        top = first;
        bottom = last;
      }
    }
    if (top < view.top) body.scrollTop += (top - view.top) / scale - inset;
    else if (bottom > view.bottom) body.scrollTop += (bottom - view.bottom) / scale + inset;
  }
}
