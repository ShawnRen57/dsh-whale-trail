import {compileWorkYear,validSchedule,type WorkSchedule} from './work-clock.ts';

export type AgentSignal='done'|'approval';
export type ReminderKind='focus'|'offwork'|AgentSignal;
/** Only deadlines and preferences cross the boundary. The full work schedule stays in the client. */
export interface ReminderSettings {
  focusAt?:number;
  offwork?:boolean;
  offworkAt?:readonly number[];
  agent?:boolean;
  quiet?:boolean;
  quietStart?:string;
  quietEnd?:string;
  mutedUntil?:number;
}

const minute=60_000;
const validTime=(at:unknown):at is number=>typeof at==='number'&&Number.isSafeInteger(at)&&at>0&&at<=8.64e15;

/** Recompute on schedule change and when the local day changes. Shift dates belong to their opening day. */
export function offworkTimes(schedule:WorkSchedule|null|undefined,now=Date.now()):number[]{
  if(!validSchedule(schedule)||!validTime(now))return [];
  const from=new Date(now),end=new Date(from.getFullYear(),from.getMonth(),from.getDate()+14);
  const deadlines=new Set<number>();
  for(let year=from.getFullYear();year<=end.getFullYear();year++){
    // December 31 shifts may also occur in the next year's plan.
    for(const [start,close] of compileWorkYear(schedule,year).shifts){
      const alarm=close-10*minute;
      if(alarm>=start&&alarm>=now&&alarm<end.getTime())deadlines.add(alarm);
    }
  }
  return [...deadlines].sort((a,b)=>a-b);
}

function minuteOfDay(value?:string){
  if(!value||!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))return;
  return Number(value.slice(0,2))*60+Number(value.slice(3));
}
export function quiet(settings:ReminderSettings,now:number){
  if(validTime(settings.mutedUntil)&&now<settings.mutedUntil)return true;
  if(settings.quiet===false)return false;
  const start=minuteOfDay(settings.quietStart),end=minuteOfDay(settings.quietEnd);
  if(start===undefined||end===undefined||start===end)return false;
  const local=new Date(now);
  const t=local.getHours()*60+local.getMinutes();
  return start<end?t>=start&&t<end:t>=start||t<end;
}

const interval=10_000,expiry=40_000;
interface Notice {kind:ReminderKind;at:number;source:number}
const priorities:ReminderKind[]=['approval','focus','offwork','done'];

/** Called by the companion's own clock. There are no independent polling timers or catch-up notifications. */
export function createReminders(){
  const waiting=new Map<ReminderKind,Notice>();
  const snoozed=new Map<ReminderKind,Notice>();
  const consumed={focus:0,offwork:0};
  let mutedUntil=0,shownAt=-Infinity,active:Notice|undefined;

  function tick(settings:ReminderSettings,now=Date.now(),signal?:AgentSignal):ReminderKind|undefined {
    if(!validTime(now))return;
    function add(kind:ReminderKind,source:number){
      if(source>now||now-source>expiry||waiting.has(kind)||snoozed.has(kind))return;
      // A new outcome batch can wait behind the previous notification.
      if(kind!=='done'&&active?.kind===kind&&now-shownAt<interval)return;
      waiting.set(kind,{kind,at:source,source});
    }
    // Once discarded, an expired or muted reminder must not reappear when the clock changes.
    function schedule(kind:'focus'|'offwork',at?:number){
      if(!validTime(at)||at>now||at===consumed[kind])return;
      consumed[kind]=at;
      if(at>=mutedUntil&&!quiet(settings,at))add(kind,at);
    }
    const enabled=(n:Notice)=>{
      if(n.kind==='focus')return !!settings.focusAt&&n.source===settings.focusAt;
      if(n.kind==='offwork')return settings.offwork!==false&&!!settings.offworkAt?.length;
      return settings.agent===true;
    };
    for(const [kind,n] of waiting)if(!enabled(n)||now<n.at||now-n.at>expiry)waiting.delete(kind);
    for(const [kind,n] of snoozed){
      if(!enabled(n)||now-n.at>expiry)snoozed.delete(kind);
      else if(now>=n.at){
        snoozed.delete(kind);
        if(!quiet(settings,n.at))waiting.set(kind,n);
      }
    }
    schedule('focus',settings.focusAt);
    const due=settings.offwork===false?undefined:settings.offworkAt?.reduce((last,at)=>validTime(at)&&at<=now?Math.max(at,last):last,0);
    schedule('offwork',due);
    if(settings.agent===true&&(signal==='approval'||signal==='done'))add(signal,now);
    if(now<mutedUntil||quiet(settings,now)){
      waiting.clear();
      active=undefined;
      return;
    }
    if(now>=shownAt&&now-shownAt<interval)return;
    for(const kind of priorities){
      const notice=waiting.get(kind);
      if(notice){
        waiting.delete(kind);
        active=notice;
        shownAt=now;
        return kind;
      }
    }
  }
  return {
    tick,
    snooze(now=Date.now()){
      if(!active||now<shownAt||now-shownAt>expiry)return;
      const at=now+5*minute;
      waiting.delete(active.kind);
      snoozed.set(active.kind,{...active,at});
      active=undefined;
      return at;
    },
    mute(now=Date.now()){
      const d=new Date(now);
      mutedUntil=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getTime();
      waiting.clear();snoozed.clear();active=undefined;
      return mutedUntil;
    },
    unmute(){mutedUntil=0;},
    resultsSnoozed(){return snoozed.has('done');},
    discardResults(){
      waiting.delete('done');snoozed.delete('done');
      if(active?.kind==='done')active=undefined;
    },
    settled(){
      waiting.delete('approval');
      snoozed.delete('approval');
      if(active?.kind==='approval')active=undefined;
    },
    clear(){
      waiting.clear();snoozed.clear();active=undefined;
      mutedUntil=consumed.focus=consumed.offwork=0;shownAt=-Infinity;
    }
  };
}

