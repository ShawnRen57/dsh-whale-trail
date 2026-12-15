/** Animation telemetry for the optional harbour. Never shared with the ledger or exported.
 * Only this closed three-field projection can leave the host. */
export type PortState='idle'|'working'|'approval'|'done'|'failed';
export interface PortSignal {state:PortState;count:number;since:number}
export const idlePort=():PortSignal=>({state:'idle',count:0,since:0});

export function portLabel({state,count}:PortSignal,english=false){
  const text=english
    ? {idle:'Port at rest',working:'Agent working',approval:'Approval needed',done:'Reply ready',failed:'Turn incomplete'}
    : {idle:'港口休息中',working:'Agent 工作中',approval:'等待你确认',done:'本轮回复完成',failed:'本轮未完成'};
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
export function createPort(){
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
    if(kind!=='aborted')flash={state:kind==='completed'?'done':'failed',since:event.time};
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
  return {observe,status,clear(){vessels.clear();recent.clear();flash=undefined;}};
}

// DSH 0.3.0-rc.2 exposes context services for session status and workspace
// navigation. Capability-check them independently of the optional overlay.
// These local references and the destination never enter a PortSignal or an RPC.
interface Table<T> { getSnapshot():T }
interface Row {blank?:boolean;origin?:string;parentId?:string}
interface Sessions {list:Table<{phase:string;ids:string[];byId:Record<string,Row>}>}
interface Workspaces {list:Table<{phase:string;state?:string;archivedSessionIds:string[]}>}
interface Status {running?:boolean;pendingInteraction?:{kind?:string}}
type StatusTable=Table<ReadonlyMap<string,Status>>;
interface Workspace {openSession(id:string):unknown}
function read(ctx:unknown){
  try{
    const c=ctx as {get?(service:string):unknown;sessions?:Sessions;workspaces?:Workspaces;uiSession?:{sessionStatus?:StatusTable};uiWorkspace?:Workspace};
    const sessions=(c.get?.('sessions') as Sessions|undefined??c.sessions)?.list.getSnapshot();
    const spaces=(c.get?.('workspaces') as Workspaces|undefined??c.workspaces)?.list.getSnapshot();
    const status=(c.get?.('uiSession.sessionStatus') as StatusTable|undefined??c.uiSession?.sessionStatus)?.getSnapshot();
    if(!sessions||!spaces||!status||sessions.phase!=='ready'||spaces.phase==='pending'||spaces.state==='error'||
       !Array.isArray(sessions.ids)||!Array.isArray(spaces.archivedSessionIds))return;
    const archived=new Set(spaces.archivedSessionIds);
    const active:string[]=[],waiting:string[]=[];
    for(const id of sessions.ids){
      const row=sessions.byId[id];
      if(!row||row.blank||row.origin!==undefined||row.parentId!==undefined||archived.has(id))continue;
      const item=status.get(id);
      if(!item?.running)continue;
      active.push(id);
      if(item.pendingInteraction?.kind==='approval')waiting.push(id);
    }
    return {active,waiting,workspace:()=>c.get?.('uiWorkspace') as Workspace|undefined??c.uiWorkspace};
  }catch{return;}
}

/** Supplement the event stream when the renderer joined a turn in progress.
 * An existing terminal flash or delayed approval still belongs to the host.
 * A zero timestamp means the UI did not observe when the work began. */
export function currentPort(ctx:unknown,fallback:PortSignal):PortSignal{
  const live=read(ctx);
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
    const live=read(ctx);
    if(!live||live.active.length!==signal.count)return;
    const candidates=signal.state==='approval'?live.waiting:live.active;
    if(candidates.length!==1||signal.state==='working'&&live.waiting.length)return;
    const workspace=live.workspace();
    if(typeof workspace?.openSession==='function')return {id:candidates[0],workspace};
  }
  try{
    const initial=target();
    if(!initial)return;
    return ()=>{
      try{
        const current=target();
        if(!current||current.id!==initial.id)return false;
        current.workspace.openSession(current.id);
        return true;
      }catch{return false;}
    };
  }catch{return;}
}
