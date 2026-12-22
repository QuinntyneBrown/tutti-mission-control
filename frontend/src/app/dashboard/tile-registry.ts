import {inject,Injectable,reflectComponentType} from '@angular/core';
import {PLUGIN_TILES,TileDefinition} from './tile-definition';

@Injectable({providedIn:'root'})
export class TileRegistry {
  entries=new Map<string,TileDefinition>();
  constructor(){
    for(const entry of inject(PLUGIN_TILES,{optional:true})??[]){
      try{
        if(!/^[a-z][a-z0-9-]*$/.test(entry.key)||!entry.label.trim()||
           ['counts','machines','runs','events'].includes(entry.key)||this.entries.has(entry.key)
           ||!reflectComponentType(entry.component)?.inputs.some(i=>i.templateName==='context')
           ||!entry.validate(entry.defaults)) throw Error();
        this.entries.set(entry.key,entry);
      }catch{console.warn('Invalid or duplicate tile type',entry?.key)}
    }
  }
}
