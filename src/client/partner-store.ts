import {initReef} from './reef-store.ts';
import {initVoyage} from './voyage-store.ts';
import {useMeeting,warnMeeting,meetingActive} from './meeting.ts';
import {coats,collars,toys,type Motion} from '../daily.ts';
import {partnerProduct} from '../partner-catalog.ts';
import {hasWonder} from './encounters.ts';
import {useEffect,useMemo,useState,useSyncExternalStore} from 'react';
import {initialPartner,outfits,canWear,wardrobe,preferencesOf,type PartnerPreferences,type PartnerStatus,type PartnerAction,type PartnerCall,type PartnerOptions} from '../partner.ts';
import {offworkTimes} from '../partner-reminders.ts';
import {rememberObservation} from './encounters.ts';
import {useWorkSchedule} from './work-settings.tsx';
import {updateSea,useSeaSettings} from './sea-settings.ts';
import type {Snapshot} from './BadgeDialog.tsx';

interface State {prefs:PartnerPreferences;status?:PartnerStatus}
const states=new Map<string,State>();
const updates=new Set<()=>void>();
const key=(profile:string)=>'whale-trail.partner.v1.'+encodeURIComponent(profile);
function subscribe(fn:()=>void){updates.add(fn);return ()=>{updates.delete(fn);};}
export function readPartner(raw:string):PartnerPreferences{
  const c={...initialPartner};
  try{
    const p=JSON.parse(raw);
    for(const k of ['port','locked','topmost','passthrough','agent','offwork','quiet'] as const)if(typeof p[k]==='boolean')c[k]=p[k];
    for(const k of ['quietStart','quietEnd'] as const)if(typeof p[k]==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(p[k]))c[k]=p[k];
    if([1,2,3].includes(p.size))c.size=p.size;
    if(coats.includes(p.coat))c.coat=p.coat;
    if(collars.includes(p.collar))c.collar=p.collar;
    if(toys.includes(p.toy))c.toy=p.toy;
    if(outfits.includes(p.outfit))c.outfit=p.outfit;
  }catch{/* Defaults on an empty or unavailable store. */}
  return c;
}
function get(profile:string){
  let state=states.get(profile);
  if(!state){
    let raw='';
    try{raw=window.localStorage.getItem(key(profile))??'';}catch{}
    state={prefs:readPartner(raw)};
    states.set(profile,state);
  }
  return state;
}
function set(profile:string,next:State){
  const previous=get(profile);
  if(JSON.stringify(previous)===JSON.stringify(next))return;
  if(JSON.stringify(previous.prefs)!==JSON.stringify(next.prefs)){
    try{window.localStorage.setItem(key(profile),JSON.stringify(preferencesOf(next.prefs)));}catch{}
  }
  states.set(profile,next);for(const fn of updates)fn();
}
/** Read the same outfit as the aquarium, including local-only changes since the last snapshot. */
export function currentOutfit(profile:string,fallback?:PartnerPreferences['outfit']){
  return states.get(profile)?.prefs.outfit??fallback??get(profile).prefs.outfit;
}
export function usePartner(profile='personal'){
  const current=useSyncExternalStore(subscribe,()=>get(profile),()=>get(profile));
  const state=current.status?.state;
  return {...current,active:state==='desktop'||state==='hidden',starting:state==='starting'};
}

function accept(profile:string,status:PartnerStatus){
  if(profile!==status.profile)return;
  const old=get(profile);
  for(const [kind,time] of Object.entries(status.visits??{})){
    if(old.status?.visits?.[kind as keyof PartnerStatus['visits']]!==time)rememberObservation('life:'+kind,profile,time);
  }
  if(status.returned&&(old.status?.state==='desktop'||old.status?.state==='hidden'||old.status?.state==='starting')){
    updateSea(profile,{pure:status.returned==='water'});
  }
  set(profile,{prefs:status.settings??old.prefs,status});
}
export function initPartner(data:Snapshot){
  initReef(data);
  initVoyage(data);
  const profile=data.profileId;
  if(!profile||typeof window==='undefined')return;
  if(data.newReef)updateSea(profile,{pure:true},true);
  if(data.partner)accept(profile,data.partner);
  const old=get(profile);
  const owned=data.economy?.owned??[];
  const prefs={...old.prefs};
  if(!canWear(prefs.outfit,closetFrom(data),hasWonder(profile)))prefs.outfit='auto';
  for(const k of ['collar','toy'] as const){
    const item=prefs[k];
    if(item!=='none'&&!owned.includes(partnerProduct(item)))prefs[k]='none';
  }
  set(profile,{...old,prefs});
}
export function closetFrom(d:Snapshot){
  return wardrobe(d.earned,d.economy?.owned,{days:d.metrics.days,dates:d.activeDates,chapters:d.collection.chapters.filter(c=>c.unlocked).length});
}

