import type {Inhabitant} from './ecosystem.ts';
import type {PixelTankOptions} from './encounters.ts';
import {bloomCentre, paintSky, paintWake, paintSnow, makeWake, recordWake} from './weather-art.ts';

export const WEATHER_KINDS=['clear','overcast','rain','snow','aurora','meteor','plankton','bloom','whales'] as const;
export type WeatherKind=(typeof WEATHER_KINDS)[number];
export type WeatherMode=WeatherKind|'auto'|'off';
type Sky=Exclude<WeatherMode,'auto'>;
type Context=CanvasRenderingContext2D;
const clamp=(x:number)=>Math.min(1,Math.max(0,x));
const ease=(x:number)=>{x=clamp(x);return x*x*(3-2*x);};

/** Local civil slots make a view reproducible after re-opening or changing the aquarium.
 * A fixed lighting preset is also a way of revisiting the night sky in daylight. */
export function resolveWeather(mode:WeatherMode,now:Date,period?:string):Sky {
  if(mode!=='auto')return mode;
  const h=now.getHours(),month=now.getMonth();
  const night=period&&period!=='auto'?period==='night':h>=19||h<5;
  const cold=month===11||month<2;
  const warm=month>=4&&month<9;
  // Mixing civil fields rather than UTC seconds keeps all clients on the same local date
  // in sync, including after a host restart or a daylight-saving offset change.
  let seed=(((now.getFullYear()*12+month)*31+now.getDate())*24+h)*3+Math.floor(now.getMinutes()/20);
  seed=Math.imul(seed^(seed>>>16),0x7feb352d);
  seed=Math.imul(seed^(seed>>>15),0x846ca68b);
  const chance=((seed^(seed>>>16))>>>0)/4294967296;
  if(night){
    if(chance<.035)return 'whales';
    if(chance<.105)return 'meteor';
    if(chance<(cold?.215:.154))return 'aurora';
    if(chance<(cold?.27:warm?.306:.238))return 'plankton';
  }
  if(chance>=.31&&chance<(warm?.395:.352))return 'bloom';
  if(cold&&chance>=.36&&chance<.52)return 'snow';
  if(chance>=.52&&chance<(warm?.70:.64))return 'rain';
  if(chance>=.70&&chance<.865)return 'overcast';
  return 'clear';
}


type Drift={x:number;y:number;bank:number};
/** Offset the swimming lane, never the saved simulation state. The observer's click and
 * scripted encounters take priority over the current. The linear part of the displacement
 * is bounded so that a fish doesn't reverse direction while still facing forwards. */
export function currentAt(out:Drift,kind:Sky,p:Inhabitant,t:number,aspect:number,strength:number,seed:number) {
  if(!strength||p.anchored||kind==='off'||p.kind==='oarfish'||p.kind==='seahorse'||p.kind==='razorfish')return;
  const fine=1-ease((p.width-.062)/.105);
  const x=p.x,y=p.y;
  const pulse=t*.73+seed;
  let dx=0,dy=0,bank=0;
  switch(kind) {
    case 'clear':
      dy=-(.008+.011*fine)*(.56+.44*Math.sin(pulse*.7));
      bank=-.027*Math.cos(pulse*.7);break;
    case 'overcast':
      dy=.024*fine+.011*Math.sin(t*.35+seed);
      bank=.023*Math.cos(t*.35+seed);break;
    case 'rain':{
      // Draw small schools down and outwards towards the two reef shoulders.
      const dip=.82+.18*Math.sin(pulse*1.3);
      dx=.063*fine*Math.tanh((x-.5)*6)*dip;
      dy=(.026+.18*fine*(.81-y))*dip;
      bank=.051*fine*Math.cos(pulse*1.3);break;
    }
    case 'snow':
      dx=.012*Math.sin(t*.43+seed);dy=.031*fine+.007*Math.cos(t*.38+seed);break;
    case 'aurora':
      dy=-.045*(1-fine)*(.72+.28*Math.cos(t*.51+seed));
      bank=.035*(1-fine)*Math.sin(t*.51+seed);break;
    case 'meteor':
      dy=-.014*(1+Math.cos(pulse*.92));bank=.031*Math.sin(pulse*.92);break;
    case 'plankton':
      dy=.012*Math.sin(pulse*1.3);bank=.044*Math.cos(pulse*1.3);break;
    case 'bloom':{
      // Feeding clouds drift. A soft cross-over between them avoids a hard turn at x=.5.
      const side=ease((x-.31)/.38);
      const left=bloomCentre(t,1),right=bloomCentre(t,-1);
      const pullX=left.x+(right.x-left.x)*side-x;
      const pullY=left.y+(right.y-left.y)*side-y;
      const appetite=fine*(.32+.13*Math.sin(pulse));
      dx=pullX*aspect*appetite;dy=pullY*appetite;bank=.058*Math.cos(pulse)*fine;break;
    }
    case 'whales':
      dy=.054*fine*(1-ease((y-.23)/.16))+.011*Math.sin(t*.65+seed);
      bank=.028*Math.cos(t*.65+seed);break;
  }
  const edgeX=ease(Math.min(x,1-x)/.18),edgeY=ease(Math.min(y,.93-y)/.16);
  out.x+=Math.min(.095,Math.max(-.095,dx/aspect))*edgeX*strength;
  out.y+=Math.min(.10,Math.max(-.10,dy))*edgeY*strength;
  out.bank+=bank*p.facing*strength;
}

