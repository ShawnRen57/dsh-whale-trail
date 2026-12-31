import {useEffect,useReducer} from 'react';
import {readPort,statusService,portService,currentPort,idlePort,portDestination,type PortSignal} from '../port.ts';

let workspace:unknown;
export function registerPort(ctx:unknown){workspace=ctx;return ()=>{if(workspace===ctx)workspace=undefined;};}
export function liveSignal(value?:PortSignal){
  const signal=value??idlePort();
  if(!workspace)return signal;
  try{return currentPort(workspace,signal);}catch{return signal;}
}
export const liveTasks=()=>readPort(workspace);
export function approvalCount(signal:PortSignal,fallback?:number){
  if(signal.state!=='approval')return;
  const live=liveTasks();
  return Math.max(live?.waiting.length??0,fallback??0)||undefined;
}

type Show=(onNavigate?:()=>void)=>void;
const inboxes=new Map<string,Show>();
export function bindInbox(profile:string,show:Show){
  inboxes.set(profile,show);
  return ()=>{if(inboxes.get(profile)===show)inboxes.delete(profile);};
}
export function showTasks(profile:string,onNavigate?:()=>void){inboxes.get(profile)?.(onNavigate);}
export function useLivePort(value?:PortSignal,enabled=true){
  const [,refresh]=useReducer(n=>n+1,0);
  useEffect(()=>{
    if(!enabled||!workspace)return;
    type List={list?:{subscribe?(callback:()=>void):()=>void}};
    const ctx=workspace;
    const clean:(()=>void)[]=[];
    for(const name of ['status','sessions','workspaces']){
      try{
        const source=name==='status'?statusService(ctx):portService<List>(ctx,name)?.list;
        const off=source?.subscribe?.(refresh);
        if(typeof off==='function')clean.push(off);
      }catch{/* The event stream is the fallback on older hosts. */}
    }
    return ()=>{for(const off of clean)off();};
  },[enabled]);
  return enabled?liveSignal(value):value??idlePort();
}

export function signalDestination(signal:PortSignal){
  return workspace?portDestination(workspace,signal):undefined;
}

// This is an invisible input target for pixels already drawn on the keeper.
// It follows her exact compositor translation. No layout read, second canvas or timer.
export function positionSignal(target:HTMLButtonElement,keeper:HTMLButtonElement,signal:PortSignal,height:number){
  const side=keeper.dataset.signalSide;
  if(!side){target.hidden=true;return;}
  if(target.hidden)target.hidden=false;
  if(target.style.transform!==keeper.style.transform)target.style.transform=keeper.style.transform;
  const flag=signal.state==='approval',group=flag&&signal.count>1;
  const key=side+height+flag+group;
  if(target.dataset.anchor===key)return;
  target.dataset.anchor=key;
  const scale=height/270;
  // When one of several sessions needs approval the flag and the ship
  // belong to the same tap target. Keep the keeper's face outside it.
  const width=Math.max(24,(group?104:flag?84:94)*scale);
  const h=Math.max(24,(group?216:flag?76:100)*scale);
  const x=height*.275+(side==='left'?-1:1)*(flag&&!group?115:103)*scale;
  target.style.left=(x-width*.5)+'px';
  target.style.top=((group?92:flag?19:88)*scale-h*.5)+'px';
  target.style.width=width+'px';target.style.height=h+'px';
}
