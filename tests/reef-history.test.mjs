import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {Engine} from '../src/engine.ts';
import {reefKinds} from '../src/reef.ts';
import {createReefHistory} from '../src/reef-history.ts';
import {returnVoyage} from '../src/return-voyage.ts';

const origin=Date.parse('2026-01-01T00:00:00+08:00');
const day=86400000;
const stamp=(n,h=10,m=0)=>origin+n*day+h*3600000+m*60000;
const timezone='Asia/Shanghai';
const localDate=new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'}).format;
const secret='sensitive-session';
function sample(n,{hour=22,minute=0,duration=30,tools=['secret.read'],session=secret}={}){
  const start=stamp(n,hour,minute);
  return {session,inputs:[{time:start}],time:start+duration*60000,tools};
}
function project(rounds,{now=stamp(5000),metas=new Map(),sessions=new Map(),active=new Map()}={}){
  const reef=createReefHistory(localDate,timezone);
  for(const r of rounds)for(const input of r.inputs)active.set(localDate(input.time),r.time);
  returnVoyage({localDate,dates:[...active.keys()].sort(),active,sessions,rounds,metas,earned:[],now},reef);
  return reef.history();
}
function children(at,turn=1,completed=true){
  return [{time:at,type:'turn/start',feature:{turn}},{time:at+100,type:'turn/end',feature:{turn,completed}}];
}

test('reef stages use local dates and replay only when the completed proof exists',()=>{
  const rounds=[sample(0),sample(0,{hour:23}),sample(1),sample(2,{hour:23,minute:55}),sample(3,{hour:5})];
  const h=project(rounds);
  assert.deepEqual(h.stats.coral,{value:4,first:'2026-01-01',last:'2026-01-04',next:8});
  assert.deepEqual(h.stats.whale,{value:3,first:'2026-01-01',last:'2026-01-04',next:7});
  assert.deepEqual(h.stats.glow,{value:3,first:'2026-01-01',last:'2026-01-03',next:6});
  assert.deepEqual(h.stats.garden,{value:3,first:'2026-01-01',last:'2026-01-04',next:5});
  assert.equal(h.look.flora,'fan');
  assert.deepEqual(h.timeline.map(x=>[x.date,x.changed]),[
    ['2026-01-01',['whale']],['2026-01-02',['coral','garden']],['2026-01-04',['coral','whale','glow']]
  ]);
  for(const frame of h.timeline){
    assert.deepEqual(frame.look,project(rounds.filter(r=>localDate(r.time)<=frame.date)).look);
  }
  assert.deepEqual(h.timeline.at(-1).look,h.look);
  assert.doesNotMatch(JSON.stringify(h),/sensitive|secret|read|session|callId|token/i);
  assert.equal(project([sample(0,{hour:21,minute:59}),sample(1,{hour:5}),sample(2,{hour:4,minute:59})]).stats.glow.value,1);
});

test('record holders are per session and per tool, plant shape persists when the leader changes',()=>{
  const rounds=[sample(0),sample(1,{session:'other',tools:['private.write']}),sample(2),
    ...[3,4,5].map(n=>sample(n,{session:'other',tools:['private.write','private.write']}))];
  const h=project(rounds);
  assert.deepEqual(h.stats.coral,{value:4,first:'2026-01-02',last:'2026-01-06',next:8});
  assert.deepEqual(h.stats.garden,{value:4,first:'2026-01-02',last:'2026-01-06',next:5});
  assert.equal(h.look.flora,'fan');
  for(const [tool,flora] of [['write','ribbon'],['shell','bell']]){
    const batch=[0,1].map(n=>sample(n,{tools:[tool]}));
    assert.equal(project(batch).look.flora,flora);
  }
  const multi=sample(0,{hour:23,duration:120});
  multi.inputs.push({time:stamp(1,0,15)});
  assert.equal(project([multi]).stats.coral.value,2);
  assert.equal(project([multi]).stats.glow.value,2);
});

test('two distinct completed children must fit inside the same parent round',()=>{
  const meta={origin:'subagent',parentSession:secret};
  const metas=new Map(['a','b','c','d','e'].map(id=>[id,meta]));
  const start=stamp(0,22);
  const sessions=new Map([
    ['a',[...children(start+5),...children(start+500,2)]],
    ['b',children(start+200,1,false)],['c',children(start-1)],
    ['d',children(stamp(1,22)+200)],['e',children(start+900).slice(1)]
  ]);
  const rounds=[sample(0),sample(1),sample(2,{session:'a'}),sample(4)];
  const options={sessions,metas,now:stamp(3)};
  const h=project(rounds,options);
  assert.equal(h.stats.fleet.value,0);
  assert.equal(h.stats.coral.value,2);
  sessions.set('b',children(start+200));
  assert.deepEqual(project(rounds,options).stats.fleet,{value:1,first:'2026-01-01',last:'2026-01-01',next:3});
});