const DISSOLVE=5;
export const OBSERVE_SECONDS=4;
export function createWeather(doc:Document,opts:PixelTankOptions,fish:readonly Inhabitant[],
  projectedWidth?:(p:Inhabitant,w:number,h:number)=>number) {
  const mode=opts.replay?'off':opts.weather??'off';
  const canSee=()=>!doc.hidden&&(opts.isVisible?.()??true);
  const memory=new Set<WeatherKind>();
  let clock=-1, t=0, fade=1, shown=0, settled=1;
  let current:Sky='off',old:Sky='off';
  let wake:ReturnType<typeof makeWake>|undefined;
  let nextTrace=0;
  let timer:number|undefined;
  const seeds=new Map<Inhabitant,number>();
  for(const [i,p] of fish.entries())seeds.set(p,(i+1)*2.39996);
  function clearTimer(){
    if(timer!==undefined)doc.defaultView?.clearTimeout(timer);
    timer=undefined;
  }
  function notice() {
    if(current==='off'||!opts.onWeather||memory.has(current)||!canSee())return;
    memory.add(current);opts.onWeather(current);
  }
  function change(next:Sky,initial:boolean) {
    clearTimer();
    old=current;current=next;
    shown=0;fade=initial||opts.reducedMotion?1:0;
    if(current==='plankton'&&!wake)wake=makeWake(fish);
  }
  const drift={x:0,y:0,bank:0};
  /** Borrow a single scratch vector for the current draw. */
  function pose(p:Inhabitant,aspect:number){
    if(mode==='off'||p.anchored||'targetX' in p)return;
    drift.x=drift.y=drift.bank=0;
    const seed=seeds.get(p)??0;
    if(fade<1)currentAt(drift,old,p,t,aspect,settled*(1-ease(fade)),seed);
    currentAt(drift,current,p,t,aspect,settled*ease(fade),seed);
    return drift;
  }
  return {
    get kind(){return current;},
    get pace(){
      // Only schools cruising freely follow the sky. Feeding and scripted close-ups retain
      // their original cadence. A change of sun exposure dissolves with the cloud cover.
      const speed=(k:Sky)=>k==='clear'?.08:k==='overcast'?-.145:0;
      return 1+settled*(speed(old)*(1-ease(fade))+speed(current)*ease(fade));
    },
    // Modal coverage and page hiding stop draws, but a pending wall-clock timer
    // would otherwise keep running. A visible draw starts a fresh observation.
    suspend:clearTimer,
    advance(s:number,foodAge:number) {
      if(mode==='off'||s<=0||!canSee()||opts.reducedMotion)return;
      if(timer!==undefined)clearTimer();
      const dt=Math.min(.1,s);
      t+=dt;
      fade=Math.min(1,fade+dt/DISSOLVE);
      if(fade===1&&current!=='plankton')wake=undefined;
      settled+=(ease((foodAge-3.9)/1.8)-settled)*(1-Math.exp(-dt*7));
      if(fade===1)shown+=dt;
    },
    back(ctx:Context,w:number,h:number,period:string) {
      if(mode==='off')return;
      if(timer!==undefined&&(!opts.reducedMotion||!canSee()))clearTimer();
      const slot=mode==='auto'?Math.floor(Date.now()/60_000):0;
      if(slot!==clock){
        const next=resolveWeather(mode,new Date(),period);
        if(current!==next)change(next,clock<0);
        clock=slot;
      }
      if(opts.reducedMotion){
        fade=1;
        if(current!=='plankton')wake=undefined;
      }
      if(opts.onWeather&&current!=='off'&&!memory.has(current)){
        if(shown>=OBSERVE_SECONDS-.00001)notice();
        else if(opts.reducedMotion&&timer===undefined&&canSee()){
          // A still scene has no animation clock; sample once, never register a frame loop.
          timer=doc.defaultView?.setTimeout(()=>{timer=undefined;notice();},OBSERVE_SECONDS*1000);
        }
      }
      const water=Math.round(.93*h);
      if(fade<1)paintSky(ctx,w,water,t,old,1-ease(fade),opts.economical);
      paintSky(ctx,w,water,t,current,ease(fade),opts.economical);
      if(wake){
        if(t>=nextTrace){recordWake(wake,w,h,t,projectedWidth,pose);nextTrace=t+(opts.economical?.104:.068);}
        paintWake(ctx,w,h,t,wake,current==='plankton'?ease(fade):1-ease(fade),opts.economical);
      }
    },
    pose,
    front(ctx:Context,w:number,h:number) {
      if(current==='snow'||old==='snow'&&fade<1)paintSnow(ctx,w,Math.round(.93*h),t,current==='snow'?ease(fade):1-ease(fade),opts.economical);
    },
    dispose(){clearTimer();wake=undefined;seeds.clear();}
  };
}
