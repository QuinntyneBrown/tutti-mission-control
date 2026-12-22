import {Session} from "../session";
interface Board {id:string;name:string}
import { Component, inject,signal,viewChild,ElementRef,DestroyRef } from "@angular/core";

@Component({
  selector: "app-workspace",
  imports: [],
  templateUrl: "./workspace.html",
  styleUrl: "./workspace.scss",
})
export class Workspace {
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
      this.board.set(this.boards().find(b=>b.id===data.id)!);
    }catch{if(version===this.generation)this.error.set('Unable to refresh board')}
  }
  open(title:string){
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
}
