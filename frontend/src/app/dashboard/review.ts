import {computed,DestroyRef,inject,Injectable,linkedSignal,signal} from '@angular/core';
import {Session} from '../session';
import {Interval} from './interval';
import {CommandStatus} from './command-status';
import {Sample} from './sample';

@Injectable()
export class Review {
  direction=signal(1);
  continuous=signal(false);
  failed=signal(false);
  earliest=0;
  private pending?:Promise<{scope:Interval;rows:Sample[];commands:CommandStatus[];high:number}|null>;
  private high=0;
  private commands=signal<CommandStatus[]>([]);
  statuses=computed(()=>{
    const states=new Map<string,string>();
    const time=this.time();
    for(const entry of this.commands()){
      if(Date.parse(entry.at)>time)break;
      states.set(entry.run,entry.status);
    }
    return states;
  });
  private crossing=false;
  change(direction:number,continuous=this.continuous()){
    this.pause();this.reset();
    this.direction.set(direction);this.continuous.set(continuous);
  }
  reset(){this.version++;this.pending=undefined;this.failed.set(false);this.crossing=false}
  prefetch(){
    const old=this.interval();
    if(!old||!this.continuous()||this.pending)return;
    const width=old.end-old.start;
    const forward=this.direction()>0;
    const start=forward?old.end:Math.max(this.earliest,old.start-width);
    const end=forward?Math.min(Date.now(),old.end+width):old.start;
    if(start>=end)return;
    const scope={...old,start,end};
    const version=this.version;
    this.pending=this.read(scope,()=>version===this.version).then(result=>({scope,...result})).catch(()=>null);
  }
  async cross(time:number){
    if(this.crossing)return;
    const version=this.version;
    this.crossing=true;
    const result=await this.pending;
    if(version!==this.version)return;
    this.crossing=false;
    this.pending=undefined;
    if(!this.playing())return;
    if(!result){this.pause();this.failed.set(true);return}
    const {scope,rows,commands,high}=result;
    this.high=high;
    this.interval.set(scope);this.data.set(rows);this.commands.set(commands);
    this.time.set(Math.max(scope.start,Math.min(scope.end,time)));
    this.prefetch();
  }
  playing=signal(false);
  rate=signal(1);
  events=computed(()=>this.data().filter(s=>s.data.key==='state'&&s.time>=this.interval()!.start));
  previous=computed(()=>[...this.events()].reverse().find(e=>e.time<this.time())?.time);
  next=computed(()=>this.events().find(e=>e.time>this.time())?.time);
  fault=computed(()=>{
    const faults=this.events().filter(e=>['Failed','Interrupted','Cancelled'].includes(String(e.data.value['status'])));
    return faults.find(e=>e.time>this.time())??faults[0];
  });
  timer=0;
  constructor(){inject(DestroyRef).onDestroy(()=>this.clear())}
  seek(time:number|undefined){
    this.pause();
    const scope=this.interval();
    if(scope&&time!==undefined&&Number.isFinite(time))this.time.set(Math.max(scope.start,Math.min(time,scope.end)));
  }
  fromText(value:string){this.seek(Date.parse(value))}
  pause(){clearInterval(this.timer);this.playing.set(false)}
  play(){
    const scope=this.interval();
    if(!scope||this.playing())return;
    this.failed.set(false);
    if(!this.continuous()){
      if(this.time()===scope.end&&this.direction()>0)this.time.set(scope.start);
      if(this.time()===scope.start&&this.direction()<0)this.time.set(scope.end);
    }
    this.prefetch();
    this.playing.set(true);
    let last=performance.now();
    this.timer=window.setInterval(()=>{
      const now=performance.now();
      this.tick(Math.round((now-last)*this.rate()));
      last=now;
    },100);
  }
  tick(delta:number){
    const scope=this.interval()!;
    const next=this.time()+delta*this.direction();
    this.time.set(Math.max(scope.start,Math.min(scope.end,next)));
    if(next<=scope.start||next>=scope.end){
      if(this.pending)void this.cross(next);
      else this.pause();
    }
  }
  private auth=inject(Session);
  version=0;
  interval=signal<Interval|null>(null);
  data=signal<Sample[]>([]);
  time=signal(0);
  loading=signal(false);
  error=signal('');
  iso(ms:number){return new Date(ms).toISOString()}
  // Count baselines hold only the latest state. Fetch earlier visits once per run
  // on demand, pinned to the same archive snapshot, without extending the event list.
  readonly prior=linkedSignal({
    source:this.interval, computation:()=>new Map<string,Sample[]>()
  });
  private reads=linkedSignal({
    source:this.interval, computation:()=>new Map<string,Promise<Sample[]>>()
  });
  earlierVisits(run:string){
    const scope=this.interval();
    if(!scope||scope.start<=1)return Promise.resolve([]);
    const pending=this.reads();
    const existing=pending.get(run);
    if(existing)return existing;
    const range={...scope,run,start:0,end:scope.start-1};
    const request=this.read(range,()=>scope===this.interval(),this.high).then(({rows})=>{
      if(scope!==this.interval())throw Error();
      const visits=rows.filter(s=>s.data.key==='state');
      this.prior.update(all=>new Map(all).set(run,visits));
      return visits;
    }).catch(error=>{pending.delete(run);throw error});
    pending.set(run,request);
    return request;
  }
  async read(scope:Interval,active:()=>boolean,high?:number){
    const {board,machine,run,start,end}=scope;
    const query=new URLSearchParams({machine,run,start:String(start),end:String(end)});
    if(high!==undefined)query.set('high',String(high));
    const rows:Sample[]=[];
    let commands:CommandStatus[]=[],earliest=start;
    for(let page=0;;page++){
      const response=await this.auth.request('boards/'+board+'/archive?'+query+'&page='+page);
      if(!response.ok||!active()) throw Error();
      const result=await response.json();
      if(!active())throw Error();
      if(page===0){earliest=result.earliest;commands=result.commands??[]}
      rows.push(...result.baseline,...result.rows);
      if(result.rows.length<100)return {rows,commands,earliest,high:Number(result.high)};
      query.set('high',String(result.high));
    }
  }
  async load(scope:Interval){
    this.pause();
    const {start,end,machine,run}=scope;
    if(!(start>=0&&end>start&&end<=Date.now()&&(machine||run))){
      this.error.set('Select a machine or run and a valid past UTC interval.');return false;
    }
    this.reset();
    const version=this.version;
    this.loading.set(true);
    this.error.set('');
    try {
      const {rows,commands,earliest,high}=await this.read(scope,()=>version===this.version);
      if(version!==this.version)return false;
      this.earliest=earliest;this.high=high;this.interval.set(scope);this.time.set(end);this.data.set(rows);this.commands.set(commands);
      return true;
    }catch{if(version===this.version)this.error.set('Error loading history. Retry the same interval.');return false}
    finally{if(version===this.version)this.loading.set(false)}
  }
  cancelLoad(){
    if(this.loading()){this.reset();this.loading.set(false)}
  }
  clear(){
    this.pause();
    this.reset();this.interval.set(null);this.data.set([]);this.commands.set([]);this.error.set('');this.loading.set(false);
  }
}
