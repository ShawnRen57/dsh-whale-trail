import {useSyncExternalStore} from 'react';

// Presentation privacy follows the device, including profile changes and a restart.
const storageKey='whale-trail.meeting.v1';
const signal='whale-trail:meeting';
let fallback:boolean|undefined;
let notConfirmed=false;
export function warnMeeting(value:boolean){
  if(value===notConfirmed)return;
  notConfirmed=value;
  window.dispatchEvent(new window.Event(signal));
}
export const useMeetingWarning=()=>useSyncExternalStore(subscribe,()=>notConfirmed,()=>false);
export function meetingActive(){
  if(fallback!==undefined)return fallback;
  try{return window.localStorage.getItem(storageKey)==='on';}catch{return false;}
}
export function setMeeting(next:boolean){
  if(!next)notConfirmed=false;
  try{
    if(next)window.localStorage.setItem(storageKey,'on');
    else window.localStorage.removeItem(storageKey);
    fallback=undefined;
  }catch{fallback=next;}
  window.dispatchEvent(new window.Event(signal));
}
function subscribe(notify:()=>void){
  const sync=(e:StorageEvent)=>{if(e.key===storageKey||e.key===null){fallback=undefined;notify();}};
  window.addEventListener('storage',sync);
  window.addEventListener(signal,notify);
  return ()=>{window.removeEventListener('storage',sync);window.removeEventListener(signal,notify);};
}
export const useMeeting=()=>useSyncExternalStore(subscribe,meetingActive,()=>false);
