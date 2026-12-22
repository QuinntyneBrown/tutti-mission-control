import {Machine} from './machine';
import {Session} from "../session";
import {serializeSubmitJob,deserializeJobReceipt,JobReceiptMessage} from 'tutti-missioncontrol-messages';
import {Item} from './item';
import {Board} from './board';
import { Component, inject,signal,viewChild,ElementRef,DestroyRef } from "@angular/core";

@Component({
  selector: "app-workspace",
  imports: [],
  templateUrl: "./workspace.html",
  styleUrl: "./workspace.scss",
})
export class Workspace {
  pin=signal('');
  pinned(){return this.machines().find(m=>m.id===this.pin())}
  machines=signal<Machine[]>([]);
  target=signal<Machine|null>(null);
  code=signal('');
  detail=signal<Item|null>(null);
  title=signal('');
  description=signal('');
  items=signal<Item[]>([]);
  busy=signal(false);
  receipt=signal<JobReceiptMessage|null>(null);
  retry=signal(false);
  conflict=signal(false);
  submissionId='';
  selected=signal('');
  lane(name:string){
    return this.items().filter(i=>i.status===name || (name==='In progress'?['Claimed','Running']:name==='Finished'?['Succeeded','Failed']:[]).includes(i.status));
  }
  auth=inject(Session);
  boards=signal<Board[]>([]);
  board=signal<Board|null>(null);
  lanes=['Backlog','Ready','In progress','Finished'];
  view=signal('Live');
  modal=signal('');
  error=signal('');
  dialog=viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private generation=0;

  constructor(){
    void this.init();
    const timer=setInterval(()=>{if(this.view()==='Board') void this.refresh()},5000);
    inject(DestroyRef).onDestroy(()=>clearInterval(timer));
  }
  async init(){
    try {
      const response=await this.auth.request('boards');
      if(!response.ok) throw Error();
      const boards:Board[]=await response.json();
      this.boards.set(boards);
      this.select(boards.find(b=>b.id===localStorage.getItem('board'))??boards[0]);
    }catch{this.error.set('Unable to load boards')}
  }
  select(board:Board){
    this.close();
    this.view.set('Live');
    this.board.set(board);
    this.machines.set([]);this.target.set(null);this.code.set('');this.detail.set(null);
    this.items.set([]);this.selected.set('');
    localStorage.setItem('board',board.id);
    void this.refresh();
  }
  async refresh(){
    const version=++this.generation;
    try{
      const response=await this.auth.request('boards/'+this.board()!.id);
      if(!response.ok) throw Error();
      const data=await response.json();
      if(version!==this.generation)return;
      this.items.set(data.items);
      this.machines.set(data.machines);
      this.board.set(this.boards().find(b=>b.id===data.id)!);
    }catch{if(version===this.generation)this.error.set('Unable to refresh board')}
  }
  open(title:string){
    this.pin.set(title==='Issue details'?this.detail()?.machine??'':'');
    this.title.set('');this.description.set('');
    this.submissionId=crypto.randomUUID();
    this.retry.set(false);this.conflict.set(false);this.receipt.set(null);
    this.error.set(''); this.modal.set(title);
    this.dialog().nativeElement.showModal();
  }
  close(){this.dialog().nativeElement.close();this.modal.set('');this.error.set('')}
  async create(name:string){
    try{
      const response=await this.auth.request('boards',{name});
      if(!response.ok)throw Error();
      const board=await response.json();
      this.boards.update(list=>[...list,board]);
      this.select(board);
    }catch{this.error.set('Choose a unique board name')}
  }
  async run(prompt:string){
    if(this.busy()||!prompt.trim())return;
    this.busy.set(true);
    this.error.set('');
    try{
      const payload=serializeSubmitJob({submissionId:this.submissionId,prompt});
      const response=await this.auth.request('boards/'+this.board()!.id+'/jobs'+(this.pin()?'?machine='+encodeURIComponent(this.pin()):''),payload);
      if(response.status===409){this.conflict.set(true);this.error.set('This request was already saved with different content.');return;}
      if(!response.ok)throw Error();
      this.receipt.set(deserializeJobReceipt(await response.text()));
      this.modal.set('Submission receipt');
      await this.refresh();
    }catch{this.retry.set(true);this.error.set('Could not confirm submission.')}
    finally{this.busy.set(false);}
  }
  follow(id:string){
    this.selected.set(id);this.view.set(id?'Live':'Board');this.close();void this.refresh();
  }
  async saveDraft(release=false){
    if(this.busy())return;
    this.busy.set(true);
    try{
      const path=release?'release/'+this.detail()!.id:'drafts';
      const data=release?{machine:this.pin()}:{machine:this.pin()||null,title:this.title(),description:this.description()};
      const response=await this.auth.request('boards/'+this.board()!.id+'/'+path,data);
      if(!response.ok)throw Error();
      if(release){
        this.receipt.set(deserializeJobReceipt(await response.text()));
        this.modal.set('Submission receipt');
      }else this.close();
      await this.refresh();
    }catch{this.error.set('Could not save. Check the issue and try again.')}
    finally{this.busy.set(false)}
  }
  async manage(action:string){
    if(this.busy())return;
    this.busy.set(true);
    try{
      if(action){
        const response=await this.auth.request('boards/'+this.board()!.id+'/'+action,{});
        if(!response.ok)throw Error();
        if(action==='pair'){
          this.code.set((await response.json()).code);
          this.modal.set('Pair machine');
          return;
        }
      }
      this.code.set('');
      await this.refresh();
      this.modal.set('Machines');
    }catch{this.error.set('Cannot update machines. Try again.')}
    finally{this.busy.set(false)}
  }
}
