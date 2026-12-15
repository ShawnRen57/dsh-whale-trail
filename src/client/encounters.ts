import {isWonder} from '../partner.ts';
import {useEffect,useMemo,useState,useSyncExternalStore} from 'react';
import {SYMBIOSIS} from '../symbiosis.ts';
import {journalDay,readJournal,validObservation,type Observations} from './journal.ts';

const signal='whale-trail:encounters';
const key=(profile='personal')=>'whale-trail.journal.v2.'+encodeURIComponent(profile);
const oldKey=(profile='personal')=>'whale-trail.encounters.v1.'+encodeURIComponent(profile);
const fallback=new Map<string,string>();
function read(storageKey:string){
  try {return fallback.get(storageKey)??window.localStorage.getItem(storageKey)??'';}
  catch {return fallback.get(storageKey)??'';}
}
export function hasWonder(profile:string){
  return [...readJournal(read(oldKey(profile)),read(key(profile))).keys()].some(isWonder);
}
function subscribe(fn:()=>void){
  window.addEventListener(signal,fn); window.addEventListener('storage',fn);
  return ()=>{window.removeEventListener(signal,fn);window.removeEventListener('storage',fn);};
}
export function useObservations(profile?:string):Observations {
  const old=useSyncExternalStore(subscribe,()=>read(oldKey(profile)),()=>'');
  const log=useSyncExternalStore(subscribe,()=>read(key(profile)),()=>'');
  return useMemo(()=>readJournal(old,log),[old,log]);
}
export function useEncounters(profile?:string) {
  const entries=useObservations(profile);
  return useMemo(()=>SYMBIOSIS.filter(e=>entries.has(e.id)).map(e=>e.id),[entries]);
}
/** Keep only a known public scene ID and first observed instant on this device. */
export function rememberObservation(id:string,profile?:string,at=Date.now()) {
  if(!validObservation(id))return;
  const storageKey=key(profile);
  const entries=readJournal(read(oldKey(profile)),read(storageKey));
  if(entries.has(id))return;
  if(!Number.isSafeInteger(at)||at<=0||at>Date.now()+60000)return;
  entries.set(id,at);
  const next=JSON.stringify(Object.fromEntries([...entries].filter(([,time])=>time!==null)));
  try {window.localStorage.setItem(storageKey,next);fallback.delete(storageKey);}
  catch {fallback.set(storageKey,next);}
  window.dispatchEvent(new window.Event(signal));
}
export function rememberEncounter(id:string,profile?:string){
  if(SYMBIOSIS.some(e=>e.id===id))rememberObservation(id,profile);
}

/** Keep a badge shelf open across midnight without using UTC for calendar dates. */
export function useJournalDay(zone:string) {
  const [day,refresh]=useState(()=>journalDay(Date.now(),zone));
  useEffect(()=>{
    let timer:number;
    const tick=()=>{
      window.clearTimeout(timer);
      const at=Date.now();
      refresh(journalDay(at,zone));
      if(document.hidden)return;
      timer=window.setTimeout(tick,60000-at%60000+20);
    };
    tick();
    document.addEventListener('visibilitychange',tick);
    return ()=>{window.clearTimeout(timer);document.removeEventListener('visibilitychange',tick);};
  },[zone]);
  return day;
}
