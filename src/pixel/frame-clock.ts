export interface RenderSettings {fps:30|60;lowPower:boolean}
export function readRenderSettings(raw:string):RenderSettings {
  let v:Partial<RenderSettings>|null=null;
  try{if(raw)v=JSON.parse(raw);}catch{/* Ignore damaged or pre-release settings. */}
  return {fps:v?.fps===30?30:60,lowPower:v?.lowPower===true};
}

// Reduce secondary effects and oversampling before sacrificing animation cadence.
const normal=[60,60,30,24] as const, standard=[30,30,24] as const, saver=[24,18] as const;
/**
 * One clock per mounted tank. Accumulate deadlines rather than dropping every other frame,
 * so non-integer rates work on both 60 and 120 Hz monitors. Measure whole seconds of actual
 * frames plus CPU time. One-off asset decode, screen resize and tab returns are not a reason
 * to keep the user at a lower rendering rate. No simulation tick runs for skipped frames.
 */
export function createFrameClock(crowd:number){
  let levels:readonly number[]=normal,level=0;
  let due=0, previous:number|undefined, since=0, frames=0,cost=0,heavy=0,light=0;
  let cooldown=0,justRecovered=0;
  function reset(){
    previous=undefined;due=since=frames=cost=heavy=light=0;
  }
  function set(settings:RenderSettings){
    const next=settings.lowPower?saver:settings.fps===60?normal:standard;
    if(next===levels)return;
    levels=next;level=cooldown=justRecovered=0;reset();
  }
  const fps=()=>levels[level]!;
  function step(now:number){
    const period=1000/fps();
    if(previous===undefined||now<previous||now-previous>350) {
      reset();since=previous=now;due=now+period;return 0;
    }
    if(now+.65<due)return;
    const elapsed=now-previous;
    previous=now;
    // Never submit a burst of catch-up paints after a dropped frame.
    due+=period*Math.max(1,1+Math.floor((now+.65-due)/period));
    return Math.min(100,elapsed);
  }
  function sample(now:number,cpuMs:number){
    const span=now-since;
    frames++;
    cost+=Math.max(0,Math.min(cpuMs,100));
    if(span<1000)return;
    const throughput=frames*1000/span;
    const average=cost/frames;
    const pressure=throughput<fps()*.79||average>1000/fps()*(crowd>=80?.66:.78);
    heavy=pressure?heavy+1:0;
    const canRecover=level>0&&throughput>fps()*.9&&average<1000/levels[level-1]!*.52;
    light=canRecover?light+1:0;
    if(heavy>=2&&level<levels.length-1) {
      level++;heavy=light=0;
      // Slow hardware/display that has already failed a recovery probe: retry less often.
      cooldown=now+(now<justRecovered?32000:6000);
      due=now+1000/fps();
    }else if(light>=6&&now>=cooldown){
      level--;light=heavy=0;
      justRecovered=now+5000;due=now+1000/fps();
    }
    since=now;cost=frames=0;
  }
  return {set,reset,step,sample,get fps(){return fps();},get economical(){return levels===saver||level>0;}};
}
