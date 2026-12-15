import {useSyncExternalStore} from 'react';
import {readRenderSettings,type RenderSettings} from '../pixel/frame-clock.ts';
export type {RenderSettings};
const eventName='whale-trail:render-preference';
const cache=new Map<string,string>();
const storageKey=(profile:string)=>'whale-trail.render.v1.'+encodeURIComponent(profile);
function read(profile:string){
  const key=storageKey(profile);
  const raw=cache.get(key);
  if(raw!==undefined)return raw;
  try{return window.localStorage.getItem(key)??'';}catch{return '';}
}
function subscribe(callback:()=>void){
  window.addEventListener(eventName,callback);
  window.addEventListener('storage',callback);
  return ()=>{window.removeEventListener(eventName,callback);window.removeEventListener('storage',callback);};
}
/** Frame cadence is a property of this display, never a transferable aquarium setting. */
export function updateRenderSettings(profile:string,patch:Partial<RenderSettings>){
  const key=storageKey(profile);
  const raw=read(profile);
  const encoded=JSON.stringify(readRenderSettings(JSON.stringify({...readRenderSettings(raw),...patch})));
  if(raw===encoded)return;
  try{window.localStorage.setItem(key,encoded);cache.delete(key);}catch{cache.set(key,encoded);}
  window.dispatchEvent(new window.Event(eventName));
}
export function useRenderSettings(profile='personal'){
  const encoded=useSyncExternalStore(subscribe,()=>read(profile),()=>'');
  return [readRenderSettings(encoded),(patch:Partial<RenderSettings>)=>updateRenderSettings(profile,patch)] as const;
}
