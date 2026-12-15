import test from 'node:test';
import assert from 'node:assert/strict';
import {createWeather, resolveWeather, WEATHER_KINDS, currentAt} from '../src/pixel/weather.ts';
import {makeWake, recordWake} from '../src/pixel/weather-art.ts';
import {createEcosystem} from '../src/pixel/ecosystem.ts';
import {CHAPTERS} from '../src/collection.ts';

const all=CHAPTERS.flatMap(c=>c.rewards);

function brush(){
  let count=0,stack=0;
  const gradient={addColorStop(){}};
  return {
    get count(){return count;},get stack(){return stack;},
    save(){stack++},restore(){stack--},
    fillRect(x,y,w,h){
      assert.ok(Number.isFinite(x+y+w+h));
      assert.ok(this.globalAlpha>=0&&this.globalAlpha<=1);
      count++;
    },
    createLinearGradient(){return gradient;},createRadialGradient(){return gradient;}
  };
}

test('the local sky is stable in twenty-minute windows with seasonal and night-only wonders',()=>{
  const states=new Set();
  for(let d=0;d<365;d++)for(let i=0;i<72;i++){
    const instant=new Date(2027,0,1+d,0,20*i);
    const mode=resolveWeather('auto',instant);
    states.add(mode);
    instant.setMinutes(instant.getMinutes()+19,59,900);
    assert.equal(resolveWeather('auto',instant),mode);
    if(mode==='snow')assert.ok([11,0,1].includes(instant.getMonth()));
    if(['aurora','meteor','whales','plankton'].includes(mode)){
      assert.ok(instant.getHours()>=19||instant.getHours()<5);
      assert.notEqual(resolveWeather('auto',instant,'day'),mode);
      assert.equal(resolveWeather('auto',instant,'night'),mode);
    }
  }
  assert.deepEqual(states,new Set(WEATHER_KINDS));
  for(const mode of ['off',...WEATHER_KINDS])
    assert.equal(resolveWeather(mode,new Date(2027,5,1,11,7),'day'),mode);
});

test('sky layers stay bounded at full capacity and do not move anchored animals or corrupt simulation poses',()=>{
  for(const aspect of [.48,1.68,3.3]){
    const m=createEcosystem(all,100);m.reframe(aspect);
    const before=m.residents.map(p=>[p.x,p.y,p.phase,p.facing,p.tilt]);
    for(const k of WEATHER_KINDS){
      const sky=createWeather({hidden:false},{weather:k},m.residents);
      const ctx=brush();
      sky.back(ctx,Math.round(480*aspect),480,'night');
      sky.front(ctx,Math.round(480*aspect),480);
      assert.equal(sky.kind,k);
      assert.equal(ctx.stack,0);
      assert.ok(ctx.count>0 && ctx.count<1800,k+' exceeded layer budget');
      for(const p of m.residents){
        const drift=sky.pose(p,aspect);
        if(p.anchored){assert.equal(drift,undefined);continue;}
        assert.ok(Math.abs(drift.x)<=.095&&Math.abs(drift.y)<=.10&&Math.abs(drift.bank)<.08);
        assert.ok(p.x+drift.x>=0&&p.x+drift.x<=1 && p.y+drift.y>=0&&p.y+drift.y<=.93,p.kind);
      }
      sky.dispose();
    }
    assert.deepEqual(m.residents.map(p=>[p.x,p.y,p.phase,p.facing,p.tilt]),before);
  }
});

test('rain sends small swimmers toward shelter and feeding takes priority; glowing trails reuse fixed storage',()=>{
  const m=createEcosystem(all,50);
  const fish={...m.residents.find(p=>p.kind==='clownfish'),x:.24,y:.32};
  const drift={x:0,y:0,bank:0};
  currentAt(drift,'rain',fish,2,1.68,1,1);
  assert.ok(drift.x<0&&drift.y>.02);
  const rain=createWeather({hidden:false},{weather:'rain'},[fish]);
  rain.back(brush(),800,500,'day');
  for(let i=0;i<20;i++)rain.advance(.1,.1*i);
  assert.ok(Math.abs(rain.pose(fish,1.6).y)<.001);
  rain.dispose();
  const trails=makeWake(m.residents);
  assert.equal(trails.length,14);
  for(let i=0;i<500;i++)recordWake(trails,900,500,i/10);
  assert.ok(trails.every(t=>t.length===18&&t.cursor<18&&t.x.every(Number.isFinite)));
});

