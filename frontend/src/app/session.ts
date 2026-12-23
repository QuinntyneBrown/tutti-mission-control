import { Injectable, signal } from '@angular/core';

@Injectable({providedIn:'root'})
export class Session {
  local=signal(false);
  state = signal<'loading'|'login'|'owner'|'denied'|'error'>('loading');
  message = signal('');
  busy = signal(false);

  async request(path:string, body?:unknown) {
    const response = await fetch('/api/'+path,body===undefined?{}:{
      method:'POST',headers:{'Content-Type':'application/json'},body:typeof body==='string'?body:JSON.stringify(body)
    });
    if(response.status===401 && path!=='login'){
      if(this.state()==='owner') this.message.set('Session expired');
      this.state.set('login');
    }
    if(response.status===403) this.state.set('denied');
    return response;
  }

  async check(){
    try {
      const response=await this.request('session');
      if(response.ok){this.local.set((await response.json()).localOwner);this.state.set('owner');}
      else if(response.status>=500) this.state.set('error');
    } catch { this.state.set('error'); }
  }

  async login(password:string){
    if(this.busy()) return;
    this.busy.set(true);
    try {
      const response=await this.request('login',{password});
      if(response.ok) this.state.set('owner');
      else this.message.set(response.status===401?'Invalid password':'Try again later');
    } catch { this.message.set('Connection failed. Try again.'); }
    finally { this.busy.set(false); }
  }

  async logout(){
    this.state.set('loading');
    try {
      const response=await this.request('logout',{});
      if(response.ok){this.message.set('');this.state.set('login');}
      else if(response.status>=500) this.state.set('error');
    } catch { this.state.set('error'); }
  }
}
