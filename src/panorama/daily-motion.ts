import type {DailyOptions,Motion} from '../daily.ts';
import type {CompanionState} from './companion.ts';
import {keeperWithKitten,leaveArms,visitKeeper} from './kitten.ts';

export interface DailyState extends DailyOptions {
  motion?:Motion;
  elapsed:number;
  length:number;
  next:number;
  side:1|-1;
  history:Motion[];
  /** 0 is the daytime vignette, 1 is a kitten or shared activity, 2 a stroll. */
  turn:number;
  still:boolean;
  chaseTurn:number;
}

const duration:Record<Motion,number>={
  stretch:3400,hair:4200,read:8800,note:6450,tea:6100,sit:5800,
  paint:7600,watch:4800,sunset:8700,yawn:3800,nap:9700,whale:6400,badge:3000,
  fish:4400,welcome:3300,sleep:9300,groom:5100,catstretch:3900,light:6900,
  paw:4800,brush:6300,tease:6100,chase:5200,snuggle:7800,together:11800,
  gift:6100,celebrate:9800,signal:8000,
};
export const cuddle=(m?:Motion)=>m==='nap'||m==='snuggle'||m==='together';
export function setDaily(s:CompanionState,options:DailyOptions) {
  if(s.daily){Object.assign(s.daily,options);return;}
  s.daily={...options,elapsed:0,length:0,next:s.clock+2600,side:1,history:[],turn:0,still:false,chaseTurn:0};
}
function rand(s:CompanionState){
  s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;
}
export function restDaily(s:CompanionState){
  const d=s.daily;
  if(!d)return;
  d.motion=undefined;
  d.next=s.clock+2900+rand(s)*4900;d.elapsed=0;
}
function headTo(s:CompanionState,fraction:number,run:boolean){
  const dest=Math.max(s.halfWidth,Math.min(s.width-s.halfWidth,s.width*fraction));
  if(Math.abs(dest-s.x)>5){s.targetX=dest;s.action=run?'run':'walk';s.actionMs=0;s.stride=0;}
}
/** Explicit cues are also used for the private dressing room. Eligibility for automatic
 * scenes is decided by the daily calendar below, never by changing the ledger. */
export function cueDaily(s:CompanionState,kind?:Motion,aim?:number){
  const d=s.daily;
  if(!d)return;
  if(!kind){
    if(cuddle(d.motion)&&s.kitten)leaveArms(s,s.kitten);
    restDaily(s);return;
  }
  const k=s.kitten;
  d.motion=kind;d.elapsed=0;d.length=duration[kind];d.chaseTurn=0;
  d.history.push(kind);if(d.history.length>4)d.history.shift();
  s.targetX=s.x;s.vx=0;s.actionMs=0;s.action='idle';
  d.side=(s.x/s.width>.5?-1:1);
  if(aim!==undefined&&Number.isFinite(aim)&&kind==='whale')d.side=aim*s.width<s.x?-1:1;
  if(k){
    if(cuddle(kind)){k.playAt=k.age+duration[kind];visitKeeper(k);}
    else {
      if(keeperWithKitten(k))leaveArms(s,k);
      if(k.x*s.width<s.x&&s.x>s.height*.7||s.width-s.x<s.height*.7) {
        if(kind==='brush'||kind==='tease')d.side=-1;
      }else if(kind==='brush'||kind==='tease')d.side=1;
      k.nextVisit=k.age+d.length+3500;
    }
  }
  if(!d.still){
    if(kind==='chase')headTo(s,d.side>0?.74:.26,true);
    if(kind==='whale')headTo(s,s.x/s.width+d.side*Math.min(.34,s.height/s.width*1.2),false);
  }
}
/** Local clock only. The date controls the pool; the animation clock controls progression. */
export function daytimeActivities(hour:number,days:number):Motion[]{
  if(hour>=5&&hour<9)return ['stretch','hair','watch'];
  if(hour>=9&&hour<12)return ['note','read','hair'];
  if(hour>=12&&hour<14)return ['tea','sit','stretch'];
  if(hour>=14&&hour<17)return days>=30?['paint','watch','note']:['watch','note','tea'];
  if(hour>=17&&hour<20)return ['sunset','sit','watch'];
  if(hour>=20&&hour<22)return ['read','snuggle','tea'];
  return ['yawn','nap','sleep'];
}
function pickActivity(s:CompanionState,d:DailyState){
  const pool=daytimeActivities(new Date().getHours(),d.days);
  if(d.turn===1){
    pool.length=0;
    pool.push('groom','catstretch','paw','light','sleep','brush','tease','snuggle','chase');
    if(d.days>=60)pool.push('together');
    if(d.toy==='yarn')pool.unshift('light','light');
    if(d.toy==='wand')pool.unshift('tease','tease');
    if(d.toy==='box'||d.toy==='bed')pool.unshift('sleep','sleep');
  }
  const fresh=pool.filter(m=>!d.history.includes(m));
  const possible=fresh.length?fresh:pool.filter(m=>m!==d.history[d.history.length-1]);
  return possible[Math.floor(possible.length*rand(s))]??'watch';
}
export function advanceDaily(s:CompanionState,dt:number){
  const d=s.daily;if(!d)return;
  d.still=false;
  if(d.motion){
    d.elapsed+=dt;
    if(d.motion==='chase'&&s.action==='idle'&&d.elapsed>670+1300*d.chaseTurn&&d.chaseTurn<3){
      d.chaseTurn++;
      const direction=d.side*(d.chaseTurn%2?-1:1);
      headTo(s,direction>0?.73:.27,true);
    }
    if(d.elapsed>=d.length){
      if(cuddle(d.motion)&&s.kitten)leaveArms(s,s.kitten);
      restDaily(s);
    }
    return;
  }
  if(s.clock<d.next||s.action!=='idle'||s.kitten&&keeperWithKitten(s.kitten))return;
  if(d.turn===2){
    if(s.kitten)leaveArms(s,s.kitten);
    headTo(s,s.x>s.width*.5?.17+rand(s)*.24:.59+rand(s)*.24,false);
    d.next=s.clock+4600+rand(s)*3200;
  }else cueDaily(s,pickActivity(s,d));
  d.turn=(d.turn+1)%3;
}
/** Quantize decorative keyframes, not world position. */
export function poseTime(d:DailyState){
  if(d.still)return d.length*.52;
  return Math.floor(d.elapsed/80)*80;
}
