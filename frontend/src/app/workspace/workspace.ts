import {DialogFocus} from '../dialog-focus';
import {localAcceptance} from './local-acceptance';
import {WaitEvidence} from '../wait-evidence/wait-evidence';
import {FactoryOverview} from '../factory-overview/factory-overview';
import {FactoryPeers} from '../factory-peers/factory-peers';
import {NgTemplateOutlet} from '@angular/common';
import {Review} from '../dashboard/review';
import {Dashboard} from '../dashboard/dashboard';
import {Sample} from '../dashboard/sample';
import {Machine} from './machine';
import {Entry} from './entry';
import {Session} from "../session";
import {serializeSubmitWorkflow,serializeSubmitJob,deserializeJobReceipt,JobReceiptMessage} from 'tutti-missioncontrol-messages';
import {Item} from './item';
import {Board} from './board';
import { Component, computed, inject,signal,viewChild,ElementRef,DestroyRef } from "@angular/core";

@Component({
  selector: "app-workspace",
  imports: [WaitEvidence,FactoryOverview,FactoryPeers,Dashboard,NgTemplateOutlet,DialogFocus],
  providers:[Review],
  templateUrl: "./workspace.html",
  styleUrl: "./workspace.scss",
})
export class Workspace {
  dashboard=viewChild(Dashboard);
  review=inject(Review);
  intervalMachine=signal('');
  intervalRun=signal('');
  start=signal('');
  end=signal('');
  intervalDialog(item?:Item){
    const scope=this.review.interval();
    this.intervalMachine.set(item?'':scope?.machine??'');
    this.intervalRun.set(item?.id??scope?.run??this.selected());
    this.start.set(item?item.created:this.review.iso(scope?.start??Date.now()-900000));
    this.end.set(item?this.history().at(-1)!.at:this.review.iso(scope?.end??Date.now()));
    this.review.error.set('');
    if(item){this.modal.set('Review interval');void this.loadInterval();}
    else this.open('Review interval');
  }
  async loadInterval(){
    if(await this.review.load({board:this.board()!.id,start:Date.parse(this.start()),end:Date.parse(this.end()),
        machine:this.intervalMachine(),run:this.intervalRun()})){
      this.generation++;this.view.set('Live');this.close();
    }else{
      requestAnimationFrame(()=>this.dialogFocus()?.reveal());
    }
  }
  disconnected=signal(false);
  blocked(){return !!this.review.interval()||this.disconnected()||!this.updated();}
  event=signal<Sample|null>(null);
  private inspection=0;
  private runArchive=signal<Sample[]>([]);
  through=computed(()=>this.review.interval()?this.review.time():Math.max(this.now(),Date.parse(this.updated())||0));
  runSamples=computed(()=>{
    const item=this.detail(), scope=this.review.interval(), end=this.through();
    if(!item)return [];
    const rows=scope?this.review.data():this.samples();
    const matching=rows.filter(r=>r.data.run===item.id&&r.time<=end);
    if(scope && matching.some(row=>row.time<scope.start)){
      const prior=this.review.prior().get(item.id);
      return prior?[...prior,...matching.filter(row=>row.time>=scope.start)]:[];
    }
    if(!this.runArchive().length)return matching;
    return [...new Map([...this.runArchive(),...matching].map(r=>[r.sequence,r])).values()]
      .sort((a,b)=>a.time-b.time||a.sequence-b.sequence);
  });
  samples=signal<Sample[]>([]);
  updated=signal('');
  now=signal(Date.now());
  share=signal(false);
  history=signal<Entry[]>([]);
  readingHistory=signal(false);
  executionKnown=computed(()=>this.history().some(entry=>entry.report?.execution));
  key=signal('');
  values=signal<Record<string,string>>({});
  stale=signal(false);
  catalog(){
    const all=this.machines().filter(m=>!this.pin()||m.id===this.pin()).flatMap(m=>m.workflows);
    return [...new Map(all.map(w=>[w.key,w])).values()];
  }
  workflow(){return this.catalog().find(w=>w.key===this.key());}
  choose(key:string){this.key.set(key);this.values.set({});}
  valid(){return this.workflow()?.inputs.every(i=>!i.required||this.values()[i.name]?.trim());}
  field(name:string,value:string){this.values.update(values=>({...values,[name]:value}))}
  async reloadCatalog(){await this.refresh();this.choose('');this.stale.set(false);this.error.set('');}
  pin=signal('');
  pinned(){return this.machines().find(m=>m.id===this.pin())}
  private reports=signal<Machine[]>([]);
  machines=computed(()=>{
    const cutoff=Math.floor(this.now()/1000)-60;
    const disconnected=this.disconnected();
    return this.reports().map(machine=>{
      const current=machine.online && !!machine.contact && Math.floor(Date.parse(machine.contact)/1000)>=cutoff;
      return current&&!disconnected?machine:{...machine,online:false,reachable:null,peers:null,factory:null};
    });
  });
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
  readonly localAcceptance=localAcceptance;
  boards=signal<Board[]>([]);
  board=signal<Board|null>(null);
  lanes=['Backlog','Ready','In progress','Finished'];
  factoryId=signal('');
  factoryName=signal('');
  chooseFactory(id:string){
    const machine=this.machines().find(m=>m.id===id&&m.factory);
    if(!machine)return;
    this.factoryId.set(id);this.factoryName.set(machine.name);
    void this.refresh();
  }
  view=signal('Live');
  modal=signal('');
  error=signal('');
  dialog=viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  dialogFocus=viewChild(DialogFocus);
  private generation=0;

