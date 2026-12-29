import {afterRenderEffect, Component, computed, ElementRef, input, output, signal, viewChild} from '@angular/core';
import {DatePipe} from '@angular/common';
import {Sample} from '../dashboard/sample';

@Component({
  imports: [DatePipe],
  selector: 'app-event-log',
  host: {class: 'event-log'},
  styleUrl: './event-log.scss',
  templateUrl: './event-log.html',
})
export class EventLog {
  readonly heading = input('Events');
  readonly events = input.required<Sample[]>();
  readonly selected = input<Sample>();
  readonly command = input.required<string>();
  readonly faults = input.required<boolean>();
  readonly jump = input.required<number>();
  readonly message = input.required<string>();
  readonly clear = output<void>();
  readonly focused = signal<number|null>(null);
  readonly tabStop = computed(() => {
    const focused = this.focused();
    return this.events().find(row => row.sequence === focused)?.sequence ?? this.selected()?.sequence ?? this.events()[0]?.sequence;
  });
  readonly toggle = output<void>();
  readonly select = output<Sample>();
  readonly locate = output<Sample>();
  readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  readonly ties = computed(() => {
    const selected = this.selected();
    return selected ? this.events().filter(row => row.time === selected.time) : [];
  });
  readonly position = computed(() => this.ties().findIndex(row => row.sequence === this.selected()?.sequence));
  readonly groups = computed(() => {
    const sizes = new Map<number, number>();
    for (const row of this.events()) sizes.set(row.time, (sizes.get(row.time) ?? 0) + 1);
    return sizes;
  });

  constructor() {
    afterRenderEffect(onCleanup => {
      this.jump();
      this.faults();
      if (!this.selected()) return;
      const list = this.list().nativeElement;
      // Reveal only within this tile. The jump control keeps keyboard focus.
      const reveal = () => {
        const row = list.querySelector('[aria-pressed="true"]');
        if (!row || !list.clientHeight) return;
        const area = list.getBoundingClientRect(), rect = row.getBoundingClientRect();
        if (rect.top < area.top) list.scrollTop -= area.top - rect.top;
        else if (rect.bottom > area.bottom) list.scrollTop += rect.bottom - area.bottom;
      };
      reveal();
      const observer = new ResizeObserver(reveal);
      observer.observe(list);
      onCleanup(() => observer.disconnect());
    });
  }

  cycle() { this.select.emit(this.ties()[(this.position()+1) % this.ties().length]); }
  navigate(event: KeyboardEvent, index: number) {
    const rows = this.list().nativeElement.children;
    switch (event.key) {
      case 'ArrowDown': index++; break;
      case 'ArrowUp': index--; break;
      case 'Home': index=0; break;
      case 'End': index=rows.length-1; break;
      default: return;
    }
    event.preventDefault();
    (rows.item(index) as HTMLElement | null)?.focus();
  }
}
