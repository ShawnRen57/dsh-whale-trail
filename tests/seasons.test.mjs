import test from 'node:test';
import assert from 'node:assert/strict';
import {skies,festivals,festivalToday,festivalClock,readSea,encodeSea,wallClock} from '../src/client/seasons.ts';
import {WEATHER_KINDS} from '../src/pixel/weather.ts';
import {cueMemory,lifeObservation} from '../src/client/memory-motion.ts';
import {createCompanion} from '../src/panorama/companion.ts';

test('all sky settings round trip, and unknown values are safe',()=>{
  assert.deepEqual(readSea(''),{weather:'auto',pure:false,seasonal:true});
  assert.equal(readSea('__proto__|x|bad').weather,'auto');
  assert.deepEqual(Object.keys(skies).sort(),['auto','off',...WEATHER_KINDS].sort());
  for(const weather of Object.keys(skies))for(const pure of [true,false])for(const seasonal of [true,false]){
    const config={weather,pure,seasonal};
    assert.deepEqual(readSea(encodeSea(config)),config);
  }
});
test('the festival boundary follows the badge time zone, including the lunar new year',()=>{
  const samples={'2026-12-22':'winter-solstice','2026-12-25':'christmas','2026-12-31':'countdown','2027-01-01':'new-year','2027-02-05':'new-year-eve','2027-02-06':'spring'};
  assert.equal(Object.keys(festivals).length,Object.keys(samples).length);
  for(const [day,kind] of Object.entries(samples)) {
    const at=new Date(day+'T00:00:00+08:00');
    assert.equal(festivalToday('Asia/Shanghai',at),kind);
    assert.notEqual(festivalToday('America/Los_Angeles',at),kind);
    assert.equal(wallClock('Asia/Shanghai',at).getHours(),0);
  }
  assert.equal(festivalToday('Asia/Shanghai',new Date('2027-02-07T00:00:00+08:00')),undefined);
});
test('the calendar clock stays live in the viewer and only an explicit demo loops',t=>{
  t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-31T11:00:00+08:00')});
  assert.equal(festivalClock('countdown',0,'Asia/Shanghai').getHours(),11);
  t.mock.timers.tick(1000);
  assert.equal(festivalClock('countdown',0,'Asia/Shanghai').getSeconds(),1);
  const demo=sec=>festivalClock('countdown',sec,'Asia/Shanghai',true);
  assert.equal(demo(0).getSeconds(),50);
  assert.equal(demo(10).getHours(),0);
  assert.deepEqual(demo(0),demo(26));
});
test('winter solstice and replay poses work with reduced motion on a separate keeper',()=>{
  const real=createCompanion(1200,780,91,true);
  const initial=structuredClone(real);
  for(const kind of ['life:held','winter-solstice']){
    const replay=structuredClone(real);
    cueMemory(replay,kind,true);
    assert.equal(lifeObservation(replay),'life:held');
  }
  assert.deepEqual(real,initial);
});