interface Session {
  id:string;
  header:{origin?:string;parentSession?:string;delegationDepth?:number};
  inheritedEventCount:number;
  firstLiveSeq?:number;
}
interface LiveEvent {type:string;seq:number;time:number;data:unknown}
const record=(value:unknown)=>value!==null&&typeof value==='object'?value as Record<string,unknown>:undefined;
const isSequence=(n:number)=>Number.isSafeInteger(n)&&n>=0;

function live(session:Session,event:LiveEvent,now:number){
  return !!session.id&&!!session.header&&session.header.origin===undefined&&session.header.parentSession===undefined&&
    (session.header.delegationDepth??0)===0&&isSequence(event.seq)&&isSequence(session.inheritedEventCount)&&
    isSequence(session.firstLiveSeq??0)&&event.seq>=Math.max(session.inheritedEventCount,session.firstLiveSeq??0)&&
    validTime(event.time)&&event.time<=now&&now-event.time<=10_000;
}

/** Only for live session/event. The history importer must never call this. */
export function agentSignal(session:Session,event:LiveEvent,now=Date.now()):AgentSignal|undefined{
  if(!live(session,event,now))return;
  const data=record(event.data);
  if(event.type==='turn/end'&&typeof data?.turn==='number'&&isSequence(data.turn)&&record(data.reason)?.kind==='completed')return 'done';
  if(event.type==='approval/asked'&&typeof data?.id==='string'&&data.id.length>0)return 'approval';
}

/** DSH logs approval/asked even for requests it immediately declines. Pair the two audit events
 * on the host and give automatic decisions time to settle. Never expose request IDs or messages. */
export function createAgentMonitor(notify:(kind:AgentSignal)=>void,settled?:()=>void,onResult?:(completed:boolean)=>void){
  type Timer=ReturnType<typeof setTimeout>;
  type State={seq:number;requests:Map<string,Timer>};
  const timers=new Set<Timer>(),announced=new Set<Timer>();
  let states=new WeakMap<Session,State>();
  function cancel(state:State,id:string){
    const timer=state.requests.get(id);
    if(timer===undefined)return;
    if(timers.delete(timer))clearTimeout(timer);
    state.requests.delete(id);
    if(announced.delete(timer)&&!announced.size)settled?.();
  }
  function observe(session:Session,event:LiveEvent){
    if(event.type!=='turn/end'&&event.type!=='approval/asked'&&event.type!=='approval/decided')return;
    const now=Date.now();
    if(!live(session,event,now))return;
    let state=states.get(session);
    if(!state){state={seq:-1,requests:new Map()};states.set(session,state);}
    if(event.seq<=state.seq)return;
    state.seq=event.seq;
    if(event.type==='turn/end')for(const id of state.requests.keys())cancel(state,id);
    if(onResult&&event.type==='turn/end'){
      const data=record(event.data),outcome=record(data?.reason)?.kind;
      if(typeof data?.turn==='number'&&isSequence(data.turn)&&data.turn>0&&
        (outcome==='completed'||outcome==='error'||outcome==='blocked'||outcome==='max-tokens'))onResult(outcome==='completed');
      return;
    }
    const kind=agentSignal(session,event,now);
    if(kind==='done'){notify(kind);return;}
    const id=record(event.data)?.id;
    if(typeof id!=='string')return;
    cancel(state,id);
    if(kind!=='approval')return;
    const at=event.time;
    const timer=setTimeout(()=>{
      timers.delete(timer);
      const age=Date.now()-at;
      if(age<0||age>10_000){state.requests.delete(id);return;}
      announced.add(timer);
      notify('approval');
    },1500);
    timers.add(timer);state.requests.set(id,timer);
  }
  return {
    observe,
    clear(){
      for(const timer of timers)clearTimeout(timer);
      timers.clear();states=new WeakMap();
      if(announced.size){announced.clear();settled?.();}
    }
  };
}