test('no discoveries in a hidden scene, replay or disabled sky; one discovery after four visible seconds',()=>{
  const events=[],ctx=brush(),doc={hidden:true};
  const options={weather:'meteor',onWeather:id=>events.push(id)};
  const sky=createWeather(doc,options,[]);
  sky.back(ctx,800,500,'night');
  for(let i=0;i<50;i++)sky.advance(.1,9);
  sky.back(ctx,800,500,'night');
  doc.hidden=false;
  for(let i=0;i<39;i++)sky.advance(.1,9);
  sky.back(ctx,800,500,'night');assert.equal(events.length,0);
  sky.advance(.1,9);sky.back(ctx,800,500,'night');sky.back(ctx,800,500,'night');
  assert.deepEqual(events,['meteor']);sky.dispose();
  for(const o of [{...options,replay:'home'},{...options,weather:'off'}]){
    const replay=createWeather(doc,o,[]),trial=brush();
    replay.back(trial,800,500,'day');
    for(let i=0;i<50;i++)replay.advance(.1,9);
    replay.back(trial,800,500,'day');replay.front(trial,800,500);
    assert.equal(trial.count,0);replay.dispose();
  }
  assert.deepEqual(events,['meteor']);
});

test('still water uses one removable timer and checks visibility again before credit',()=>{
  const events=[],timers=new Map();let shown=true;
  const doc={hidden:false,defaultView:{
    setTimeout(fn,delay){assert.equal(delay,4000);timers.set(1,fn);return 1;},
    clearTimeout(id){timers.delete(id);}
  }};
  const opts={weather:'snow',isVisible:()=>shown,reducedMotion:true,onWeather:id=>events.push(id)};
  const a=createWeather(doc,opts,[]);
  a.back(brush(),800,500,'day');
  a.dispose();assert.equal(timers.size,0);
  const b=createWeather(doc,opts,[]);
  b.back(brush(),800,500,'day');
  shown=false;timers.get(1)();assert.deepEqual(events,[]);
  shown=true;b.back(brush(),800,500,'day');timers.get(1)();
  assert.deepEqual(events,['snow']);b.dispose();
});

test('covering a still aquarium cancels its pending observation even when visible again at the original deadline',t=>{
  t.mock.timers.enable({apis:['setTimeout']});
  const doc={hidden:false,defaultView:{setTimeout,clearTimeout}};
  const events=[];
  let visible=true;
  const sky=createWeather(doc,{weather:'snow',reducedMotion:true,isVisible:()=>visible,onWeather:id=>events.push(id)},[]);
  const show=()=>sky.back(brush(),800,500,'day');
  show();
  t.mock.timers.tick(200);
  visible=false;
  sky.suspend();
  t.mock.timers.tick(3600);
  visible=true;
  show();
  t.mock.timers.tick(200);
  assert.deepEqual(events,[]);
  show(); // an ordinary resize does not reset visible observation time
  t.mock.timers.tick(3799);
  assert.deepEqual(events,[]);
  t.mock.timers.tick(1);
  assert.deepEqual(events,['snow']);
  sky.dispose();
});

test('automatic changes dissolve for five seconds before the new observation can be credited',()=>{
  const RealDate=Date;
  let stamp=new RealDate(2026,11,20,1).valueOf();
  const first=resolveWeather('auto',new RealDate(stamp),'night');
  const doc={hidden:false};
  const seen=[],ctx=brush();
  const sky=createWeather(doc,{weather:'auto',onWeather:id=>seen.push(id)},[]);
  try{
    globalThis.Date=class extends RealDate {
      constructor(){super(stamp);}
      static now(){return stamp;}
    };
    sky.back(ctx,820,540,'night');
    assert.equal(sky.kind,first);
    let next=first;
    for(let i=0;i<144&&next===first;i++){
      stamp+=1200000;
      next=resolveWeather('auto',new RealDate(stamp),'night');
    }
    assert.notEqual(first,next);
    sky.back(ctx,820,540,'night');
    assert.equal(sky.kind,next);
    for(let i=0;i<87;i++)sky.advance(.1,99);
    sky.back(ctx,820,540,'night');assert.deepEqual(seen,[]);
    for(let i=0;i<5;i++)sky.advance(.1,99);
    sky.back(ctx,820,540,'night');assert.deepEqual(seen,[next]);
  }finally{
    globalThis.Date=RealDate;
    sky.dispose();
  }
});

test('low power simplifies weather layers without altering weather conditions or cruise speed',()=>{
  for(const weather of WEATHER_KINDS){
    const draws=[false,true].map(economical=>{
      const sky=createWeather({hidden:false},{weather,economical},[]);
      const ctx=brush();
      sky.back(ctx,840,480,'night');
      sky.front(ctx,840,480);
      assert.equal(sky.kind,weather);
      assert.ok(weather==='clear'?sky.pace>1:weather==='overcast'?sky.pace<1:sky.pace===1);
      assert.equal(ctx.stack,0);
      sky.dispose();
      return ctx.count;
    });
    assert.ok(draws[1]>0);
    if(weather!=='overcast')assert.ok(draws[1]<draws[0],weather);
  }
});
