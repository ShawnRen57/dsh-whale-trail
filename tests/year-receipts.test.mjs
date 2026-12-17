import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {Engine} from '../src/engine.ts';
import {BackupStore} from '../src/backup-store.ts';
import {makeInsight} from '../src/year-insights.ts';

const now=Date.UTC(2026,11,17,6),start=Date.UTC(2026,0,21,5);
const payload=text=>JSON.parse(JSON.parse(text).payload);
const pack=data=>{
 const value=JSON.stringify(data);
 return JSON.stringify({format:'dshbadge',payload:value,checksum:createHash('sha256').update(value).digest('hex')});
};
const awards=e=>e.view().earned.filter(b=>b.family==='mbti').map(b=>[b.id,b.achievedAt]);
function devices(t){
 const dir=mkdtempSync(join(tmpdir(),'whale-annual-stamps-'));
 const clock={now},opened=[];
 const open=name=>{
  const e=new Engine(join(dir,name,'ledger.sqlite'),{profileId:'one',timezone:'Asia/Shanghai',now:()=>clock.now});
  opened.push(e);return e;
 };
 t.after(()=>{for(const e of opened)if(e.db.isOpen)e.close();rmSync(dir,{recursive:true,force:true});});
 return {open,clock,a:open('a'),b:open('b')};
}
function thread(n,at=start,tool){
 const events=[];
 const push=(type,data)=>events.push({seq:events.length,type,time:at+events.length,data});
 for(let turn=0;turn<n;turn++){
  push('turn/start',{turn});
  push('user/message',{source:{kind:'user'},content:'private-input'});
  if(tool){
   const callId='call-'+turn;
   push('tool/call',{turn,step:0,name:tool,callId});
   push('tool/result',{turn,step:0,message:{role:'tool',toolCallId:callId,source:{kind:'tool',callId},isError:false}});
  }
  push('assistant/message',{turn,message:{content:'private-result'},usage:{totalTokens:10}});
  push('turn/end',{turn,reason:{kind:'completed'}});
 }
 return events;
}

test('only opening a qualified local review reveals a stamp, never the gallery or a requested type',t=>{
 const {a,open,clock}=devices(t);
 a.ingest('thread',thread(2));
 assert.equal(a.revealPersona(2026),false);
 a.ingest('thread',thread(3));
 const view=a.view(),badge=view.unearned.find(b=>b.id==='mbti.isfj');
 assert.equal(badge.value,'ISFJ');
 assert.match(badge.how,/3.*ISFJ/);
 assert.equal(view.unearned.filter(b=>b.family==='mbti').length,16);
 assert.equal(makeInsight(view.years[0]).code,'ISFJ');
 const before=payload(a.verifiedExport());
 assert.equal(before.schema,6);
 // The v3.4.0 release catalog identity remains readable before the first reveal.
 assert.equal(before.artworkCatalogHash,'d1ca76095319857cda3b4bccd4e3b415399688c53a9ffaea0298a9ef7c7df769');
 assert.deepEqual(awards(a),[]);
 for(const invalid of [2027,2025,2026.5,NaN,Infinity,'2026','INTJ',null,{}])assert.equal(a.revealPersona(invalid),false);
 assert.equal(a.revealPersona(2026,'INTJ'),true);
 assert.deepEqual(awards(a),[['mbti.isfj',now]]);
 assert.equal(a.view().earned[0].id,'mbti.isfj');
 assert.equal(a.view().unearned.filter(b=>b.family==='mbti').length,15);
 assert.ok(a.view().years[0].badgeIds.includes('mbti.isfj'));
 clock.now+=90000;
 assert.equal(a.revealPersona(2026),false);
 a.close();
 const reopened=open('a');
 assert.deepEqual(awards(reopened),[['mbti.isfj',now]]);
 assert.equal(reopened.revealPersona(2026),false);
});

test('past reviews earn today, local year boundaries apply and the same type is collected just once',t=>{
 const {a,clock}=devices(t);
 a.ingest('dec',thread(3,Date.UTC(2025,11,31,15,59)));
 a.ingest('jan',thread(3,Date.UTC(2025,11,31,16,0)));
 a.ingest('next',thread(3,Date.UTC(2026,11,31,16,0)));
 assert.equal(a.revealPersona(2027),false);
 assert.equal(a.revealPersona(2025),true);
 assert.ok(a.view().years.find(y=>y.year===2026).badgeIds.includes('mbti.isfj'));
 assert.ok(!a.view().years.find(y=>y.year===2025).badgeIds.includes('mbti.isfj'));
 clock.now+=500;
 assert.equal(a.revealPersona(2026),false);
 assert.deepEqual(awards(a),[['mbti.isfj',now]]);
 assert.equal(payload(a.verifiedExport()).personas[0].year,2025);
});

