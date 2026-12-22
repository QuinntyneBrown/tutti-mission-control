import {computed,DestroyRef,inject,Injectable,signal} from '@angular/core';
import {Session} from '../session';
import {Interval} from './interval';
import {Sample} from './sample';

@Injectable()
export class Review {
  playing=signal(false);
  rate=signal(1);
  events=computed(()=>this.data().filter(s=>s.data.key==='state'&&s.time>=this.interval()!.start));
  previous=computed(()=>[...this.events()].reverse().find(e=>e.time<this.time())?.time);
  next=computed(()=>this.events().find(e=>e.time>this.time())?.time);
  fault=computed(()=>{
    const faults=this.events().filter(e=>['Failed','Interrupted','Cancelled'].includes(String(e.data.value['status'])));
    return (faults.find(e=>e.time>this.time())??faults[0])?.time;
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
    if(this.time()===scope.end)this.time.set(scope.start);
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
    this.time.set(Math.min(scope.end,this.time()+delta));
    if(this.time()===scope.end)this.pause();
  }
  private auth=inject(Session);
  version=0;
  interval=signal<Interval|null>(null);
  data=signal<Sample[]>([]);
  time=signal(0);
  loading=signal(false);
  error=signal('');
  iso(ms:number){return new Date(ms).toISOString()}
  async read(scope:Interval,version:number){
    const {board,machine,run,start,end}=scope;
    const query=new URLSearchParams({machine,run,start:String(start),end:String(end)});
    const rows:Sample[]=[];
    for(let page=0;;page++){
      const response=await this.auth.request('boards/'+board+'/archive?'+query+'&page='+page);
      if(!response.ok||version!==this.version) throw Error();
      const result=await response.json();
      rows.push(...result.baseline,...result.rows);
      if(result.rows.length<100)return rows;
      query.set('high',String(result.high));
    }
  }
  async load(scope:Interval){
    this.pause();
    const {start,end,machine,run}=scope;
    if(!(start>=0&&end>start&&end<=Date.now()&&(machine||run))){
      this.error.set('Select a machine or run and a valid past UTC interval.');return false;
    }
    const version=++this.version;
    this.loading.set(true);
    this.error.set('');
    try {
      const rows=await this.read(scope,version);
      if(version!==this.version)return false;
      this.interval.set(scope);this.time.set(end);this.data.set(rows);
      return true;
    }catch{if(version===this.version)this.error.set('Error loading history. Retry the same interval.');return false}
    finally{if(version===this.version)this.loading.set(false)}
  }
  clear(){
    this.pause();
    this.version++;this.interval.set(null);this.data.set([]);this.error.set('');
  }
}
