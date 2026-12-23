import {afterNextRender, Component, computed, ElementRef, inject, Injector, input, output, signal, viewChild} from '@angular/core';
import {DatePipe, TitleCasePipe} from '@angular/common';
import {FactorySample} from '../factory-overview/factory-sample';
import {RecentJob} from '../factory-overview/recent-job';
import {elapsed} from '../wait-evidence/wait-history';

@Component({
  imports: [DatePipe, TitleCasePipe],
  selector: 'app-factory-activity',
  templateUrl: './factory-activity.html',
  styleUrl: './factory-activity.scss',
})
export class FactoryActivity {
  readonly sample = input.required<FactorySample>();
  readonly held = input.required<boolean>();
  readonly newer = input.required<boolean>();
  readonly hold = output<void>();
  readonly release = output<void>();
  readonly enlarged = signal(false);
  readonly selected = signal<number|null>(null);
  readonly preview = signal<number|null>(null);
  readonly outcome = signal('');
  readonly kind = signal('');
  readonly order = signal('newest');
  readonly message = signal('');
  readonly matrix = viewChild<ElementRef<HTMLElement>>('matrix');
  readonly table = viewChild<ElementRef<HTMLElement>>('table');
  readonly filter = viewChild.required<ElementRef<HTMLSelectElement>>('filter');
  readonly toggle = viewChild<ElementRef<HTMLButtonElement>>('toggle');
  private readonly injector = inject(Injector);
  readonly states = ['Succeeded','Failed','Cancelled','Running','Queued','Blocked'];
  readonly symbols: Record<string,string> = {Succeeded:'✓',Failed:'×',Cancelled:'−',Running:'▶',Queued:'…',Blocked:'!'};
  readonly elapsed = elapsed;

  // Position belongs to this held reading only. Identical public fields are valid.
  readonly jobs = computed(() => [...this.sample().recent].reverse().map((job,index) => ({
    ...job, index, delay:this.interval(job.createdAt,job.startedAt), runtime:this.interval(job.startedAt,job.completedAt),
  })));
  readonly types = computed(() => [...new Set([this.kind(),...this.jobs().map(j=>j.kind)].filter(Boolean))].sort());
  readonly legend = computed(() => this.states.map(name=>({
    name,count:this.jobs().filter(j=>j.status===name).length,
  })).filter(s=>s.count));
  readonly pending = computed(() => this.jobs().filter(j=>this.isPending(j)));
  readonly failures = computed(() => this.jobs().filter(j=>j.status==='Failed' && (!this.kind() || this.kind()===j.kind)));
  readonly matching = computed(() => this.jobs().filter(job=>this.matches(job)));
  readonly ordered = computed(() => {
    const rows = [...this.matching()];
    const key = this.order();
    if (key==='oldest') return rows;
    if (key==='delay' || key==='runtime') {
      return rows.sort((a,b)=>(b[key] ?? -1)-(a[key] ?? -1) || b.index-a.index);
    }
    return rows.reverse();
  });
  readonly current = computed(() => this.jobs()[this.preview() ?? this.selected() ?? -1]);
  readonly tabStop = computed(() => this.current()?.index ?? this.matching().at(-1)?.index ?? this.jobs().length-1);

  private interval(start:string|null, end:string|null) {
    if (!start || !end) return null;
    const delta = Date.parse(end)-Date.parse(start);
    return delta>=0 ? delta : null;
  }
  private isPending(job:RecentJob) {
    return !job.startedAt && (job.status==='Queued' || job.status==='Blocked');
  }
  matches(job:RecentJob) {
    const status = this.outcome();
    return (!this.kind() || this.kind()===job.kind) &&
      (status==='pending' ? this.isPending(job) : !status || status===job.status);
  }
  change(outcome:string,kind=this.kind()) {
    this.kind.set(kind);
    this.outcome.set(outcome);
    this.message.set('');
    this.preview.set(null);
    const index = this.selected();
    if (index!==null && !this.matches(this.jobs()[index])) this.selected.set(null);
  }
  clear() {
    this.change('','');
    this.filter().nativeElement.focus();
  }
  inspect(index:number) {
    if (!this.held()) this.hold.emit();
    this.preview.set(index);
  }
  latest() {
    this.preview.set(null);
    this.selected.set(null);
    this.message.set('');
    this.release.emit();
    this.toggle()?.nativeElement.focus();
  }
  navigate(event:KeyboardEvent, index:number) {
    const matrix = this.matrix()!.nativeElement;
    const columns = getComputedStyle(matrix).gridTemplateColumns.split(' ').length;
    const end = this.jobs().length-1;
    switch (event.key) {
      case 'Home': index=0; break;
      case 'End': index=end; break;
      case 'ArrowLeft': index--; break;
      case 'ArrowRight': index++; break;
      case 'ArrowUp': index-=columns; break;
      case 'ArrowDown': index+=columns; break;
      default: return;
    }
    event.preventDefault();
    if (index>=0 && index<=end) this.focusMark(index);
  }
  step(direction:number, failures=false) {
    const jobs = failures ? this.failures() : this.matching();
    if (!jobs.length) return;
    const from = this.current()?.index ?? (direction===1 ? -1 : this.jobs().length);
    const next = direction===1 ? jobs.find(j=>j.index>from) : [...jobs].reverse().find(j=>j.index<from);
    const job = next ?? jobs[direction===1 ? 0 : jobs.length-1];
    if (failures) this.change('Failed');
    this.inspect(job.index);
    afterNextRender(()=>this.focusMark(job.index),{injector:this.injector});
    const label = failures?'failure':'match';
    this.message.set((next?'':direction===1?'Wrapped to the first '+label+'. ':'Wrapped to the last '+label+'. ')+
      (jobs.indexOf(job)+1)+' of '+jobs.length);
  }
  focusMark(index:number) {
    this.inspect(index);
    const mark = this.matrix()?.nativeElement.children.item(index) as HTMLElement | null;
    mark?.focus({preventScroll:true});
    mark?.scrollIntoView({behavior:'instant',block:'nearest',inline:'nearest'});
  }
  locate(index:number) {
    this.inspect(index);
    if (!this.matches(this.jobs()[index])) {
      this.change('','');
      this.message.set('Filters cleared to reveal this job.');
    }
    this.selected.set(index);
    this.reveal(true);
  }
  drill(index:number) {
    this.selected.set(index);
    this.inspect(index);
    afterNextRender(()=>this.focusMark(index),{injector:this.injector});
  }
  sort(order:string) {
    this.order.set(order);
    this.reveal(false);
  }
  private reveal(focus:boolean) {
    afterNextRender(()=>{
      const row = this.table()?.nativeElement.querySelector<HTMLButtonElement>('tr[aria-current="true"] button');
      if (!row) return;
      if (focus) row.focus({preventScroll:true});
      row.scrollIntoView({behavior:'instant',block:'center',inline:'nearest'});
    },{injector:this.injector});
  }
}
