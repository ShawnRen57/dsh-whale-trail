import {useEffect,useState,useSyncExternalStore} from 'react';
import {readSea,encodeSea,festivalToday,type SeaSettings} from './seasons.ts';
const signal='whale-trail:seasons';
const seaKey=(profile:string)=>'whale-trail.seasons.v1.'+encodeURIComponent(profile);
const memory=new Map<string,string>();
function subscribe(fn:()=>void){
  window.addEventListener(signal,fn);window.addEventListener('storage',fn);
  return ()=>{window.removeEventListener(signal,fn);window.removeEventListener('storage',fn);};
}
function read(key:string){
  const fallback=memory.get(key);
  if(fallback!==undefined)return fallback;
  try{return window.localStorage.getItem(key)??'';}catch{return '';}
}
export function updateSea(profile:string,patch:Partial<SeaSettings>,initial=false){
  const key=seaKey(profile);
  if(initial&&read(key))return;
  const raw=encodeSea({...readSea(read(key)),...patch});
  if(raw===read(key))return;
  try{window.localStorage.setItem(key,raw);memory.delete(key);}catch{memory.set(key,raw);}
  window.dispatchEvent(new window.Event(signal));
}
export function getSea(profile:string){return readSea(read(seaKey(profile)));}
export function useSeaSettings(profile='personal'){
  const key=seaKey(profile);
  const settings=readSea(useSyncExternalStore(subscribe,()=>read(key),()=>''));
  const patch=(next:Partial<SeaSettings>)=>updateSea(profile,next);
  return [settings,patch] as const;
}
export function useSeason(zone?:string,active=true){
  const [day,change]=useState(()=>festivalToday(zone));
  useEffect(()=>{
    if(!active)return;
    let timer:number;
    function refresh(){
      window.clearTimeout(timer);
      if(document.hidden)return;
      change(festivalToday(zone));
      timer=window.setTimeout(refresh,60_025-(Date.now()%60_000));
    }
    refresh();
    document.addEventListener('visibilitychange',refresh);
    return ()=>{window.clearTimeout(timer);document.removeEventListener('visibilitychange',refresh);};
  },[active,zone]);
  return active?day:undefined;
}