  constructor(){
    void this.init();
    const timer=setInterval(()=>{if(this.board()&&!this.review.interval()) void this.refresh()},5000);
    const clock=setInterval(()=>this.now.set(Date.now()),1000);
    inject(DestroyRef).onDestroy(()=>{clearInterval(timer); clearInterval(clock)});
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
    this.review.clear();
    this.view.set('Live');
    this.board.set(board);
    this.samples.set([]);this.updated.set('');
    this.reports.set([]);this.factoryId.set('');this.factoryName.set('');
    this.target.set(null);this.code.set('');this.detail.set(null);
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
      if(version!==this.generation||data.id!==this.board()?.id)return false;
      const path='boards/'+data.id+'/observations';
      let previous=this.samples();
      const high=Math.max(0,...previous.map(s=>s.sequence));
      const visible=this.view()!=='Board' && (this.dashboard()?.subscribed()??true);
      let feed=visible?await this.auth.request(path+(high?'?after='+data.id+'.'+high:'')):Response.json([]);
      if(feed.status===410){previous=[];feed=await this.auth.request(path)}
      if(!feed.ok)throw Error();
      const samples:Sample[]=await feed.json();
      if(version!==this.generation)return false;
      const merged=[...new Map([...previous,...samples].map(s=>[s.sequence,s])).values()]
        .sort((a,b)=>a.sequence-b.sequence).slice(-2000);
      this.disconnected.set(false);
      this.samples.set(merged.sort((a,b)=>a.time-b.time||a.sequence-b.sequence));

      if(version!==this.generation)return false;
      this.items.set(data.items);
      this.now.set(Date.now());
      this.reports.set(data.machines);
      // Choose once per board. A refresh cannot silently replace a missing source.
      const reporter=this.factoryId()?this.machines().find(m=>m.id===this.factoryId()):this.machines().find(m=>m.factory);
      if(reporter){
        this.factoryId.set(reporter.id);this.factoryName.set(reporter.name);
        if(!this.updated())this.view.set('Factory');
      }
      this.updated.set(new Date().toISOString());
      this.board.set(this.boards().find(b=>b.id===data.id)!);
      return true;
    }catch{if(version===this.generation)this.disconnected.set(true);return false}
  }
  boardNameDraft=signal('');
  readonly renameId = signal('');
  readonly renameDraft = signal('');
  readonly renameError = signal('');
  readonly renamePending = signal(false);

  beginBoardRename(board: Board) {
    this.renameId.set(board.id);
    this.renameDraft.set(board.name);
    this.renameError.set('');
    requestAnimationFrame(() => {
      const input = document.getElementById('rename-board-name') as HTMLInputElement | null;
      input?.focus();
      input?.select();
    });
  }

  cancelBoardRename() {
    if (this.renamePending()) return;
    const id = this.renameId();
    this.renameId.set('');
    requestAnimationFrame(() => document.getElementById('rename-board-' + id)?.focus());
  }

  async saveBoardName(board: Board) {
    const raw = this.renameDraft();
    const name = raw.trim();
    if (this.renamePending() || !name || raw.length > 100) return;
    if (name === board.name) {
      this.cancelBoardRename();
      return;
    }

    this.renamePending.set(true);
    this.renameError.set('');
    try {
      const response = await this.auth.request('boards/' + board.id + '/rename', { name });
      if (response.status === 409) {
        if (this.renameId() === board.id) this.renameError.set('This board name is already in use.');
        return;
      }
      if (!response.ok) throw new Error();
      const updated: Board = await response.json();
      this.boards.update(list => list.map(entry => entry.id === updated.id ? updated : entry));
      if (this.board()?.id === updated.id) this.board.set(updated);
      this.renamePending.set(false);
      if (this.renameId() === updated.id) this.cancelBoardRename();
    } catch {
      if (this.renameId() === board.id) this.renameError.set('Could not rename the board. Try again.');
    } finally {
      this.renamePending.set(false);
    }
  }

  jobPrompt=signal('');
  open(title:string){
    this.boardNameDraft.set('');this.jobPrompt.set('');
    this.share.set(false);
    this.choose('');this.stale.set(false);
    this.pin.set(title==='Issue details'?this.detail()?.machine??'':'');
    this.title.set('');this.description.set('');
    this.submissionId=crypto.randomUUID();
    this.retry.set(false);this.conflict.set(false);this.receipt.set(null);
    this.error.set(''); this.modal.set(title);
    this.dialog().nativeElement.showModal();
    requestAnimationFrame(()=>this.dialogFocus()?.focusInitial());
  }
  close(){
    this.renameId.set('');
    this.renameError.set('');
    this.inspection++;this.runArchive.set([]);this.readingHistory.set(false);
    if(this.modal()==='Review interval')this.review.cancelLoad();
    this.dialog().nativeElement.close();this.modal.set('');this.error.set('');
  }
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
    if(this.blocked())return;
    const workflow=this.modal()==='Run workflow';
    if(this.busy()||(workflow?!this.valid():!prompt.trim()))return;
    this.busy.set(true);
    this.error.set('');
    try{
      const payload=workflow?serializeSubmitWorkflow({submissionId:this.submissionId,key:this.key(),
        machine:this.pin(),inputs:this.values()}):serializeSubmitJob({submissionId:this.submissionId,prompt});
      const path=workflow?'/workflows':'/jobs'+(this.pin()?'?machine='+encodeURIComponent(this.pin()):'');
      const response=await this.auth.request('boards/'+this.board()!.id+path+(this.share()?(path.includes('?')?'&':'?')+'share=1':''),payload);
      if(response.status===412){this.stale.set(true);this.error.set('Version changed');return;}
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
    if(this.blocked())return;
    if(this.busy())return;
    this.busy.set(true);
    try{
      const path=release?'release/'+this.detail()!.id:'drafts';
      const data=release?{machine:this.pin(),share:this.share()}:{machine:this.pin()||null,title:this.title(),description:this.description()};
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
  async inspect(item:Item){
    const version=++this.inspection, board=this.board()!.id;
    const scope=this.review.interval(), through=scope?this.review.time():null;
    const valid=()=>version===this.inspection&&board===this.board()?.id&&this.review.interval()===scope&&
      (through===null||this.review.time()===through);
    this.event.set(null);this.runArchive.set([]);this.readingHistory.set(true);
    this.history.set([]);
    this.detail.set(item);
    this.open(item.status==='Backlog'&&!scope?'Issue details':'Run details');
    try{
      const response=await this.auth.request('boards/'+board+'/history/'+item.id+(through===null?'':'?through='+through));
      if(!response.ok)throw Error();
      const entries:Entry[]=await response.json();
      if(!valid())return;
      this.history.set(through===null?entries:entries.filter(e=>Date.parse(e.at)<=through));
      // A single baseline per series is enough to count but can miss prior phase changes.
      // Only inspect this run, paging to the same cutoff, if the current feed is incomplete.
      if(scope){
        if(this.review.data().some(row=>row.data.run===item.id&&row.time<scope.start)){
          await this.review.earlierVisits(item.id);
        }
      }else if(item.status!=='Backlog'&&(this.view()==='Board'||this.samples().length>=2000||!this.dashboard()?.subscribed())){
        const range={board,machine:'',run:item.id,start:0,end:this.through()};
        const result=await this.review.read(range,valid);
        if(valid())this.runArchive.set(result.rows);
      }
    }catch{if(valid())this.error.set('Unable to read history')}
    finally{if(valid())this.readingHistory.set(false)}
  }
  async returnLive(){
    this.review.pause();
    const scope=this.review.interval();
    if(await this.refresh()&&this.review.interval()===scope)this.review.clear();
  }
}
