import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {festivalGroup,festivalMemories,journalDay,readJournal,validObservation} from '../src/client/journal.ts';
import {rememberEncounter,rememberObservation} from '../src/client/encounters.ts';

const badge=(id,day,earned=false)=>({
  id:'festival.'+id+'.'+day.slice(0,4), family:'festival',festivalDate:day,threshold:Number(day.slice(0,4)),
  ...(earned?{achievedAt:Date.parse(day+'T11:00:00+08:00')}:{})
});

test('festival shelf uses profile civil time for today, missed stamps and prior seasons',()=>{
  const at=Date.parse('2026-12-31T16:15:00Z');
  const east=journalDay(at,'Asia/Shanghai'),west=journalDay(at,'America/Los_Angeles');
  assert.equal(east,'2027-01-01');
  assert.equal(west,'2026-12-31');
  const christmas=badge('christmas','2026-12-25');
  const newYear=badge('new-year','2027-01-01');
  assert.equal(festivalGroup(newYear,east),'today');
  assert.equal(festivalGroup(newYear,west),'upcoming');
  assert.equal(festivalGroup(christmas,east),'archive');
  assert.equal(festivalGroup(christmas,west),'missed');
  assert.equal(festivalGroup(badge('christmas','2026-12-25',true),east),'earned');
});

test('past badge awards and an active December 31 unlock holiday replays only in their own year',()=>{
  const owned=badge('christmas','2026-12-25',true);
  const report={earned:[owned],unearned:[badge('christmas','2027-12-25'),badge('winter-solstice','2026-12-22'),badge('laba','2027-01-15')],activeDates:['2026-12-31','2027-01-01']};
  const entries=festivalMemories(report,'2027-01-01');
  assert.deepEqual(entries.filter(e=>e.available).map(e=>e.id),['festival:countdown:2026','festival:christmas:2026']);
  assert.equal(entries.filter(e=>!e.available).length,3);
  assert.ok(entries.every(e=>validObservation(e.id)));
  assert.ok(!entries.some(e=>e.id.includes('laba')));
  assert.ok(!entries.some(e=>e.seenAt));
  assert.deepEqual(festivalMemories(undefined,'2026-12-31'),[]);
});

test('a legacy encounter retains its date-free state even after another sighting',()=>{
  const merged=readJournal('home,home,invalid',JSON.stringify({home:123,'life:held':99,'weather:aurora':37,'life:invalid':23,'unknown':42,'weather:snow':'bad'}));
  assert.deepEqual([...merged],[['home',null],['life:held',99],['weather:aurora',37]]);
  assert.deepEqual([...readJournal('home','{broken')],[['home',null]]);
  for(const id of ['festival:countdown:2026','weather:bloom','life:react','return'])assert.ok(validObservation(id));
  for(const id of ['festival:toString:2026','weather:clear','festival:spring:000','life:hello','unrelated'])assert.equal(validObservation(id),false);
});

test('observations are local per profile, retain only the first time and never rewrite v1',t=>{
  const dom=new JSDOM('',{url:'https://local.invalid'});
  globalThis.window=dom.window;
  t.after(()=>{delete globalThis.window;dom.window.close();});
  const storage=window.localStorage;
  const original='whale-trail.encounters.v1.r1',log='whale-trail.journal.v2.r1';
  storage.setItem(original,'home');
  let updates=0;
  window.addEventListener('whale-trail:encounters',()=>updates++);
  rememberEncounter('home','r1');rememberObservation('weather:clear','r1');
  assert.equal(storage.length,1);
  rememberEncounter('return','r1');
  rememberObservation('life:held','r1');
  rememberObservation('weather:aurora','r1');
  const initial=storage.getItem(log);
  assert.equal(updates,3);
  rememberEncounter('return','r1');rememberObservation('life:held','r1');
  assert.equal(updates,3);
  rememberObservation('weather:snow','r2');
  assert.equal(storage.getItem(log),initial);
  assert.equal(storage.getItem(original),'home');
  const records=JSON.parse(initial);
  assert.deepEqual(Object.keys(records),['return','life:held','weather:aurora']);
  assert.ok(Object.values(records).every(n=>Number.isSafeInteger(n)&&n>0));
  assert.deepEqual(Object.keys(JSON.parse(storage.getItem('whale-trail.journal.v2.r2'))),['weather:snow']);
});
