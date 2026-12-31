import type {CompanionState} from './companion.ts';

export type KittenPhase='sit'|'follow'|'play'|'approach'|'up'|'held'|'down';
export interface KittenState {
  phase:KittenPhase; elapsed:number; age:number; nextVisit:number; facing:1|-1; side:1|-1;
  /** Horizontal positions are fractions of the pane, elevation is in keeper heights. */
  x:number; lift:number; from:number; to:number; fromLift:number; playAt:number;
}
type Keeper=Pick<CompanionState,'x'|'width'|'height'|'action'|'daily'>;
const clamp=(n:number,l:number,r:number)=>Math.max(l,Math.min(r,n));
const ratio=(s:Keeper)=>s.height/s.width;
const center=(s:Keeper)=>s.x/s.width;
function onFloor(s:Keeper,x:number) {
  const inset=Math.min(.44,ratio(s)*.145);
  return clamp(x,inset,1-inset);
}
export function createKitten(s:Keeper):KittenState {
  const x=onFloor(s,center(s)-ratio(s)*.48);
  return {phase:'sit',elapsed:0,age:0,nextVisit:4300,facing:1,side:-1,x,lift:0,from:x,to:x,fromLift:0,playAt:1250};
}
function start(k:KittenState,phase:KittenPhase) {k.phase=phase;k.elapsed=0;}
const hands=(s:Keeper,k:KittenState)=>center(s)+k.side*ratio(s)*.135;
const heldHeight=.477;
export function keeperWithKitten(k:KittenState) {
  return k.phase==='up' || k.phase==='held' || k.phase==='down' || k.phase==='approach';
}
export function visitKeeper(k:KittenState) {
  if(k.phase==='held'){k.elapsed=1250;return;}
  k.nextVisit=k.age;
}
function descend(s:Keeper,k:KittenState) {
  k.from=k.x;k.fromLift=k.lift;
  k.to=onFloor(s,k.from+k.side*ratio(s)*.48);
  k.facing=k.side;start(k,'down');
}
/** Click-to-run interrupts a pickup without teleporting the kitten to the floor. */
export function leaveArms(s:Keeper,k:KittenState) {
  if(k.phase==='up'||k.phase==='held')descend(s,k);
  else if(k.phase==='approach')start(k,'follow');
  k.nextVisit=k.age+7500;
}
function walkTo(s:Keeper,k:KittenState,x:number,ms:number,rate:number) {
  const dx=x-k.x,limit=ratio(s)*rate*ms/1000;
  if(Math.abs(dx)<1/s.width){k.x=x;return true;}
  k.facing=dx<0?-1:1;k.x+=Math.sign(dx)*Math.min(Math.abs(dx),limit);
  return Math.abs(dx)<=limit;
}
export function advanceKitten(s:Keeper,k:KittenState,ms:number,reduced:boolean) {
  k.x=onFloor(s,k.x);
  if(reduced){
    if(k.phase!=='held'){start(k,'sit');k.lift=0;k.x=onFloor(s,center(s)+k.side*ratio(s)*.44);}
    else {k.x=hands(s,k);k.lift=heldHeight;}
    return;
  }
  k.age+=ms;k.elapsed+=ms;
  if(k.phase==='held'){
    k.x=hands(s,k);k.lift=heldHeight;
    const m=s.daily?.motion;
    if(m==='nap'||m==='snuggle'||m==='together'){
      if(k.elapsed>=2900)k.elapsed=660;
    }else if(k.elapsed>=3650)descend(s,k);
    return;
  }
  if(k.phase==='up'||k.phase==='down'){
    const up=k.phase==='up',duration=up?520:610,t=Math.min(1,k.elapsed/duration);
    const end=up?hands(s,k):k.to;
    k.x=k.from+(end-k.from)*(t*(2-t));
    k.lift=(1-t)*k.fromLift+t*(up?heldHeight:0)+4*t*(1-t)*(up?.22:.14);
    if(t===1){
      start(k,up?'held':'sit');
      if(!up){
        const m=s.daily?.motion;
        k.nextVisit=k.age+(m==='nap'||m==='together'||m==='snuggle'?150:11500);
        k.playAt=k.age+650;
      }
    }
    return;
  }
  if(k.phase==='approach'){
    const target=onFloor(s,center(s)+k.side*ratio(s)*.44);
    if(walkTo(s,k,target,ms,.90)&&k.elapsed>350){
      k.facing=k.side===1?-1:1;k.from=k.x;k.fromLift=0;start(k,'up');
    }
    return;
  }
  if(k.phase==='play'){
    const t=Math.min(1,k.elapsed/610);
    k.x=k.from+(k.to-k.from)*t;k.lift=Math.sin(Math.PI*t)*.115;
    if(t===1){k.lift=0;start(k,'sit');k.playAt=k.age+3300;}
    return;
  }
  const d=s.daily,m=d?.motion;
  if(d&&m&&m!=='nap'&&m!=='together'&&m!=='snuggle'&&s.action==='idle'){
    const t=d.elapsed*.001;
    let dir=d.side;
    if(m!=='tease'&&m!=='brush'){
      dir=k.x<center(s)?-1:1;
      if(center(s)<ratio(s)*.64)dir=1;
      if(1-center(s)<ratio(s)*.64)dir=-1;
    }
    const reach=m==='brush'?.335:m==='tease'?.43:m==='light'?.59+.22*Math.sin(t*3.5):
      m==='gift'?.48-.15*Math.min(1,t*.44):.49;
    const target=onFloor(s,center(s)+dir*ratio(s)*reach);
    const landed=walkTo(s,k,target,ms,m==='light'?1.52:1.06);
    const running=m==='light'&&Math.abs(Math.cos(t*3.5))>.21;
    if((!landed||running)&&k.phase!=='follow')start(k,'follow');
    if(running)k.facing=dir*Math.cos(t*3.5)>0?1:-1;
    if(landed&&!running){
      if(k.phase!=='sit'){start(k,'sit');k.playAt=k.age+1500;}
      k.facing=dir===1?-1:1;
      if(m==='light')k.facing=dir*Math.cos(t*3.5)>0?1:-1;
    }
    k.lift=m==='tease'&&t>.8?.15*Math.max(0,Math.sin((t-.8)*4.6))**2:
      m==='paw'&&t>.45?.08*Math.max(0,Math.sin((t-.45)*3.8))**2:0;
    return;
  }
  if(s.action==='idle'&&k.age>=k.nextVisit){
    k.side=k.x<center(s)?-1:1;
    if(center(s)<ratio(s)*.65)k.side=1;
    if(1-center(s)<ratio(s)*.65)k.side=-1;
    start(k,'approach');return;
  }
  const sprint=m==='chase';
  const spacing=(k.x<center(s)?-1:1)*ratio(s)*(sprint?.30:.48);
  const target=onFloor(s,center(s)+spacing);
  if(Math.abs(k.x-target)>ratio(s)*.19||k.phase==='follow'){
    if(k.phase!=='follow')start(k,'follow');
    if(sprint)k.lift=.05*Math.abs(Math.sin(d!.elapsed/130));
    if(walkTo(s,k,target,ms,sprint?1.75:1.32)){start(k,'sit');k.lift=0;k.playAt=k.age+1550;}
    return;
  }
  if(k.age>=k.playAt){
    k.from=k.x;
    const outward=k.x<center(s)?-1:1;
    k.to=onFloor(s,k.x+outward*.19*ratio(s));
    if(Math.abs(k.to-k.x)<ratio(s)*.06)k.to=onFloor(s,k.x-outward*.19*ratio(s));
    k.facing=k.to>=k.x?1:-1;start(k,'play');
  }else {k.facing=k.x<center(s)?1:-1;k.lift=0;}
}
/** Atlas poses use the artist's registered hand and foot contact points. */
export function embraceFrame(k:KittenState,asleep=false):number|undefined {
  if(k.phase==='approach')return 0;
  if(k.phase==='up')return k.elapsed>220?0:3;
  if(k.phase==='held'){
    // Look down, stroke and check on the kitten, then return to a quiet hold.
    // A sleeping keeper does not wake on every loop.
    const t=k.elapsed;
    if(t<650||t>3070)return 1;
    return !asleep&&t>=1470&&t<2020?1:2;
  }
  if(k.phase==='down'&&k.elapsed<360)return 3;
  return undefined;
}
