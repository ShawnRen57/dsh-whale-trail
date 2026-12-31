/** Only this three-field visual signal and anonymous counts reach the desktop.
 * The optional session handoff is resolved separately inside Harness. */
export type PortState='idle'|'working'|'approval'|'done'|'failed';
export interface PortSignal {state:PortState;count:number;since:number}
export const idlePort=():PortSignal=>({state:'idle',count:0,since:0});

export function portLabel({state,count}:PortSignal,english=false,waiting?:number){
  if(state==='approval'&&waiting&&waiting<=count){
    const rest=count-waiting;
    return english?waiting+' awaiting approval'+(rest?' · '+rest+' running':''):
      waiting+' 项待确认'+(rest?' · '+rest+' 项运行中':'');
  }
  const text=english
    ? {idle:'Idle',working:'Agent working',approval:'Approval needed',done:'Reply ready',failed:'Turn incomplete'}
    : {idle:'空闲中',working:'Agent 工作中',approval:'等待你确认',done:'本轮回复完成',failed:'本轮未完成'};
  if(count===0||state==='working'&&count===1||state==='approval'&&count===1)return text[state];
  const suffix=english?count+' active':count+' 项进行中';
  return state==='working'?suffix:text[state]+' · '+suffix;
}

interface Session {
  id:string;
  header:{origin?:string;parentSession?:string;delegationDepth?:number};
  firstLiveSeq?:number;
  inheritedEventCount:number;
}
interface Event {seq:number;time:number;type:string;data:unknown}
interface Vessel {seq:number;turn:number;since:number;seen:number;waiting:Map<string,number>}
const ordinal=(n:unknown):n is number=>Number.isSafeInteger(n)&&(n as number)>=0;
const object=(n:unknown)=>n&&typeof n==='object'?n as Record<string,unknown>:undefined;
// Match the reminder debounce. Auto-decided approvals shouldn't raise the flag.
const delay=1500,maximumAge=10000,timeout=30*60_000;
const terminalDuration=8000;
const observed=new Set(['turn/start','turn/end','step/start','step/end','approval/asked','approval/decided']);

/** Subscribe only to live session/event. No session object, transcript, outcome, title,
 * prompt, diagnostic or tool argument is retained. Short, private ID maps are used
 * only to pair related edges across concurrently running main sessions. */
export function createPort(onResult?:(id:string,result:import('./work-log.ts').Outcome,at:number)=>void){
  const vessels=new Map<string,Vessel>();
  const recent=new Map<string,{seq:number;turn:number;ended:number}>();
  let flash:{state:'done'|'failed';since:number}|undefined;
  function prune(now:number){
    for(const [id,ship] of vessels)if(now<ship.seen||now-ship.seen>timeout)vessels.delete(id);
    for(const [id,stop] of recent)if(now<stop.ended||now-stop.ended>maximumAge)recent.delete(id);
    if(flash&&(now<flash.since||now-flash.since>=terminalDuration))flash=undefined;
  }
  function observe(session:Session,event:Event,now=Date.now()){
    if(!session||!event||!observed.has(event.type)||!session.header||
      typeof session.id!=='string'||!session.id||session.id.length>256||
      session.header.origin!==undefined||session.header.parentSession!==undefined||(session.header.delegationDepth??0)!==0||
      !ordinal(session.inheritedEventCount)||!ordinal(session.firstLiveSeq??0)||!ordinal(event.seq)||
      event.seq<Math.max(session.inheritedEventCount,session.firstLiveSeq??0)||
      !ordinal(now)||!ordinal(event.time)||!event.time||event.time>now||now-event.time>maximumAge)return;
    const data=object(event.data);
    if(!data)return;
    prune(now);
    const id=session.id,ship=vessels.get(id),stop=recent.get(id);
    if(event.seq<=(ship?.seq??stop?.seq??-1))return;
    if(event.type==='approval/asked'||event.type==='approval/decided'){
      if(!ship||typeof data.id!=='string'||!data.id||data.id.length>256)return;
      ship.seq=event.seq;
      ship.seen=now;
      if(event.type==='approval/decided')ship.waiting.delete(data.id);
      else if(!ship.waiting.has(data.id)&&ship.waiting.size<128)ship.waiting.set(data.id,event.time+delay);
      return;
    }
    const turn=data.turn;
    if(!ordinal(turn)||turn<1||turn<=(stop?.turn??0))return;
    if(event.type==='turn/start'||event.type==='step/start'){
      if(event.type==='step/start'&&!ordinal(data.step))return;
      if(!ship||turn>ship.turn){
        if(!ship&&vessels.size>=128)return;
        vessels.set(id,{turn,seq:event.seq,seen:now,since:event.time,waiting:new Map()});
        recent.delete(id);
        flash=undefined;
        return;
      }
    }
    if(!ship||ship.turn!==turn)return;
    if(event.type!=='turn/end'){
      ship.seq=event.seq;
      ship.seen=now;
      return;
    }
    const kind=object(data.reason)?.kind;
    // 0.3.0-rc.2 ReactLoopAgent emits these five turn outcomes. User/parent
    // cancellation is neutral; a token cap or policy block isn't a completed reply.
    if(kind!=='completed'&&kind!=='error'&&kind!=='aborted'&&kind!=='blocked'&&kind!=='max-tokens')return;
    vessels.delete(id);
    if(recent.size>=256)recent.delete(recent.keys().next().value!);
    recent.set(id,{seq:event.seq,turn,ended:now});
    if(kind!=='aborted'){
      onResult?.(id,kind==='completed'?'done':kind,event.time);
      flash={state:kind==='completed'?'done':'failed',since:event.time};
    }
  }
  function status(now=Date.now()):PortSignal{
    if(!ordinal(now))return idlePort();
    prune(now);
    const count=vessels.size;
    let first=Infinity,waiting=Infinity;
    for(const ship of vessels.values()){
      first=Math.min(first,ship.since);
      for(const at of ship.waiting.values())if(now>=at)waiting=Math.min(waiting,at);
    }
    if(waiting!==Infinity)return {state:'approval',count,since:waiting};
    if(flash)return {state:flash.state,count,since:flash.since};
    return count?{state:'working',count,since:first}:idlePort();
  }
  function pending(now=Date.now()){
    prune(now);
    const waiting:string[]=[];
    for(const [id,ship] of vessels){
      for(const at of ship.waiting.values())if(now>=at){waiting.push(id);break;}
    }
    // Only the host can use this ID. One conversation may have several approvals.
    return {count:waiting.length,unique:waiting.length===1?waiting[0]:
      !waiting.length&&vessels.size===1?vessels.keys().next().value:undefined};
  }
  return {observe,status,pending,clear(){vessels.clear();recent.clear();flash=undefined;}};
}

