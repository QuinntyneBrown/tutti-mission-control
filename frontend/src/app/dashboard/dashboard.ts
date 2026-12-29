import {localAcceptance} from '../workspace/local-acceptance';
import {FactoryPeers} from '../factory-peers/factory-peers';
import {NgComponentOutlet} from '@angular/common';
import {TileRegistry} from './tile-registry';
import {TileContext} from './tile-context';
import { CardSettingsModal } from './card-settings-modal';
import { LiveSettingsDiff } from './live-settings-diff';
import { GridInteraction } from './grid-interaction';
import { InPlaceEditToolbar } from './in-place-edit-toolbar';
import { LayoutHistory } from './layout-history';
import { clampRect, defaultTileRect, findNextSpot, resolveCollisions, sortReadingOrder } from './grid-geometry';
import {Tile} from './tile';
import {Layout} from './layout';
import {Session} from '../session';
import {Review} from './review';
import {EventLog} from '../event-log/event-log';
import {JobCounts} from '../job-counts/job-counts';
import {countHistory} from '../job-counts/count-history';
import { effect, ElementRef, inject, linkedSignal, viewChild } from '@angular/core';
import {Component,computed,input,model,output,signal} from '@angular/core';
import {Item} from '../workspace/item';
import {Machine} from '../workspace/machine';
import {Sample} from './sample';

@Component({
  imports:[EventLog,JobCounts,FactoryPeers,NgComponentOutlet,InPlaceEditToolbar,CardSettingsModal],
  selector:'app-dashboard',
  host:{
    '(document:keydown.escape)':'onEscape()',
    '(window:pointermove)':'onPointerMove($event)',
    '(window:pointerup)':'onPointerUp($event)',
    '(window:pointercancel)':'onPointerCancel($event)'
  },
  templateUrl:'./dashboard.html',
  styleUrl:'./dashboard.scss'
})
export class Dashboard {
  configuring=signal('');
  readonly themeChange = output<void>();
  readonly settingsTile = computed(() => this.tiles().find(t => t.id === this.configuring()) ?? null);
  readonly settingsEntry = computed(() => {
    const t = this.settingsTile();
    return t ? (this.registry.entries.get(t.type) ?? null) : null;
  });
  readonly chartEntry = computed(() => this.registry.entries.get('chart') ?? null);
  readonly settingsTypeLabel = computed(() => {
    const t = this.settingsTile();
    if (!t) return '';
    return this.names[t.type] ?? this.registry.entries.get(t.type)?.label ?? t.type;
  });
  openSettings(tile: Tile) {
    this.configuring.set(tile.id);
  }
  applyCardSettings(updated: Tile) {
    if (updated.type === 'events' && updated.faults !== undefined) {
      this.faults.set(updated.faults);
    }
    const next = this.tiles().map(t => t.id === updated.id ? clampRect(updated) : t);
    this.commitTiles(sortReadingOrder(resolveCollisions(next, updated.id)));
    this.configuring.set('');
    this.notice.set('Card settings updated.');
    requestAnimationFrame(() => document.getElementById('settings-' + updated.id)?.focus());
  }
  closeSettings(tileId: string) {
    this.configuring.set('');
    if (tileId) requestAnimationFrame(() => document.getElementById('settings-' + tileId)?.focus());
  }
  deleteFromSettings(tileId: string) {
    this.configuring.set('');
    this.remove(tileId);
  }
  draft=signal<string[]>([]);
  options=computed(()=>['active','waiting',...this.machines().flatMap(m=>['active:'+m.id,'waiting:'+m.id])]);
  configure(tile:Tile){this.draft.set([...(tile.metrics??[])]);this.configuring.set(tile.id)}
  toggleMetric(key:string,enabled:boolean){
    this.draft.update(metrics=>enabled?[...metrics,key]:metrics.filter(m=>m!==key));
  }
  applyMetrics(tile:Tile){
    const metrics=this.draft();
    if(!this.registry.entries.get(tile.type)?.validate(metrics)||!metrics.every(k=>this.options().includes(k))){
      this.notice.set('Select 1 to 500 available metrics.');return;
    }
    this.tiles.update(list=>list.map(t=>t.id===tile.id?{...t,metrics}:t));
    this.configuring.set('');this.notice.set('Metrics updated');
  }
  subscribed=computed(()=>this.tiles().some(t=>(!this.maximized()||this.maximized()===t.id)&&
    (['counts','events'].includes(t.type)||this.registry.entries.has(t.type))));

