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
    let timer:number|undefined, visible=true;
    const frame=()=>drawPort(ctx,{count,state,since},Date.now(),false,still||!!m?.matches);
    const sync=()=>{
      window.clearInterval(timer);
      if(document.hidden||!visible)return;
      frame();
      // Still and idle lamps do not need polling. The next signal change paints them.
      if(!still&&!m?.matches&&state!=='idle')timer=window.setInterval(frame,100);
    };
    const observer=window.IntersectionObserver?new window.IntersectionObserver(([entry])=>{
      if(entry&&entry.isIntersecting!==visible){visible=entry.isIntersecting;sync();}
    }):undefined;
    observer?.observe(el);
    m?.addEventListener?.('change',sync);
    document.addEventListener('visibilitychange',sync);
    sync();
    return ()=>{
      window.clearInterval(timer);
      observer?.disconnect();
      m?.removeEventListener?.('change',sync);
      document.removeEventListener('visibilitychange',sync);
    };
  },[count,state,since,still]);
  const body=<><canvas ref={ref} width={160} height={72} aria-hidden="true"/><span>{label}</span></>;
  const attrs={'data-agent-port':state,className:scene?'wt-harbour wt-harbour-scene':'wt-harbour'};
  return destination?<button {...attrs} type="button" onClick={()=>destination()} title={english?'Open conversation':'打开对应会话'}>{body}</button>
    :<div {...attrs} role="status">{body}</div>;
}
