import {useSyncExternalStore} from 'react';
import {settledFish,type Preferences} from '../collection.ts';
import type {Snapshot} from './BadgeDialog.tsx';

const key=(profile='personal')=>'whale-trail.lagoon.v1.'+encodeURIComponent(profile);
const dismissed=new Set<string>();
const changed='whale-trail:lagoon';
function subscribe(fn:()=>void){
  window.addEventListener(changed,fn);window.addEventListener('storage',fn);
  return ()=>{window.removeEventListener(changed,fn);window.removeEventListener('storage',fn);};
}
export function useIntroduction(profile?:string) {
  return useSyncExternalStore(subscribe,()=>{
    if(dismissed.has(key(profile)))return false;
    try{return window.localStorage.getItem(key(profile))!=='1';}catch{return true;}
  },()=>false);
}
export function dismissIntroduction(profile?:string) {
  dismissed.add(key(profile));
  try{window.localStorage.setItem(key(profile),'1');}catch{/* session only */}
  window.dispatchEvent(new window.Event(changed));
}
export const starterPair=['c1-whale','c1-clownfish'];
export function readyToStart(data:Snapshot):boolean {
  const a=data.preferences?.aquarium;
  return !!a&&!a.visibilityChosen&&!a.selected.length&&!settledFish(a).length
    &&starterPair.every(id=>data.collection?.unlockedDecor.includes(id));
}
export function firstTank(a:Preferences['aquarium']):Preferences {
  return {aquarium:{...a,enabled:true,selected:[...starterPair],settled:[...starterPair]}};
}
