import test from 'node:test';
import assert from 'node:assert/strict';
import {compileWorkYear,daysLeftInYear,readWorkClock,validSchedule,timeLeft} from '../src/work-clock.ts';
const standard={start:'09:00',end:'18:00',breakStart:'12:00',breakEnd:'13:00',annual:260000,weekdays:[1,2,3,4,5],extraWork:[],extraRest:[]};
const date=(y,m,d,h=0,min=0)=>new Date(y,m-1,d,h,min);
test('paid minutes freeze during breaks and after work; countdown uses shift end',()=>{
 const w=compileWorkYear(standard,2026),v=(h,m)=>readWorkClock(w,date(2026,11,30,h,m));
 assert.equal(v(8,30).state,'before');assert.equal(v(8,30).today,0);
 assert.equal(v(12,0).today,v(12,59).today);assert.equal(timeLeft(v(12,30).remaining),'05:30:00');
 assert.equal(v(18,0).state,'finished');assert.equal(v(19,0).today,v(18,0).today);
 assert.equal(readWorkClock(w,date(2026,11,29,15)).state,'rest');
 assert.equal(Math.round(readWorkClock(w,date(2026,12,31,23,59)).year),260000);
});
test('custom working Saturday, day off override, single rest day and overnight year boundary',()=>{
 const shift={...standard,start:'22:00',end:'06:00',breakStart:'02:00',breakEnd:'03:00',weekdays:[1,2,3,4,5,6],extraWork:['2027-01-03'],extraRest:['2027-01-02']};
 const w=compileWorkYear(shift,2027),v=(d,h)=>readWorkClock(w,date(2027,1,d,h));
 assert.equal(timeLeft(v(1,4).remaining),'02:00:00');assert.equal(v(1,4).today,v(1,4).year);assert.ok(v(1,4).today>0);
 assert.equal(v(2,23).state,'finished');assert.equal(v(3,23).state,'working');assert.equal(v(3,20).state,'before');
 assert.ok(!validSchedule({...standard,extraRest:['2026-02-30']}));
 assert.ok(!validSchedule({...standard,extraWork:['2026-01-02'],extraRest:['2026-01-02']}));
 assert.ok(!validSchedule({...standard,breakStart:'18:00'}));assert.ok(!validSchedule({...standard,weekdays:[]}));
});

test('year countdown excludes today and follows local calendar dates across year, leap day and DST boundaries',()=>{
 const oldZone=process.env.TZ;
 try {
  process.env.TZ='America/New_York';
  assert.equal(daysLeftInYear(date(2027,12,31,23,59)),0);
  assert.equal(daysLeftInYear(date(2028,1,1)),365);
  assert.equal(daysLeftInYear(date(2029,1,1)),364);
  assert.equal(daysLeftInYear(date(2028,2,28))-daysLeftInYear(date(2028,3,1)),2);
  assert.equal(daysLeftInYear(date(2026,3,8))-daysLeftInYear(date(2026,3,9)),1);
  assert.equal(daysLeftInYear(date(2026,11,1))-daysLeftInYear(date(2026,11,2)),1);
  assert.equal(daysLeftInYear(new Date('2028-01-01T02:00:00Z')),0);
  process.env.TZ='Asia/Shanghai';
  assert.equal(daysLeftInYear(new Date('2028-01-01T02:00:00Z')),365);
 } finally {
  if(oldZone===undefined)delete process.env.TZ;else process.env.TZ=oldZone;
 }
});
