import {useEffect,useRef,useReducer} from 'react';
import {drawPort} from '../pixel/port-art.ts';
import {currentPort,idlePort,portDestination,portLabel,type PortSignal} from '../port.ts';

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
      const c=workspace as {get?:(s:string)=>unknown};
      const source=c.get?.('uiSession.sessionStatus') as {subscribe?:(callback:()=>void)=>()=>void}|undefined;
      const off=source?.subscribe?.(refresh);
      if(typeof off==='function')return off;
    }catch{/* Hosts without public live status use the event stream alone. */}
  },[enabled]);
  return enabled?liveSignal(value):value??idlePort();
}
export function Harbour({signal,english=false,scene=false,preview=false,still=false}:{signal?:PortSignal;english?:boolean;scene?:boolean;preview?:boolean;still?:boolean}){
  const ref=useRef<HTMLCanvasElement>(null);
  const value=useLivePort(signal,!preview);
  const {count,state,since}=value;
  const label=portLabel(value,english);
  const destination=!preview&&workspace?portDestination(workspace,value):undefined;
  useEffect(()=>{
    const el=ref.current,ctx=el?.getContext('2d');
    if(!el||!ctx)return;
    const m=window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const frame=()=>{if(!document.hidden)drawPort(ctx,{count,state,since},Date.now(),false,still||!!m?.matches);};
    frame();
    const timer=window.setInterval(frame,still||m?.matches||state==='idle'?1100:100);
    return ()=>window.clearInterval(timer);
  },[count,state,since,still]);
  const body=<><canvas ref={ref} width={160} height={72} aria-hidden="true"/><span>{label}</span></>;
  const attrs={'data-agent-port':state,className:scene?'wt-harbour wt-harbour-scene':'wt-harbour'};
  return destination?<button {...attrs} type="button" onClick={()=>destination()} title={english?'Open conversation':'打开对应会话'}>{body}</button>
    :<div {...attrs} role="status">{body}</div>;
}
