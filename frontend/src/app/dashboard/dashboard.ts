import {Component,computed,input,model,output,signal} from '@angular/core';
import {Item} from '../workspace/item';
import {Machine} from '../workspace/machine';
import {Sample} from './sample';

@Component({
  selector:'app-dashboard',
  templateUrl:'./dashboard.html',
  styleUrl:'./dashboard.scss'
})
export class Dashboard {
  eventTime=output<string>();
  table=signal(false);
  faults=signal(false);
  isFault(s:Sample){return ['Failed','Interrupted','Cancelled'].includes(String(s.data.value['status']))}
  events=computed(()=>this.visible().filter(e=>e.data.key==='state'&&(!this.faults()||this.isFault(e))));
  locate(e:Sample){
    const item=this.items().find(i=>i.id===e.data.run);
    if(item){this.selected.set(item.id);this.inspect.emit(item);this.eventTime.emit(e.data.at)}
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
  reference=computed(()=>Date.parse(this.updated()));
  runs=computed(()=>this.items().filter(i=>i.status!=='Backlog'&&
    (!this.machine()||(i.claimant??i.machine)===this.machine())&&(!this.selected()||i.id===this.selected())));
  scoped=computed(()=>this.samples().filter(s=>s.time<=this.reference()&&
    (!this.machine()||s.data.source===this.machine())&&(!this.selected()||s.data.run===this.selected())));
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
      return {...s,wait,active:total('active'),waiting:total('waiting')};
    });
  });
  visible=computed(()=>this.points().filter(p=>p.time>=this.reference()-this.range()*60000));
  peak=computed(()=>Math.max(1,...this.visible().map(p=>Math.max(p.active,p.waiting))));
  filter(id:string){this.machine.set(id);this.selected.set('');this.target.set(null)}
  claims(id:string){return this.items().filter(i=>i.claimant===id&&['Claimed','Running'].includes(i.status)).length}
}
