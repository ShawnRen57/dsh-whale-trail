import {useCallback,useSyncExternalStore} from 'react';
import {reefKinds,type ReefHistory,type ReefLook} from '../reef.ts';
import {friendKey,friendship,readFriends,type DialogueDays} from './fish-friends.ts';
import {journalDay} from './journal.ts';
import type {Snapshot} from './BadgeDialog.tsx';

interface Water {look?:ReefLook;friends?:ReadonlyMap<string,number>;visible:boolean}
interface Evidence {history:ReefHistory;allowed:Set<string>;days:DialogueDays;zone:string}
const event='whale-trail:growth';
const visibleKey=(profile:string)=>'whale-trail.growth.v1.'+encodeURIComponent(profile);
const temporary=new Map<string,boolean>();
const water=new Map<string,Water>(),evidence=new Map<string,Evidence>();
const empty:Water={visible:true};
function read(key:string){
  try{return window.localStorage.getItem(key)??'';}catch{return '';}
}
function project(profile:string){
  const past=water.get(profile)??empty,source=evidence.get(profile);
  const visible=temporary.get(profile)??(read(visibleKey(profile))!=='off');
  const friends=new Map<string,number>();
  let look:ReefLook|undefined;
  if(visible&&source){
    if(reefKinds.some(k=>source.history.look[k]))look=source.history.look;
    const today=journalDay(Date.now(),source.zone);
    for(const f of readFriends(read(friendKey(profile)),source.allowed)){
      friends.set(f.id,friendship(f,today,source.days).level);
    }
  }
  if(visible===past.visible&&JSON.stringify(look)===JSON.stringify(past.look)&&
    (past.friends?.size??0)===friends.size&&[...friends].every(([id,n])=>past.friends?.get(id)===n))return;
  water.set(profile,{visible,look,friends:friends.size?friends:undefined});
  window.dispatchEvent(new window.Event(event));
}
export function initReef(data:Snapshot){
  if(typeof window==='undefined'||!data.profileId)return;
  const profile=data.profileId;
  if(data.reef)evidence.set(profile,{history:data.reef,allowed:new Set(data.collection.unlockedDecor),
    days:data.dialogueDays??{},zone:data.timezone});
  else evidence.delete(profile);
  project(profile);
}
export function setReefVisible(profile:string,enabled:boolean){
  try{window.localStorage.setItem(visibleKey(profile),enabled?'on':'off');temporary.delete(profile);}
  catch{temporary.set(profile,enabled);}
  project(profile);
}
export const getReef=(profile?:string)=>profile?water.get(profile)??empty:empty;
export function useReef(profile?:string){
  return useSyncExternalStore(useCallback((refresh:()=>void)=>{
    if(!profile)return ()=>{};
    const update=()=>project(profile);
    const changed=(e:StorageEvent)=>{
      if(!e.key||e.key===visibleKey(profile)||e.key===friendKey(profile))update();
    };
    window.addEventListener(event,refresh);
    window.addEventListener('whale-trail:fish-friends',update);
    window.addEventListener('storage',changed);
    update();
    return ()=>{
      window.removeEventListener(event,refresh);
      window.removeEventListener('whale-trail:fish-friends',update);
      window.removeEventListener('storage',changed);
    };
  },[profile]),()=>getReef(profile),()=>empty);
}
