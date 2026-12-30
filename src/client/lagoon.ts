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
const starterPair=['c1-whale','c1-clownfish'];

/** Preview is allowed before the first round. Existing layouts never get a new default. */
export function canPreviewLagoon(data:Snapshot):boolean {
  const a=data.preferences?.aquarium;
  return !!(data.collection&&a&&!a.enabled&&!a.visibilityChosen&&!a.selected.length&&!settledFish(a).length
    &&!a.presets?.length&&!a.layout?.length&&!data.economy?.equipped?.length);
}
export function readyToStart(data:Snapshot):boolean {
  return canPreviewLagoon(data)&&starterPair.every(id=>data.collection.unlockedDecor.includes(id));
}

// Compose from the user's actual route. Leave room for a single large swimmer,
// an encounter, the open water and reef fish near the glass.
const leads=[
  'c9-beluga','c8-bluewhale','c7-spermwhale','c6-orca','c5-humpback',
  'c13-eagleray','c4-dolphin','c3-turtle','c2-ray','c16-mandarinfish'
];
const reefs=[
  'c1-yellowtang','c1-citrongoby','c1-peacockwrasse','c16-royalgramma','c16-banggai',
  'c2-tang','c17-flamehawk','c11-butterflyfish','c11-damselfish','c18-anthias',
  'c19-flameangel','c12-pufferfish','c20-boxfish','c13-midasblenny','c5-queenparrot','c9-galaxybetta'
];

export function firstTank(data:Snapshot):Preferences|undefined {
  if(!readyToStart(data))return;
  const unlocked=new Set(data.collection.unlockedDecor);
  const selected=[...starterPair];
  function add(id:string|undefined){
    if(id&&unlocked.has(id)&&!selected.includes(id))selected.push(id);
  }
  add(leads.find(id=>unlocked.has(id)));
  // Include complete, naturally occurring pairs rather than lending shop items.
  if(unlocked.has('c10-goby')&&unlocked.has('c10-shrimp')){
    add('c10-goby');add('c10-shrimp');
  }
  add('c3-sardines');
  add('c4-jellyfish');
  add('c13-gardeneel');
  if(unlocked.has('c6-lanternfish')){add('c6-lanternfish');add('c4-flashlightfish');}
  const accents=reefs.filter(id=>unlocked.has(id)&&!selected.includes(id));
  const seed=data.metrics.dialogues+data.metrics.days;
  // The first reef colours vary across logs, but opening the same preview twice is stable.
  for(let i=0;i<Math.min(4,accents.length);i++)add(accents[(seed+i)%accents.length]);
  return {aquarium:{...data.preferences.aquarium,enabled:true,selected,settled:[...selected]}};
}
