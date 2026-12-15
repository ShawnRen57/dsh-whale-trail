import test from 'node:test';
import assert from 'node:assert/strict';
import {createFrameClock,readRenderSettings} from '../src/pixel/frame-clock.ts';

test('saved frame limits are local and robust to malformed values',()=>{
  for(const v of ['','{}','null','nope','{"lowPower":"true","fps":"30"}','{"fps":0}']) {
    assert.deepEqual(readRenderSettings(v),{fps:60,lowPower:false});
  }
  assert.deepEqual(readRenderSettings('{"fps":30,"lowPower":true,"unknown":1}'),{fps:30,lowPower:true});
});

function loop(clock,hz=120) {
  let tick=0;
  return (seconds,cost=2)=>{
    let frames=0,elapsed=0;
    for(let i=0;i<seconds*hz;i++){
      const now=tick++*1000/hz;
      const ms=clock.step(now);
      if(ms===undefined)continue;
      frames++;elapsed+=ms;clock.sample(now,cost);
    }
    return {frames,elapsed};
  };
}
test('presentation rate caps track a 60/90/120/144 Hz panel without drifting or slowing simulation',()=>{
  for(const hz of [60,90,120,144])for(const target of [60,30,24]){
    const clock=createFrameClock(160);
    clock.set({fps:target===24?60:target,lowPower:target===24});
    const {frames,elapsed}=loop(clock,hz)(30);
    assert.equal(frames,target*30);
    assert.ok(Math.abs(elapsed-30000)<55);
    assert.equal(clock.fps,target);
  }
});
test('a busy full exhibit degrades only after sustained load and recovers without exceeding selected FPS',()=>{
  for(const [fps,lowPower,lowest] of [[60,false,24],[30,false,24],[60,true,18]]){
    const clock=createFrameClock(160);
    const run=loop(clock);
    clock.set({fps,lowPower});
    run(1,85);run(3);
    assert.equal(clock.fps,lowPower?24:fps);
    run(9,40);
    assert.equal(clock.fps,lowest);
    assert.equal(clock.economical,true);
    // Normal re-renders do not reset the live quality tier.
    clock.set({fps,lowPower});
    assert.equal(clock.fps,lowest);
    run(24);
    assert.equal(clock.fps,lowPower?24:fps);
    assert.equal(clock.economical,lowPower);
  }
});
test('no catch-up paints on hide, timer reset or return from suspension',()=>{
  const clock=createFrameClock(30);
  assert.equal(clock.step(0),0);
  assert.equal(clock.step(9),undefined);
  assert.equal(clock.step(8000),0);
  assert.equal(clock.step(8001),undefined);
  assert.equal(clock.step(8017),17);
  clock.reset();assert.equal(clock.step(70500),0);
  assert.equal(clock.step(5),0);
});

test('backing storage follows display density and saves fill rate without losing CSS pixels on desktop',async()=>{
  const {outputSize}=await import('../src/pixel/light-ink.ts');
  assert.deepEqual(outputSize(1280,800,2,1,false),{width:2560,height:1600});
  assert.deepEqual(outputSize(1280,800,2,1,true),{width:1280,height:800});
  for(const light of [false,true])for(const [w,h] of [[350,890],[701,551],[4096,2160],[1270,312]]){
    const size=outputSize(w,h,3,1,light);
    assert.ok(size.width*size.height<=(light?1920*1200:2048*2048));
    assert.ok(size.width<=4096&&size.height<=4096);
    assert.ok(Math.abs(size.width/size.height/(w/h)-1)<.01);
  }
});