// Focus/visibility can wake both the companion and the return brief on the
// same tick. Share this read only while pending, never cache a task list.
const reads=new WeakMap<PartnerCall,Map<string,Promise<PartnerStatus>>>();
export function readPartnerStatus(call:PartnerCall,profile:string){
  let profiles=reads.get(call);
  if(!profiles)reads.set(call,profiles=new Map());
  const existing=profiles.get(profile);
  if(existing)return existing;
  const request=call('status',profile).finally(()=>profiles.delete(profile));
  profiles.set(profile,request);
  return request;
}
const queues=new Map<string,Promise<unknown>>();
function submit(profile:string,fn:()=>Promise<void>){
  const task=(queues.get(profile)??Promise.resolve()).then(fn,fn);
  queues.set(profile,task);
  const done=()=>{if(queues.get(profile)===task)queues.delete(profile);};
  task.then(done,done);
  return task;
}
export function usePartnerControls(profile:string,english:boolean,call?:PartnerCall){
  const current=usePartner(profile);
  const [sea]=useSeaSettings(profile);
  const work=useWorkSchedule(profile);
  const [localDate,setDate]=useState(()=>new Date().toDateString());
  const times=useMemo(()=>offworkTimes(work),[work,localDate]);
  const make=(prefs:PartnerPreferences):PartnerOptions=>({
    ...prefs,english,rare:hasWonder(profile),reduced:matchReduced(),offworkAt:prefs.offwork?times:[],
    sky:sea.weather,lighting:environment.get(profile)?.lighting??'auto',seasonal:sea.seasonal
  });
  function run(action:PartnerAction,changes?:Partial<PartnerPreferences>,minutes?:number,motion?:Motion){
    return submit(profile,async()=>{
      const old=get(profile),prefs={...old.prefs,...changes};
      if(!call||action==='configure'&&!['desktop','hidden','starting'].includes(old.status?.state??'')&&!prefs.port&&!old.prefs.port){
        set(profile,{...old,prefs});return;
      }
      const launching=action==='invite'||action==='prepare';
      if(launching)set(profile,{...old,status:{available:action==='invite',...(action==='prepare'&&{setup:'building' as const}),state:'starting',sequence:0,profile,visits:{}}});
      try{
        const next=action==='status'?await readPartnerStatus(call,profile):await call(action,profile,action==='configure'||launching||action==='motion'?{...make(prefs),...(motion&&{motion})}:undefined,minutes);
        if(action==='configure'&&!next.settings&&next.profile===profile)set(profile,{...get(profile),prefs});
        accept(profile,next);
      }catch(error){
        if(launching)set(profile,{...old,status:{...old.status,profile,available:!!old.status?.available,state:'failed',reason:'launch',visits:{},sequence:0}});
        throw error;
      }
    });
  }
  return {...current,run,work,refreshDay:()=>setDate(new Date().toDateString()),env:JSON.stringify([localDate,times,sea,english])};
}
const environment=new Map<string,{lighting:PartnerOptions['lighting']}>();
function matchReduced(){return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;}
const connected=new Set<string>();
const hiddenForMeeting=new Set<string>();
export function hasPartnerLink(profile:string){return connected.has(profile);}
export function PartnerLink({call,profile,english,lighting,fallback}:{fallback?:boolean;call:PartnerCall;profile:string;english:boolean;lighting?:PartnerOptions['lighting']}){
  const {active,starting,run,env,refreshDay,prefs,status}=usePartnerControls(profile,english,call);
  const meeting=useMeeting();
  useEffect(()=>{
    let cancelled=false,timer:number|undefined;
    if(meeting&&status?.state==='desktop'){
      hiddenForMeeting.add(profile);
      async function hide(attempt:number){
        try{await run('hide');}catch{/* Recheck the latest helper state before retrying. */}
        if(cancelled||!meetingActive())return;
        if(get(profile).status?.state==='hidden'){warnMeeting(false);return;}
        if(attempt<3)timer=window.setTimeout(()=>void hide(attempt+1),400*attempt);
        else warnMeeting(true);
      }
      void hide(1);
    }else if(!meeting&&status?.state==='hidden'&&hiddenForMeeting.delete(profile)){
      void run('show').catch(()=>{});
    }else if(!active&&!starting){
      if(meeting&&hiddenForMeeting.has(profile)&&status?.state==='failed')warnMeeting(true);
      hiddenForMeeting.delete(profile);
    }
    if(!meeting||status?.state==='hidden')warnMeeting(false);
    return ()=>{cancelled=true;window.clearTimeout(timer);};
  },[meeting,profile,status?.state,call]);
  useEffect(()=>{
    if(fallback)return;
    connected.add(profile);
    return ()=>{connected.delete(profile);};
  },[fallback,profile]);
  useEffect(()=>{
    environment.set(profile,{lighting:lighting??'auto'});
    const sync=()=>{if(active||prefs.port)void run('configure').catch(()=>{});};
    sync();
    const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
    media?.addEventListener?.('change',sync);
    return ()=>media?.removeEventListener?.('change',sync);
  },[env,lighting,profile,active,call]);
  useEffect(()=>{
    if(!active&&!starting&&!prefs.port)return;
    let disposed=false,timer:number,mistakes=0,checking=false;
    const check=async()=>{
      if(disposed||checking||document.hidden)return;
      checking=true;
      window.clearTimeout(timer);
      refreshDay();
      try{
        if(!queues.has(profile))await run('status');
        mistakes=0;
      }catch{
        if(++mistakes>=3){
          const prev=get(profile);
          if(active||starting)set(profile,{...prev,status:{profile,available:true,state:'failed',reason:'disconnected',visits:{},sequence:0}});
        }
      }
      checking=false;
      if(!disposed)timer=window.setTimeout(check,starting?(get(profile).status?.setup==='building'?1000:180):prefs.port?1050:1800);
    };
    void check();
    document.addEventListener('visibilitychange',check);
    window.addEventListener('focus',check);
    return ()=>{disposed=true;window.clearTimeout(timer);document.removeEventListener('visibilitychange',check);window.removeEventListener('focus',check);};
  },[profile,active,starting,call,prefs.port]);
  return null;
}