test('a correction cannot reveal from unfinished, imported, inherited, child or future-only evidence',t=>{
 const {a,clock}=devices(t);
 a.ingest('child',thread(4),{origin:'subagent',parentSession:'master'});
 a.ingest('copy',thread(4),{inheritedEventCount:16});
 a.ingest('started',thread(1).slice(0,-1));
 const imported=thread(3);
 for(const e of imported)if(e.type==='assistant/message')e.data.message.source={kind:'model',provider:'deepseek-chat-export'};
 a.ingest('imported',imported);
 a.ingest('fast',thread(3,now+1000));
 assert.equal(a.revealPersona(2026),false);
 clock.now+=3000;
 assert.equal(a.revealPersona(2026),true);
 assert.deepEqual(awards(a),[['mbti.isfj',clock.now]]);
 assert.doesNotThrow(()=>a.verifiedExport());
});

test('replaying a changed year, both merge orders and a clean restore retain each first reveal',t=>{
 const {a,b,clock,open}=devices(t);
 a.ingest('thread',thread(3));
 assert.equal(a.revealPersona(2026),true);
 const first=a.verifiedExport();
 a.ingest('thread',thread(4));
 assert.deepEqual(awards(a),[['mbti.isfj',now]]);
 clock.now+=7500;
 assert.equal(a.revealPersona(2026),true);
 assert.deepEqual(awards(a),[['mbti.infj',clock.now],['mbti.isfj',now]]);
 const fromA=a.verifiedExport();
 b.ingest('b',thread(3,start-60_000,'read'));
 b.recordSightings({home:10});
 assert.equal(b.revealPersona(2026),true);
 const fromB=b.verifiedExport();
 assert.deepEqual(awards(b),[['mbti.intj',now+7500]]);
 const before=b.export();
 assert.deepEqual(b.inspect(fromA).addedBadges.filter(id=>id.startsWith('mbti.')),['mbti.infj','mbti.isfj']);
 assert.equal(b.export(),before);
 for(const text of [first,fromA,fromA])b.import(text);
 a.import(fromB);
 const all=[['mbti.infj',now+7500],['mbti.intj',now+7500],['mbti.isfj',now]];
 for(const e of [a,b]){
  assert.deepEqual(awards(e),all);
  assert.deepEqual(e.observations(),{home:10});
  const file=e.verifiedExport(),data=payload(file);
  assert.equal(data.personas.length,3);
  assert.equal(data.rulesVersion,6);
  assert.equal(data.schema,8);
  assert.doesNotMatch(file,/private-input|private-result/);
 }
 const c=open('c');
 c.import(a.verifiedExport());c.import(b.verifiedExport());
 assert.deepEqual(awards(c),all);
 assert.deepEqual(c.view().metrics,a.view().metrics);
 const store=new BackupStore(c,()=>clock.now);
 assert.equal(store.daily(),true);
 const checkpoint=store.read(store.list()[0].id);
 const fresh=open('restored');fresh.import(checkpoint);
 assert.deepEqual(awards(fresh),all);
 assert.equal(fresh.inspect(checkpoint).addedBadges.length,0);
});

test('the initial receipt wins across devices even with a later import, and old proofs stay readable',t=>{
 const {a,b,clock}=devices(t);
 a.ingest('one',thread(3));b.ingest('two',thread(3));
 const old=a.verifiedExport();
 a.revealPersona(2026);
 clock.now+=200;
 b.revealPersona(2026);
 const left=a.verifiedExport(),right=b.verifiedExport();
 a.import(right);b.import(left);
 for(const e of [a,b]){
  e.import(old);
  assert.deepEqual(awards(e),[['mbti.isfj',now]]);
  assert.equal(payload(e.verifiedExport()).personas[0].time,now);
 }
});