// DSH 0.3.0-rc.2 exposes context services for session status and workspace
// navigation. Capability-check them independently of the optional overlay.
// These local references and the destination never enter a PortSignal or an RPC.
interface Table<T> { getSnapshot():T;subscribe?(fn:()=>void):()=>void }
interface Row {blank?:boolean;origin?:string;parentId?:string;title?:string}
interface Sessions {list:Table<{phase:string;ids:string[];byId:Record<string,Row>}>}
interface Workspaces {list:Table<{phase:string;state?:string;archivedSessionIds:string[]}>}
interface Status {running?:boolean;pendingInteraction?:{kind?:string;key?:string}}
type StatusTable=Table<ReadonlyMap<string,Status>>;
interface Workspace {openSession(id:string):unknown}
export function portService<T>(ctx:unknown,name:string){
  // Cordis throws for direct reads of un-injected services, even through
  // optional chaining. Prefer the public lookup and isolate both fallbacks.
  try{
    const value=(ctx as {get?(s:string):unknown})?.get?.(name);
    if(value!=null)return value as T;
  }catch{/* Unknown service on older clients. */}
  try{return (ctx as Record<string,T>)?.[name];}catch{return;}
}
export function statusService(ctx:unknown){
  for(const name of ['uiSession:sessionStatus','uiSession.sessionStatus']){
    const source=portService<StatusTable>(ctx,name);
    if(typeof source?.getSnapshot==='function')return source;
  }
  try{return portService<{sessionStatus?:StatusTable}>(ctx,'uiSession')?.sessionStatus;}catch{return;}
}
export function readPort(ctx:unknown){
  try{
    const sessions=portService<Sessions>(ctx,'sessions')?.list.getSnapshot();
    const spaces=portService<Workspaces>(ctx,'workspaces')?.list.getSnapshot();
    const status=statusService(ctx)?.getSnapshot();
    if(!sessions||!spaces||!status||sessions.phase!=='ready'||spaces.phase==='pending'||spaces.state==='error'||
       !Array.isArray(sessions.ids)||!Array.isArray(spaces.archivedSessionIds))return;
    const archived=new Set(spaces.archivedSessionIds);
    const active:string[]=[],waiting:string[]=[],eligible=new Set<string>();
    for(const id of sessions.ids){
      const row=sessions.byId[id];
      if(typeof id!=='string'||!id||eligible.has(id)||!row||row.blank||row.origin!==undefined||row.parentId!==undefined||archived.has(id))continue;
      eligible.add(id);
      const item=status.get(id);
      if(!item?.running&&item?.pendingInteraction?.kind!=='approval')continue;
      active.push(id);
      if(item.pendingInteraction?.kind==='approval')waiting.push(id);
    }
    return {active,waiting,eligible,
      title:(id:string)=>{const s=sessions.byId[id]?.title;return typeof s==='string'?s.trim().slice(0,100):'';},
      approval:(id:string)=>status.get(id)?.pendingInteraction?.key,
      workspace:()=>portService<Workspace>(ctx,'uiWorkspace')};
  }catch{return;}
}

/** Supplement the event stream when the renderer joined a turn in progress.
 * An existing terminal flash or delayed approval still belongs to the host.
 * A zero timestamp means the UI did not observe when the work began. */
export function currentPort(ctx:unknown,fallback:PortSignal):PortSignal{
  const live=readPort(ctx);
  if(!live||!live.active.length)return fallback;
  const count=Math.max(live.active.length,fallback.count);
  if(live.waiting.length&&fallback.state!=='approval')return {state:'approval',count,since:0};
  if(fallback.state==='idle')return {state:'working',count,since:0};
  return count===fallback.count?fallback:{...fallback,count};
}

/** Only navigate when a live primary session is unambiguous. Neither unread
 * badges nor last-prompt timestamps are evidence of which reply just ended. */
export function portDestination(ctx:unknown,signal:PortSignal):(()=>boolean)|undefined{
  if(signal.state!=='working'&&signal.state!=='approval')return;
  function target(){
    const live=readPort(ctx);
    if(!live||live.active.length!==signal.count)return;
    const candidates=signal.state==='approval'?live.waiting:live.active;
    if(candidates.length!==1||signal.state==='working'&&live.waiting.length)return;
    const workspace=live.workspace();
    if(typeof workspace?.openSession==='function')return {id:candidates[0],approval:live.approval(candidates[0]),workspace};
  }
  try{
    const initial=target();
    if(!initial)return;
    return ()=>{
      try{
        const current=target();
        if(!current||current.id!==initial.id||current.approval!==initial.approval)return false;
        current.workspace.openSession(current.id);
        return true;
      }catch{return false;}
    };
  }catch{return;}
}