  registry=inject(TileRegistry);
  readonly historyStack = new LayoutHistory<Tile[]>();
  readonly historyTick = signal(0);
  readonly canUndo = computed(() => { this.historyTick(); return this.historyStack.canUndo(); });
  readonly canRedo = computed(() => { this.historyTick(); return this.historyStack.canRedo(); });
  readonly tileGrid = viewChild<ElementRef<HTMLElement>>('tileGrid');
  readonly interaction = signal<GridInteraction | null>(null);
  startInteraction(event: PointerEvent, tile: Tile, mode: GridInteraction['mode']) {
    if (!this.editing() || event.button !== 0 || window.innerWidth < 768) return;
    const grid = this.tileGrid()?.nativeElement;
    if (!grid) return;
    const rect = grid.getBoundingClientRect();
    const styles = getComputedStyle(grid);
    const gutter = parseFloat(styles.columnGap) || 12;
    const rowUnit = parseFloat(styles.gridAutoRows) || 84;
    const colStep = Math.max(1, (rect.width + gutter) / 12);
    const rowStep = Math.max(1, rowUnit + gutter);
    event.preventDefault();
    (event.currentTarget as HTMLElement)?.setPointerCapture?.(event.pointerId);
    const originRect = { x: tile.x, y: tile.y, w: tile.w, h: tile.h };
    this.interaction.set({
      mode, tileId: tile.id, pointerId: event.pointerId,
      startX: event.clientX, startY: event.clientY,
      originRect, previewRect: { ...originRect },
      beforeTiles: structuredClone(this.tiles()),
      colStep, rowStep,
    });
  }
  onPointerMove(event: PointerEvent) {
    const active = this.interaction();
    if (!active || event.pointerId !== active.pointerId) return;
    const dx = Math.round((event.clientX - active.startX) / active.colStep);
    const dy = Math.round((event.clientY - active.startY) / active.rowStep);
    let nextRect = { ...active.originRect };
    if (active.mode === 'move') {
      nextRect.x = Math.max(0, Math.min(12 - active.originRect.w, active.originRect.x + dx));
      nextRect.y = Math.max(0, active.originRect.y + dy);
    } else if (active.mode === 'resize-e') {
      nextRect.w = Math.max(2, Math.min(12 - active.originRect.x, active.originRect.w + dx));
    } else if (active.mode === 'resize-s') {
      nextRect.h = Math.max(2, active.originRect.h + dy);
    } else if (active.mode === 'resize-se') {
      nextRect.w = Math.max(2, Math.min(12 - active.originRect.x, active.originRect.w + dx));
      nextRect.h = Math.max(2, active.originRect.h + dy);
    }
    if (nextRect.x === active.previewRect.x && nextRect.y === active.previewRect.y
        && nextRect.w === active.previewRect.w && nextRect.h === active.previewRect.h) return;
    const base = structuredClone(active.beforeTiles).map(t =>
      t.id === active.tileId ? clampRect({ ...t, ...nextRect }) : t
    );
    this.interaction.set({ ...active, previewRect: nextRect });
    this.tiles.set(sortReadingOrder(resolveCollisions(base, active.tileId)));
  }
  onPointerUp(event: PointerEvent) {
    const active = this.interaction();
    if (!active || event.pointerId !== active.pointerId) return;
    const changed = JSON.stringify(this.tiles()) !== JSON.stringify(active.beforeTiles);
    this.interaction.set(null);
    if (changed) {
      this.historyStack.push(this.tiles());
      this.historyTick.update(n => n + 1);
    }
  }
  onPointerCancel(event: PointerEvent) {
    const active = this.interaction();
    if (!active || event.pointerId !== active.pointerId) return;
    this.tiles.set(active.beforeTiles);
    this.interaction.set(null);
  }
  onEscape() {
    const active = this.interaction();
    if (active) {
      this.tiles.set(active.beforeTiles);
      this.interaction.set(null);
      return;
    }
    this.restore();
  }
  readonly announcement = signal('');
  onHandleKey(event: KeyboardEvent, tile: Tile) {
    if (!this.editing()) return;
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    let { x, y, w, h } = tile;
    if (event.shiftKey) {
      if (event.key === 'ArrowRight') w = Math.min(12 - x, w + 1);
      else if (event.key === 'ArrowLeft') w = Math.max(2, w - 1);
      else if (event.key === 'ArrowDown') h = h + 1;
      else if (event.key === 'ArrowUp') h = Math.max(2, h - 1);
    } else {
      if (event.key === 'ArrowRight') x = Math.min(12 - w, x + 1);
      else if (event.key === 'ArrowLeft') x = Math.max(0, x - 1);
      else if (event.key === 'ArrowDown') y = y + 1;
      else if (event.key === 'ArrowUp') y = Math.max(0, y - 1);
    }
    if (x === tile.x && y === tile.y && w === tile.w && h === tile.h) return;
    const next = this.tiles().map(t => t.id === tile.id ? clampRect({ ...t, x, y, w, h }) : t);
    this.commitTiles(sortReadingOrder(resolveCollisions(next, tile.id)));
    this.announcement.set(`${this.label(tile)} column ${x + 1}, row ${y + 1}, ${w}×${h}`);
    requestAnimationFrame(() => document.getElementById('handle-' + tile.id)?.focus());
  }
  readonly tileDefinitions = computed(() => [...this.registry.entries.values()]);
  readonly columns = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  readonly backdropCells = computed(() => {
    const bottom = this.tiles().reduce((max, tile) => Math.max(max, tile.y + tile.h), 8);
    const rows = Math.max(8, bottom);
    return Array.from({ length: rows * 12 }, (_, idx) => idx);
  });
  isMissing(tile: Tile): boolean {
    return !this.names[tile.type] && !this.registry.entries.has(tile.type);
  }
  readonly saving = signal(false);
  readonly saveProblem = signal<'' | 'conflict' | 'error'>('');
  readonly savedNotice = signal('');
  readonly hasSavedLayout = signal(false);
  readonly savedBaseline = signal({ machine: '', run: '', range: 15, table: false, faults: false });
  readonly liveEntry = signal({ machine: '', run: '', range: 15, table: false, faults: false });
  readonly activeLiveSettings = computed(() =>
    this.review.interval()
      ? this.liveEntry()
      : { machine: this.machine(), run: this.selected(), range: this.range(), table: this.table(), faults: this.faults() }
  );
  readonly liveSettingsDiffs = computed<LiveSettingsDiff[]>(() => {
    const cur = this.activeLiveSettings();
    const base = this.savedBaseline();
    const machineLabel = (id: string) => id ? (this.machines().find(m => m.id === id)?.name ?? id) : 'All machines';
    const runLabel = (id: string) => id ? (this.items().find(i => i.id === id)?.title ?? id) : 'All runs';
    const rangeLabel = (r: number) => r + ' min';
    const countLabel = (t: boolean) => t ? 'Table' : 'Chart';
    const eventLabel = (f: boolean) => f ? 'Faults only' : 'All events';
    return [
      { label: 'Machine', current: machineLabel(cur.machine), saved: machineLabel(base.machine), changed: cur.machine !== base.machine },
      { label: 'Run', current: runLabel(cur.run), saved: runLabel(base.run), changed: cur.run !== base.run },
      { label: 'Range', current: rangeLabel(cur.range), saved: rangeLabel(base.range), changed: cur.range !== base.range },
      { label: 'Job counts', current: countLabel(cur.table), saved: countLabel(base.table), changed: cur.table !== base.table },
      { label: 'Events', current: eventLabel(cur.faults), saved: eventLabel(base.faults), changed: cur.faults !== base.faults },
    ];
  });
  readonly liveSettingsDescription = computed(() =>
    'Live will reopen with ' + this.liveSettingsDiffs().map(d => d.current).join(', ') + '.'
  );
  readonly editDirty = computed(() => {
    if (!this.editing() || !this.backup) return false;
    const tilesChanged = JSON.stringify(this.tiles()) !== JSON.stringify(this.backup.tiles);
    return tilesChanged || this.liveSettingsDiffs().some(d => d.changed);
  });
  constructor() {
    effect(() => {
      const inReview = !!this.review.interval();
      const machine = this.machine();
      const run = this.selected();
      const range = this.range();
      const table = this.table();
      const faults = this.faults();
      if (!inReview) {
        this.liveEntry.set({ machine, run, range, table, faults });
      }
    });
  }
  private commitTiles(next: Tile[]) {
    this.tiles.set(next);
    if (this.editing()) {
      this.historyStack.push(next);
      this.historyTick.update(n => n + 1);
    }
  }
  undoEdit() {
    const prev = this.historyStack.undo();
    if (!prev) return;
    this.tiles.set(prev);
    this.historyTick.update(n => n + 1);
  }
  redoEdit() {
    const next = this.historyStack.redo();
    if (!next) return;
    this.tiles.set(next);
    this.historyTick.update(n => n + 1);
  }
  restoreAllTiles() {
    this.commitTiles(this.defaults());
    this.notice.set('Restored four default tiles');
  }
  add(type:string){
    const entry=this.registry.entries.get(type);
    if(!this.editing()||!entry)return;
    const list=this.tiles();
    const spot=findNextSpot(list,6,4);
    this.commitTiles([...list,{id:crypto.randomUUID(),type,...spot,metrics:[...entry.defaults]}]);
  }
  context(tile:Tile):TileContext{
    return {tile,label:this.registry.entries.get(tile.type)!.label,editing:this.editing(),maximized:this.maximized()===tile.id,
      time:this.reference(),start:this.start(),scope:this.scope(),measured:this.basis()==='reports',
      samples:this.scoped(),machines:this.machines(),review:!!this.review.interval(),history:this.histories(),
      focus:()=>document.getElementById('zoom-'+tile.id)?.focus(),maximize:()=>this.maximized.set(tile.id),
      restore:()=>this.restore(),remove:()=>{if(this.editing())this.remove(tile.id)}};
  }
  label(tile:Tile){return tile.title??this.names[tile.type]??this.registry.entries.get(tile.type)?.label??tile.type}
  board=input.required<string>();
  boardName=input('');
  auth=inject(Session);
  readonly localAcceptance=localAcceptance;
  editing=signal(false);
  notice=signal('');
  maximized=signal('');
  drag=-1;
  revision=0;
  backup?:Layout;
  names:Record<string,string>={counts:'Job counts',machines:'Machines',runs:'Runs',events:'Events'};
  defaults(){return Object.keys(this.names).map(type=>({id:crypto.randomUUID(),type,...defaultTileRect(type)}))}
  tiles=signal<Tile[]>(this.defaults());
  ready=signal(false);
  async ngOnInit(){
    try{
      const response=await this.auth.request('boards/'+this.board()+'/layout');
      if(!response.ok)throw Error();
      const layout=await response.json();
      if(layout){this.hasSavedLayout.set(true);this.apply(layout);}
      this.ready.set(true);
    }catch{this.notice.set('Unable to load layout')}
  }
  snapshot():Layout{
    const live=this.activeLiveSettings();
    return {revision:this.revision,machine:live.machine,run:live.run,range:live.range,table:live.table,faults:live.faults,tiles:this.tiles()};
  }
  apply(layout:Layout){
    const run=layout.run??'';
    this.revision=layout.revision;
    this.savedBaseline.set({machine:layout.machine,run,range:layout.range,table:layout.table,faults:layout.faults});
    this.tiles.set(layout.tiles);
    if(!this.review.interval()){
      this.machine.set(layout.machine);this.selected.set(run);this.range.set(layout.range);
      this.table.set(layout.table);this.faults.set(layout.faults);
      this.liveEntry.set({machine:layout.machine,run,range:layout.range,table:layout.table,faults:layout.faults});
    }
    if(this.maximized()&&!layout.tiles.some(t=>t.id===this.maximized())){
      this.maximized.set('');
      const next=layout.tiles[0]?.id;
      if(next)requestAnimationFrame(()=>document.getElementById('zoom-'+next)?.focus());
    }
  }
  edit(){
    this.backup=this.snapshot();
    this.savedNotice.set('');
    this.saveProblem.set('');
    this.historyStack.reset(this.tiles());
    this.historyTick.update(n=>n+1);
    this.editing.set(true);
    this.maximized.set('');
    this.notice.set('Editing layout');
  }
  cancel(){this.interaction.set(null);this.saveProblem.set('');this.configuring.set('');this.apply(this.backup!);this.editing.set(false);this.notice.set('')}
  async save(){
    if(this.saving()||!this.tiles().length)return;
    this.saving.set(true);
    this.saveProblem.set('');
    try{
      const response=await this.auth.request('boards/'+this.board()+'/layout',this.snapshot());
      if(response.status===409){
        this.saveProblem.set('conflict');
        this.notice.set('A newer layout was saved elsewhere.');
        return;
      }
      if(!response.ok)throw Error();
      const saved:Layout=await response.json();
      this.hasSavedLayout.set(true);
      this.apply(saved);
      this.editing.set(false);
      this.notice.set('');
      this.savedNotice.set('Layout saved. Live reopened with '+saved.tiles.length+(saved.tiles.length===1?' card.':' cards.'));
    }catch{
      this.saveProblem.set('error');
      this.notice.set('Save failed. Check the layout or retry.');
    }
    finally{this.saving.set(false)}
  }
  async loadSavedVersion(){
    try{
      const response=await this.auth.request('boards/'+this.board()+'/layout');
      if(!response.ok)throw Error();
      const latest:Layout|null=await response.json();
      if(latest){
        this.hasSavedLayout.set(true);
        this.apply(latest);
        this.backup=this.snapshot();
        this.historyStack.reset(this.tiles());
        this.historyTick.update(n=>n+1);
      }
      this.saveProblem.set('');
      this.notice.set('Loaded latest saved layout.');
    }catch{
      this.saveProblem.set('error');
      this.notice.set('Unable to load latest layout.');
    }
  }
  async keepDraftRevision(){
    try{
      const response=await this.auth.request('boards/'+this.board()+'/layout');
      if(!response.ok)throw Error();
      const latest:Layout|null=await response.json();
      if(latest){
        this.revision=latest.revision;
        this.hasSavedLayout.set(true);
        this.savedBaseline.set({machine:latest.machine,run:latest.run??'',range:latest.range,table:latest.table,faults:latest.faults});
      }
      this.saveProblem.set('');
      this.notice.set('Draft kept on latest revision. Save layout when ready.');
    }catch{
      this.saveProblem.set('error');
      this.notice.set('Unable to refresh layout revision.');
    }
  }
  tileSize(tile:Tile){
    if(tile.w===12&&tile.h>=8)return 'large';
    if(tile.w===12)return 'wide';
    if(tile.h>=8)return 'tall';
    return 'standard';
  }
  move(from:number,to:number){
    const tiles=sortReadingOrder(this.tiles());
    if(from<0||to<0||to>=tiles.length||from>=tiles.length)return;
    const trigger=document.activeElement as HTMLElement;
    const moved=tiles[from], target=tiles[to];
    const next=tiles.map(t=>{
      if(t.id===moved.id)return clampRect({...t,x:from<to?0:target.x,y:from<to?target.y+target.h:target.y});
      if(t.id===target.id)return clampRect({...t,x:moved.x,y:from<to?moved.y:moved.y+moved.h});
      return t;
    });
    this.commitTiles(sortReadingOrder(resolveCollisions(next,target.id)));
    this.notice.set(this.label(moved)+' position '+(to+1));
    requestAnimationFrame(()=>trigger?.focus());
  }
  resize(tile:Tile,size:string){
    const dims=size==='large'?{w:12,h:8}:size==='wide'?{w:12,h:4}:size==='tall'?{w:6,h:8}:{w:6,h:4};
    const next=this.tiles().map(t=>t.id===tile.id?clampRect({...t,...dims}):t);
    this.commitTiles(sortReadingOrder(resolveCollisions(next,tile.id)));
    this.notice.set(this.label(tile)+' size '+size);
  }
  remove(id:string){
    const ordered=sortReadingOrder(this.tiles());
    const index=ordered.findIndex(t=>t.id===id);
    const next=ordered.filter(t=>t.id!==id);
    this.commitTiles(next);
    if(this.maximized()===id){
      this.maximized.set('');
      const focusId=next[Math.min(Math.max(index,0),next.length-1)]?.id;
      if(focusId)requestAnimationFrame(()=>document.getElementById('zoom-'+focusId)?.focus());
    }else if(this.editing()){
      const focusId=next[Math.min(Math.max(index,0),next.length-1)]?.id;
      requestAnimationFrame(()=>{
        if(focusId)document.getElementById('handle-'+focusId)?.focus();
        else document.querySelector<HTMLElement>('[data-edit-toolbar] button')?.focus();
      });
    }
  }
  restore(){
    const id=this.maximized();this.maximized.set('');
    if(id)requestAnimationFrame(()=>document.getElementById('zoom-'+id)?.focus());
  }
  review=inject(Review);
  source=computed(()=>this.review.interval()?this.review.data():this.samples());
  scope=computed(()=>this.review.interval()?.machine??this.machine());
  runId=computed(()=>this.review.interval()?.run??this.selected());
  event=output<Sample>();
  table=signal(false);
  faults=signal(false);
  isFault(s:Sample){return ['Failed','Interrupted','Cancelled'].includes(String(s.data.value['status']))}
  events=computed(()=>this.visible().filter(e=>e.data.key==='state'&&(!this.faults()||this.isFault(e)))
    .sort((a,b)=>b.time-a.time||a.sequence-b.sequence));
  delivery=linkedSignal({
    source:()=>[this.board(),this.review.interval(),this.review.time(),this.scope(),this.runId(),this.range()],
    computation:():number|null=>null
  });
  chosen=computed(()=>this.events().find(e=>e.sequence===this.delivery()));
  command=computed(()=>this.runs().find(i=>i.id===this.chosen()?.data.run)?.status??'Unknown');
  jump=signal(0);
  eventMessage=linkedSignal(()=>{
    this.delivery();this.faults();
    return '';
  });
  choose(e:Sample|undefined){
    if(!e)return;
    if(this.review.interval())this.review.seek(e.time);
    else this.locate(e);
    this.delivery.set(e.sequence);
    this.jump.update(n=>n+1);
  }
  toggleFaults(){
    const active=this.chosen();
    this.faults.update(enabled=>!enabled);
    if(active&&this.faults()&&!this.isFault(active)){
      this.delivery.set(null);
      this.eventMessage.set('Faults hides the selected event. Selection cleared.');
    }
  }
  selectRun(item:Item){
    if(!this.review.interval())this.selected.set(item.id);
    else this.review.pause();
    this.inspect.emit(item);
  }
  locate(e:Sample){
    const item=this.runs().find(i=>i.id===e.data.run)??this.items().find(i=>i.id===e.data.run);
    if(!item){this.notice.set('Run details unavailable');return}
    this.selectRun(this.review.interval()?this.historical(item):item);
    this.event.emit(e);
  }
  historical(item:Item):Item{
    const status=this.review.statuses().get(item.id)??'Unknown';
    return {...item,status,claimant:['Ready','Backlog','Unknown'].includes(status)?null:item.claimant};
  }
  items=input.required<Item[]>();
  machines=input.required<Machine[]>();
  samples=input.required<Sample[]>();
  updated=input.required<string>();
  selected=model('');
  inspect=output<Item>();
  machine=signal('');
  range=signal(15);
  targetId=signal('');
  target=computed(()=>this.machines().find(m=>m.id===this.targetId()));
  disconnected=input(false);
  now=input.required<number>();
  reference=computed(()=>this.review.interval()?this.review.time():Math.max(this.now(), Date.parse(this.updated())||0));
  runs=computed(()=>this.items().filter(i=>i.status!=='Backlog'&&Date.parse(i.created)<=this.reference()&&
    (!this.scope()||(i.claimant??i.machine)===this.scope())&&(!this.runId()||i.id===this.runId())).map(i=>this.review.interval()?this.historical(i):i));
  scoped=computed(()=>this.source().filter(s=>s.time<=this.reference()&&
    (!this.scope()||s.data.source===this.scope())&&(!this.runId()||s.data.run===this.runId())));
  start=computed(()=>Math.max(this.review.interval()?.start??0,this.reference()-this.range()*60000));
  visible=computed(()=>this.scoped().filter(p=>p.time>=this.start()));
  hasJobs=computed(()=>this.scoped().some(s=>s.data.key==='state'));
  hasReports=computed(()=>this.scoped().some(s=>s.data.key!=='state'));
  basis=linkedSignal(()=>{
    const jobs=this.hasJobs(), reports=this.hasReports();
    return reports&&!jobs?'reports':'jobs';
  });
  histories=computed(()=>{
    const rows=this.scoped(), start=this.start(), end=this.reference();
    const measured=this.basis()==='reports', scope=this.scope();
    const cache=new Map<string,ReturnType<typeof countHistory>>();
    return (source='')=>{
      if(!cache.has(source)){
        const matching=source?rows.filter(row=>row.data.source===source):rows;
        cache.set(source,countHistory(matching,start,end,measured,!!(source||scope)));
      }
      return cache.get(source)!;
    };
  });
  history=computed(()=>this.histories()());
  countScope=computed(()=>JSON.stringify([this.scope(),this.runId(),this.basis(),this.review.interval(),this.review.interval()?this.review.time():null,this.range()]));
  filter(id:string){this.machine.set(id);this.selected.set('');this.targetId.set('')}
  claims(id:string){return this.items().filter(i=>i.claimant===id&&['Claimed','Running'].includes(i.status)).length}
}