test('a re-signed cache, duplicate, timestamp, receipt or unverified event cannot grant a type',t=>{
 const {a,b}=devices(t);
 a.ingest('thread',thread(3,start,'read'));
 const legacy=payload(a.verifiedExport());
 legacy.awards.push({id:'mbti.intj',time:now});
 assert.throws(()=>b.import(pack(legacy)));
 assert.equal(a.revealPersona(2026),true);
 const valid=a.verifiedExport(),before=b.export();
 const change=(p,values)=>{
  Object.assign(p.awards.find(b=>b.id==='mbti.intj'),values);
  Object.assign(p.personas[0],values);
 };
 for(const mutate of [
  p=>p.awards.push({id:'mbti.isfj',time:now}),
  p=>p.personas.push(p.personas[0]),
  p=>p.personas[0].year=2025,
  p=>p.personas[0].time--,
  p=>change(p,{time:now+1}),
  p=>change(p,{time:start-1}),
  p=>change(p,{id:'mbti.istj'}),
  p=>p.personas[0].refs[0]=9000,
  p=>p.personas[0].refs[0]=p.personas[0].refs[1],
  p=>p.personas[0].refs[0]=1,
  p=>p.facts.find(f=>f.type==='tool/result').feature.verifiedSuccess=false,
  p=>p.facts.find(f=>f.type==='turn/end').feature.completed=false,
  p=>p.sessions[0].meta=JSON.stringify({origin:'subagent'}),
  p=>p.sessions.pop(),
  p=>p.sessions.push(p.sessions[0]),
  p=>p.facts.push(p.facts[0]),
  p=>p.awards.pop(),
  p=>delete p.personas,
  p=>p.rulesVersion=5
 ]){
  const data=payload(valid);mutate(data);
  assert.throws(()=>b.import(pack(data)));
  assert.equal(b.export(),before);
 }
 b.import(valid);
 assert.deepEqual(awards(b),[['mbti.intj',now]]);
});

test('receipts carry all sixteen types at once without depending on the current year',t=>{
 const {a,b}=devices(t);
 const codes='INTJ INTP ENTJ ENTP INFJ INFP ENFJ ENFP ISTJ ISFJ ESTJ ESFJ ISTP ISFP ESTP ESFP'.split(' ');
 for(const [i,code] of codes.entries()){
  const year=2010+i;
  const streams=Array.from({length:code[0]==='E'?4:2},()=>[]);
  for(let j=0;j<8;j++){
   const at=Date.UTC(year,10,j+1,code[3]==='J'?6:j*3);
   const tool=j<(code[2]==='T'?6:2)?(code[1]==='N'?'read':'edit'):undefined;
   const stream=streams[j%streams.length];
   for(const event of thread(1,at,tool))stream.push({...event,seq:stream.length});
  }
  streams.forEach((events,index)=>a.ingest(year+'-'+index,events));
  assert.equal(a.revealPersona(year),true,code);
  assert.ok(awards(a).some(([id])=>id==='mbti.'+code.toLowerCase()),code);
 }
 const backup=a.verifiedExport();
 assert.equal(payload(backup).personas.length,16);
 b.import(backup);
 assert.deepEqual(awards(b),awards(a));
 assert.equal(b.view().unearned.filter(b=>b.family==='mbti').length,0);
});

test('later host verification of older tool results preserves both historical and new stamps',t=>{
 const {a,b,clock}=devices(t);
 const events=thread(3,start,'read');
 a.ingest('session',events);
 const previous=payload(a.export());
 for(const event of previous.facts)if(event.type==='tool/result')delete event.feature.verifiedSuccess;
 b.import(pack(previous));
 assert.equal(b.revealPersona(2026),true);
 assert.deepEqual(awards(b),[['mbti.isfj',now]]);
 clock.now+=250;
 b.ingest('session',events);
 assert.equal(b.revealPersona(2026),true);
 assert.deepEqual(awards(b),[['mbti.intj',now+250],['mbti.isfj',now]]);
 a.import(b.verifiedExport());
 assert.deepEqual(awards(a),awards(b));
});

test('an incomplete receipt cannot borrow missing source events from the destination',t=>{
 const {a,b}=devices(t);
 for(const e of [a,b])e.ingest('shared',thread(3));
 a.revealPersona(2026);
 const p=payload(a.export());
 p.facts.splice(1,1);
 p.personas[0].refs=p.personas[0].refs.map(i=>i-1);
 assert.throws(()=>b.import(pack(p)),/annual/);
 assert.deepEqual(awards(b),[]);
});
