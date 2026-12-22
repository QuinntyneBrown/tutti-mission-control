import {inject,Injectable,signal} from '@angular/core';
import {Session} from '../session';
import {Interval} from './interval';
import {Sample} from './sample';

@Injectable()
export class Review {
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
    this.version++;this.interval.set(null);this.data.set([]);this.error.set('');
  }
}