test('returns require seven whole intervening days and a real completed revisit',()=>{
  const rounds=[sample(0),sample(7),sample(15),sample(15,{hour:23}),sample(23)];
  const h=project(rounds);
  assert.deepEqual(h.stats.returning,{value:2,first:'2026-01-16',last:'2026-01-24',next:4});
  const active=new Map([[localDate(stamp(19)),stamp(19)],[localDate(stamp(33)),stamp(33)]]);
  assert.equal(project(rounds,{active}).stats.returning.value,1);
  assert.equal(project([]).look.seed,0);
  assert.deepEqual(project([]).timeline,[]);
});

test('all stages cap at five with at most 30 changes, even over years of use',()=>{
  const rounds=Array.from({length:400},(_,i)=>sample(i*8));
  const metas=new Map(),sessions=new Map();
  for(const id of ['a','b']){
    metas.set(id,{origin:'subagent',parentSession:secret});
    sessions.set(id,rounds.flatMap((r,i)=>children(r.inputs[0].time+10,i+1)));
  }
  const h=project(rounds,{metas,sessions});
  for(const kind of reefKinds){
    assert.equal(h.look[kind],5);
    assert.equal(h.stats[kind].next,undefined);
    assert.equal(h.stats[kind].value,kind==='returning'?399:400);
  }
  assert.equal(h.timeline.flatMap(x=>x.changed).length,30);
  assert.ok(h.timeline.length<=30);
  assert.equal(new Set(h.timeline.map(x=>x.date)).size,h.timeline.length);
  assert.ok(JSON.stringify(h).length<7000);
});

function engine(t,now=()=>stamp(60)){
  const dir=mkdtempSync(join(tmpdir(),'whale-reef-'));
  const e=new Engine(join(dir,'ledger.sqlite'),{timezone,profileId:'test',now});
  t.after(()=>{e.close();rmSync(dir,{recursive:true,force:true});});
  return e;
}
function events(turn,n,{name='private.write',isError=false,end='completed'}={}){
  let seq=turn*10;
  const time=stamp(n,22),step=1,callId='id-'+turn;
  const ev=(type,data,minutes=0)=>({seq:seq++,type,data,time:time+minutes*60000});
  return [
    ev('turn/start',{turn}),
    ev('user/message',{source:{kind:'user'},content:[{type:'text',text:'private input'}]}),
    ev('tool/call',{turn,step,name,callId}),
    ev('tool/result',{turn,step,message:{source:{kind:'tool',callId},content:[{type:'tool-result',toolCallId:callId,isError}]}}),
    ev('assistant/message',{turn,step:2,message:{content:[{type:'text',text:'private reply'}]},usage:{totalTokens:999999}},30),
    ev('turn/end',{turn,reason:{kind:end}},30)
  ];
}

test('ledger, lightweight status and restored backup agree without storing a new profile or identifiers',t=>{
  const a=engine(t),b=engine(t);
  a.ingest(secret,[...events(1,0),...events(2,1),...events(3,2,{isError:true}),...events(4,3,{name:'whale_trail.backup'})].reverse());
  a.ingest('aborted',events(1,4,{end:'cancelled'}));
  a.ingest('unfinished',events(1,14).slice(0,-1));
  a.ingest('sub',events(1,5),{origin:'subagent',parentSession:secret});
  a.ingest('fork',events(1,6),{inheritedEventCount:20});
  const view=a.view();
  assert.equal(view.metrics.dialogues,4);
  assert.equal(view.reef.stats.coral.value,4);
  assert.equal(view.reef.stats.returning.value,0);
  assert.equal(view.reef.stats.whale.value,2);
  assert.equal(view.reef.stats.garden.value,2);
  assert.equal(view.reef.look.flora,'ribbon');
  assert.doesNotMatch(JSON.stringify(view.reef),/private|sensitive|id-|999999/);
  const status=a.aquariumStatus();
  assert.equal(status.dialogues,4);
  assert.ok(status.reefStamp.length<=14);
  assert.ok(!('reef' in status));
  const backup=a.export();
  assert.ok(!('reef' in JSON.parse(JSON.parse(backup).payload)));
  b.import(backup);
  b.import(backup);
  assert.deepEqual(b.view().reef,view.reef);
  a.ingest(secret,events(5,15));
  assert.equal(a.aquariumStatus().dialogues,5);
  assert.equal(a.view().reef.stats.garden.value,3);
});


test('a proof just ahead of local time becomes visible at completion without a write, even after a clock correction',t=>{
  const finish=stamp(0,22,30);
  let now=finish-60000;
  const e=engine(t,()=>now);
  e.ingest(secret,events(1,0));
  assert.equal(e.view().reef.stats.whale.value,0);
  now=finish;
  const view=e.view();
  assert.equal(view.reef.stats.whale.value,1);
  assert.equal(e.view(),view);
  now-=1000;
  assert.equal(e.view().reef.stats.whale.value,0);
});

test('the projection drops inherited or later identified child evidence without retaining an old unlock',t=>{
  const e=engine(t);
  e.ingest(secret,[...events(1,0),...events(2,1)]);
  assert.equal(e.view().reef.look.garden,1);
  e.ingest(secret,[],{inheritedEventCount:20});
  assert.equal(e.view().reef.look.garden,0);
  e.ingest(secret,[],{origin:'subagent'});
  assert.deepEqual(e.view().reef,project([]));
});
