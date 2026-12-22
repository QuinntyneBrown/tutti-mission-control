import {FactoryPeers} from '../factory-peers/factory-peers';
import {NgComponentOutlet} from '@angular/common';
import {TileRegistry} from './tile-registry';
import {TileContext} from './tile-context';
import {Tile} from './tile';
import {Layout} from './layout';
import {Session} from '../session';
import {Review} from './review';
import {inject} from '@angular/core';
import {Component,computed,input,model,output,signal} from '@angular/core';
import {Item} from '../workspace/item';
import {Machine} from '../workspace/machine';
import {Sample} from './sample';

@Component({
  imports:[FactoryPeers,NgComponentOutlet],
  selector:'app-dashboard',
  host:{'(document:keydown.escape)':'restore()'},
  templateUrl:'./dashboard.html',
  styleUrl:'./dashboard.scss'
})
export class Dashboard {
  metrics=['active','waiting'] as const;
  color(metric:string){return metric==='active'?'var(--color-brand)':'var(--color-warning-icon)'}
  x(time:number){return 600*(1-(this.reference()-time)/(this.range()*60000))}
  y(count:number){return 155-150*count/this.peak()}
  line(metric:'active'|'waiting'){
    let previous=0;
    return this.visible().map(p=>{
      const point=(p.time-previous>120000?'M'+this.x(p.time)+' ':'H'+this.x(p.time)+'V')+this.y(p[metric]);
      previous=p.time;
      return point;
    }).join(' ');
  }
  configuring=signal('');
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
  add(type:string){
    const entry=this.registry.entries.get(type);
    if(!this.editing()||!entry)return;
    this.tiles.update(list=>[...list,{id:crypto.randomUUID(),type,size:'standard',metrics:[...entry.defaults]}]);
  }
  context(tile:Tile):TileContext{
    return {tile,label:this.registry.entries.get(tile.type)!.label,editing:this.editing(),maximized:this.maximized()===tile.id,
      time:this.reference(),review:!!this.review.interval(),points:this.visible(),
      focus:()=>document.getElementById('zoom-'+tile.id)?.focus(),maximize:()=>this.maximized.set(tile.id),
      restore:()=>this.restore(),remove:()=>{if(this.editing())this.remove(tile.id)}};
  }
  label(tile:Tile){return this.names[tile.type]??this.registry.entries.get(tile.type)?.label??tile.type}
  board=input.required<string>();
  auth=inject(Session);
  editing=signal(false);
  notice=signal('');
  maximized=signal('');
  drag=-1;
  revision=0;
  backup?:Layout;
  names:Record<string,string>={counts:'Job counts',machines:'Machines',runs:'Runs',events:'Events'};
  defaults(){return Object.keys(this.names).map(type=>({id:crypto.randomUUID(),type,size:'standard'}))}
  tiles=signal<Tile[]>(this.defaults());
  ready=signal(false);
  async ngOnInit(){
    try{
      const response=await this.auth.request('boards/'+this.board()+'/layout');
      if(!response.ok)throw Error();
      const layout=await response.json();
      if(layout)this.apply(layout);
      this.ready.set(true);
    }catch{this.notice.set('Unable to load layout')}
  }
  snapshot():Layout{
    return {revision:this.revision,machine:this.machine(),range:this.range(),table:this.table(),faults:this.faults(),tiles:this.tiles()};
  }
  apply(layout:Layout){
    this.revision=layout.revision;this.machine.set(layout.machine);this.range.set(layout.range);
    this.table.set(layout.table);this.faults.set(layout.faults);this.tiles.set(layout.tiles);
  }
  edit(){this.backup=this.snapshot();this.editing.set(true);this.maximized.set('');this.notice.set('Editing layout')}
  cancel(){this.configuring.set('');this.apply(this.backup!);this.editing.set(false);this.notice.set('')}
  async save(){
    try{
      const response=await this.auth.request('boards/'+this.board()+'/layout',this.snapshot());
      if(!response.ok)throw Error();
      this.apply(await response.json());this.editing.set(false);this.notice.set('Layout saved');
    }catch{this.notice.set('Save failed. Check the layout or reload to see newer edits.')}
  }
  move(from:number,to:number){
    const tiles=[...this.tiles()];
    if(from<0||to<0||to>=tiles.length||from>=tiles.length)return;
    const trigger=document.activeElement as HTMLElement;
    const [tile]=tiles.splice(from,1);tiles.splice(to,0,tile);this.tiles.set(tiles);
    this.notice.set(this.names[tile.type]+' position '+(to+1));
    requestAnimationFrame(()=>trigger?.focus());
  }
  resize(tile:Tile,size:string){
    this.tiles.update(all=>all.map(t=>t.id===tile.id?{...t,size}:t));
    this.notice.set(this.names[tile.type]+' size '+size);
  }
  remove(id:string){this.tiles.update(all=>all.filter(t=>t.id!==id))}
  restore(){
    const id=this.maximized();this.maximized.set('');
    if(id)requestAnimationFrame(()=>document.getElementById('zoom-'+id)?.focus());
  }
  review=inject(Review);
  source=computed(()=>this.review.interval()?this.review.data():this.samples());
  scope=computed(()=>this.review.interval()?.machine??this.machine());
  runId=computed(()=>this.review.interval()?.run??this.selected());
  eventTime=output<string>();
  table=signal(false);
  faults=signal(false);
  isFault(s:Sample){return ['Failed','Interrupted','Cancelled'].includes(String(s.data.value['status']))}
  events=computed(()=>this.visible().filter(e=>e.data.key==='state'&&(!this.faults()||this.isFault(e))));
  selectRun(item:Item){
    if(!this.review.interval())this.selected.set(item.id);
    else this.review.pause();
    this.inspect.emit(item);
  }
  locate(e:Sample){
    const item=this.items().find(i=>i.id===e.data.run);
    if(item){if(this.review.interval())this.review.seek(e.time);this.selectRun(item);this.eventTime.emit(e.data.at)}
  }
  items=input.required<Item[]>();
  machines=input.required<Machine[]>();
  samples=input.required<Sample[]>();
  updated=input.required<string>();
  selected=model('');
  inspect=output<Item>();
  machine=signal('');
  range=signal(15);
  target=signal<Machine|null>(null);
  reference=computed(()=>this.review.interval()?this.review.time():Date.parse(this.updated()));
  runs=computed(()=>this.items().filter(i=>i.status!=='Backlog'&&Date.parse(i.created)<=this.reference()&&
    (!this.scope()||(i.claimant??i.machine)===this.scope())&&(!this.runId()||i.id===this.runId())).map(i=>this.review.interval()?{...i,status:
      this.review.data().filter(e=>e.time<=this.reference()&&e.data.run===i.id&&e.data.key==='state')
        .at(-1)?.data.value['status']?.toString()??'Unconfirmed'}:i));
  scoped=computed(()=>this.source().filter(s=>s.time<=this.reference()&&
    (!this.scope()||s.data.source===this.scope())&&(!this.runId()||s.data.run===this.runId())));
  points=computed(()=>{
    const jobs=new Map<string,string>();
    const counts=new Map<string,number>();
    const queued=new Map<string,number>();
    return this.scoped().map(s=>{
      const {source,job,key,value}=s.data;
      if(key==='state')jobs.set(source+':'+job,String(value['status']));
      else counts.set(source+':'+key,Number(value['count']));
      for(const metric of ['active','waiting']){
        if(key==='state')counts.set(source+':'+metric,[...jobs].filter(([id,state])=>
          id.startsWith(source+':')&&(metric==='active'?state==='Running':['Queued','Blocked'].includes(state))).length);
      }
      const total=(metric:string)=>[...counts].reduce((n,[k,v])=>n+(k.endsWith(':'+metric)?v:0),0);
      const id=source+':'+job;
      if(['Queued','Blocked'].includes(String(value['status']))&&!queued.has(id))queued.set(id,s.time);
      const wait=value['status']==='Running'&&queued.has(id)?(s.time-queued.get(id)!)/1000+' s':'Unknown';
      if(value['status']==='Running')queued.delete(id);
      return {...s,wait,localActive:counts.get(source+':active')??0,localWaiting:counts.get(source+':waiting')??0,active:total('active'),waiting:total('waiting')};
    });
  });
  visible=computed(()=>this.points().filter(p=>p.time>=Math.max(this.review.interval()?.start??0,this.reference()-this.range()*60000)));
  peak=computed(()=>Math.max(1,...this.visible().map(p=>Math.max(p.active,p.waiting))));
  filter(id:string){this.machine.set(id);this.selected.set('');this.target.set(null)}
  claims(id:string){return this.items().filter(i=>i.claimant===id&&['Claimed','Running'].includes(i.status)).length}
}
