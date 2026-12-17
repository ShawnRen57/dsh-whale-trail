import {useEffect,useReducer} from 'react';
import {currentPort,idlePort,portDestination,type PortSignal} from '../port.ts';

let workspace:unknown;
export function registerPort(ctx:unknown){workspace=ctx;return ()=>{if(workspace===ctx)workspace=undefined;};}
export function liveSignal(value?:PortSignal){
  const signal=value??idlePort();
  if(!workspace)return signal;
  try{return currentPort(workspace,signal);}catch{return signal;}
}
export function useLivePort(value?:PortSignal,enabled=true){
  const [,refresh]=useReducer(n=>n+1,0);
  useEffect(()=>{
    if(!enabled||!workspace)return;
    try{
      type LiveSource={subscribe?:(callback:()=>void)=>()=>void};
      const c=workspace as {get?:(s:string)=>LiveSource|undefined;uiSession?:{sessionStatus?:LiveSource}};
      const source=c.get?.('uiSession.sessionStatus')??c.uiSession?.sessionStatus;
      const off=source?.subscribe?.(refresh);
      if(typeof off==='function')return off;
    }catch{/* Hosts without public live status use the event stream alone. */}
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
