import {advanceDaily,restDaily,type DailyState} from './daily-motion.ts';
export {setDaily,cueDaily} from './daily-motion.ts';
import {advanceKitten,createKitten,keeperWithKitten,leaveArms,visitKeeper,type KittenState} from './kitten.ts';
export type CompanionAction='idle'|'walk'|'run'|'react';
export interface CompanionState {x:number;footY:number;height:number;halfWidth:number;width:number;targetX:number;vx:number;facing:1|-1;action:CompanionAction;actionMs:number;frame:number;stride?:number;clock:number;nextIdle:number;seed:number;kitten?:KittenState;daily?:DailyState;}
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
function random(s:CompanionState):number {s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
function geometry(s:CompanionState,width:number,height:number):void {
 const oldWidth=s.width;s.width=Math.max(1,width);s.height=Math.max(1,Math.min(320,height*.30));s.halfWidth=Math.min(s.width*.4,s.height*.38);s.footY=height*.965;
 if(oldWidth&&oldWidth!==s.width){s.x=s.x/oldWidth*s.width;s.targetX=s.targetX/oldWidth*s.width;}
 s.x=clamp(s.x,s.halfWidth,s.width-s.halfWidth);s.targetX=clamp(s.targetX,s.halfWidth,s.width-s.halfWidth);
}
export function createCompanion(width:number,height:number,seed=91,withKitten=false):CompanionState {
 const s:CompanionState={x:width*.86,footY:0,height:0,halfWidth:0,width,targetX:width*.86,vx:0,facing:1,action:'idle',actionMs:0,frame:0,clock:0,nextIdle:7200,seed};geometry(s,width,height);if(withKitten)s.kitten=createKitten(s);return s;
}
export function sendCompanion(s:CompanionState,x:number,action:'walk'|'run'='run'):void {restDaily(s);if(s.kitten)leaveArms(s,s.kitten);s.targetX=clamp(x,s.halfWidth,s.width-s.halfWidth);s.action=Math.abs(s.targetX-s.x)>3?action:'idle';s.actionMs=0;s.frame=0;s.stride=0;s.nextIdle=s.clock+9000;}
export function reactCompanion(s:CompanionState):void {restDaily(s);if(s.kitten)visitKeeper(s.kitten);s.action='react';s.actionMs=0;s.frame=0;s.vx=0;s.targetX=s.x;s.nextIdle=s.clock+9000;}
export function advanceCompanion(s:CompanionState,dtMs:number,width:number,height:number,reduced=false):CompanionState {
 geometry(s,width,height);if(reduced){if(s.daily)s.daily.still=true;s.vx=0;s.frame=0;if(s.kitten)advanceKitten(s,s.kitten,0,true);return s;}
 const dt=clamp(Number.isFinite(dtMs)?dtMs:0,0,100);s.clock+=dt;s.actionMs+=dt;
 if(s.action==='react'&&s.actionMs>=1250){s.action='idle';s.actionMs=0;}
 if(s.daily)advanceDaily(s,dt);
 else if(s.action==='idle'&&s.clock>=s.nextIdle&&!(s.kitten&&keeperWithKitten(s.kitten))){if(random(s)<.28)reactCompanion(s);else sendCompanion(s,s.width*(.08+random(s)*.84),'walk');s.nextIdle=s.clock+6000+random(s)*7000;}
 if(s.action==='walk'||s.action==='run'){
  const previous=s.x,run=s.action==='run';
  const delta=s.targetX-s.x,max=s.action==='run'?Math.max(130,Math.min(390,s.height*1.45)):Math.max(45,s.height*.45);
  const desired=Math.sign(delta)*Math.min(max,Math.abs(delta)*4);s.vx+=(desired-s.vx)*(1-Math.exp(-dt/90));const next=s.x+s.vx*dt/1000;
  if(Math.abs(delta)<3||Math.sign(s.targetX-next)!==Math.sign(delta)){s.x=s.targetX;s.vx=0;s.action='idle';s.actionMs=0;}else{s.x=clamp(next,s.halfWidth,s.width-s.halfWidth);if(Math.abs(s.vx)>3)s.facing=s.vx>0?1:-1;}
  // Four registered frames per stride. Use ground distance so the boots slow
  // with the actor and settle flat on approach, including a mid-run reversal.
  const step=Math.max(96,s.height)*(run?.145:.072);
  const beats=Math.min(.012*dt,Math.abs(s.x-previous)/step);
  s.stride=s.action==='idle'?0:((s.stride??0)+beats)%4;
 }else {s.vx=0;s.stride=0;}
 const rate=s.action==='run'?12:s.action==='walk'?7:s.action==='react'?5:2;s.frame=Math.floor(s.actionMs/1000*rate)%6;if(s.kitten)advanceKitten(s,s.kitten,dt,false);return s;
}
