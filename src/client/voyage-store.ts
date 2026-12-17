import {useSyncExternalStore} from 'react';
import {themeDay,canTransform,rareTide} from '../rare-tide.ts';
import type {CollectionView} from '../collection.ts';
import type {ReturnVoyage} from '../return-voyage.ts';
import {localJournal,onJournalChange} from './encounters.ts';

interface Surface {rarities:ReadonlySet<string>;abyss:number}
interface Proof {voyage:ReturnVoyage;fish:Set<string>;complete:boolean}
const none:Surface={rarities:new Set(),abyss:0};
const ledger=new Map<string,Proof>(),surfaces=new Map<string,Surface>();
const signal='whale-trail:marine-forms';
const key=(profile:string)=>'whale-trail.marine.v1.'+encodeURIComponent(profile);
const memory=new Map<string,string>();
function project(profile:string){
 const proof=ledger.get(profile);
 if(!proof)return;
 let raw="";
 try{raw=memory.get(profile)??window.localStorage.getItem(key(profile))??"";}catch{raw=memory.get(profile)??"";}
 let items:unknown[]=[],day=0;
 if(raw)try{
  const parsed=JSON.parse(raw);
  if(Array.isArray(parsed.fish))items=parsed.fish;
  if(themeDay(parsed.day)&&parsed.day<=proof.voyage.days)day=parsed.day;
 }catch{/* unknown preferences are never authorisations */}
 const observations=new Map(Object.entries(localJournal(profile)));
 const active=rareTide.filter(r=>items.includes(r[0])&&canTransform(r,proof.voyage,proof.fish,observations,proof.complete));
 const last=surface(profile);
 const rarities=new Set(active.map(r=>r[0].split('-')[1]!));
 if(last.abyss===day&&last.rarities.size===rarities.size&&[...rarities].every(k=>last.rarities.has(k)))return;
 surfaces.set(profile,{abyss:day,rarities});
 window.dispatchEvent(new window.Event(signal));
}
export function initVoyage(data:{profileId?:string;voyage?:ReturnVoyage;collection:CollectionView}){
 const {profileId,voyage,collection}=data;
 if(!profileId||!voyage||!collection||typeof window==='undefined')return;
 ledger.set(profileId,{voyage,fish:new Set(collection.unlockedDecor),complete:collection.chapters.filter(c=>c.unlocked).length===20});
 project(profileId);
}
function surface(profile='personal'){return surfaces.get(profile)??none;}
export function getAbyss(profile?:string){return surface(profile).abyss;}
export function getRarities(profile?:string){return surface(profile).rarities;}
export function choice(profile:string,item:string|number){
 const {rarities,abyss}=surface(profile);
 const ids=new Set<string>(rareTide.map(r=>r[0]).filter(k=>rarities.has(k.split('-')[1]!)));
 if(typeof item==='string'){if(ids.has(item))ids.delete(item);else ids.add(item);}
 const day=typeof item==='number'?item===abyss?0:item:abyss;
 const text=JSON.stringify({fish:[...ids],day});
 try{window.localStorage.setItem(key(profile),text);memory.delete(profile);}catch{memory.set(profile,text);}
 project(profile);
}
export function useVoyageLook(profile='personal'){
 return useSyncExternalStore(notify=>{
   const storage=(e:StorageEvent)=>{if(e.key===key(profile)||e.key===null){memory.delete(profile);project(profile);}};
   window.addEventListener(signal,notify);window.addEventListener('storage',storage);
   const stop=onJournalChange(()=>project(profile));
   return ()=>{stop();window.removeEventListener(signal,notify);window.removeEventListener('storage',storage);};
 },()=>surface(profile),()=>none);
}
