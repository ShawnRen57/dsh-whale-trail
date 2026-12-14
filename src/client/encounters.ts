import {useMemo,useSyncExternalStore} from 'react';
import {SYMBIOSIS} from '../symbiosis.ts';

const signal='whale-trail:encounters';
const key=(profile='personal')=>'whale-trail.encounters.v1.'+encodeURIComponent(profile);
const valid=new Set(SYMBIOSIS.map(e=>e.id));
const fallback=new Map<string,string>();
function read(profile?:string){
  try {return fallback.get(key(profile))??window.localStorage.getItem(key(profile))??'';}
  catch {return fallback.get(key(profile))??'';}
}
function parse(raw:string):string[]{
  return [...new Set(raw.split(',').filter(id=>valid.has(id)))];
}
function subscribe(fn:()=>void){
  window.addEventListener(signal,fn); window.addEventListener('storage',fn);
  return ()=>{window.removeEventListener(signal,fn);window.removeEventListener('storage',fn);};
}
export function useEncounters(profile?:string) {
  const raw=useSyncExternalStore(subscribe,()=>read(profile),()=>'');
  return useMemo(()=>parse(raw),[raw]);
}
/** Observations belong to this device, not the wallet. Replays and try-ons never call this. */
export function rememberEncounter(id:string,profile?:string){
  if(!valid.has(id))return;
  const ids=parse(read(profile));
  if(ids.includes(id))return;
  const next=[...ids,id].join(',');
  try {window.localStorage.setItem(key(profile),next);fallback.delete(key(profile));}
  catch {fallback.set(key(profile),next);}
  window.dispatchEvent(new window.Event(signal));
}
