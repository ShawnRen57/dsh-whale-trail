import test from 'node:test';
import {asV4,calendar2026} from './legacy-backup.mjs';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {Engine} from '../src/engine.ts';
import {SHOP_ITEMS} from '../src/shop-catalog.ts';
const now=Date.parse('2028-01-01T04:00:00Z');
const make=()=>new Engine(join(mkdtempSync(join(tmpdir(),'whale-v1-')),'ledger.sqlite'),{profileId:'test',timezone:'Asia/Shanghai',now:()=>now});
const ev=(seq,type,data,time=now-10000)=>({seq,type,data,time});
function round(base=0,turn=1,time=now-10000,tools=[],end='completed') {let seq=base;return [ev(seq++,'turn/start',{turn},time),ev(seq++,'user/message',{source:{kind:'user'},content:[{type:'text',text:'private question'}]},time),...tools.flatMap((tool,i)=>{const name=typeof tool==='string'?tool:tool.name,callId='call-'+base+'-'+i,step=1;return [ev(seq++,'tool/call',{turn,step,callId,name,arguments:'private arguments'},time),ev(seq++,'tool/result',{turn,step,message:{source:{kind:'tool',callId},content:[{type:'tool-result',toolCallId:callId,isError:tool.error??false,content:[{type:'text',text:'private output'}]}]}},time)];}),ev(seq++,'assistant/message',{turn,step:2,message:{content:[{type:'text',text:'private reply'}]},usage:{totalTokens:1}},time),ev(seq++,'turn/end',{turn,reason:{kind:end}},time)];}
const ids=e=>e.view().earned.map(b=>b.id);
const unpack=text=>JSON.parse(JSON.parse(text).payload);
const pack=p=>{const payload=JSON.stringify(p);return JSON.stringify({format:'dshbadge',payload,checksum:createHash('sha256').update(payload).digest('hex')});};

test('exploration tools require paired successful calls inside normally closed top-level human rounds',()=>{
 const e=make();e.ingest('open',round(0,1,undefined,['read']).slice(0,-1));e.ingest('failed',round(0,1,undefined,[{name:'write',error:true}]));e.ingest('cancelled',round(0,1,undefined,['bash'],'cancelled'));e.ingest('child',round(0,1,undefined,['search']),{origin:'subagent'});e.ingest('related',round(0,1,undefined,['grep']),{parentSession:'parent'});e.ingest('auto',round(0,1,undefined,['fetch']).map(x=>x.type==='user/message'?{...x,data:{...x.data,source:{kind:'goal'}}}:x));
 e.ingest('self',round(0,1,undefined,['whale_trail_snapshot','whaleTrail.backup','whale-trail.inspect']));assert.equal(ids(e).some(x=>x.startsWith('exploration.tools')),false);
 const broken=round(0,1,undefined,['read']);broken.find(x=>x.type==='tool/result').data.message.content[0].toolCallId='other';e.ingest('mismatch',broken);assert.equal(ids(e).includes('exploration.tools.1'),false);
 e.ingest('good',round(0,1,undefined,['read','read','write','bash']));assert.ok(ids(e).includes('exploration.tools.3'));assert.equal(ids(e).includes('exploration.tools.8'),false);
 e.ingest('more',round(0,1,undefined,['grep','glob','search','fetch','edit']));assert.ok(ids(e).includes('exploration.tools.8'));const before=e.export();e.ingest('more',round(0,1,undefined,['grep','glob','search','fetch','edit']));assert.equal(e.export(),before);assert.ok(!before.includes('private'));e.close();
});
test('exploration distinguishes unique completed sessions and distinct return dates in the same chat',()=>{
 const e=make();for(let i=0;i<10;i++)e.ingest('chat'+i,round(0,1,now-10000-i*86400000));assert.ok(ids(e).includes('exploration.sessions.10'));assert.equal(ids(e).includes('exploration.revisit.3'),false);
 for(let i=0;i<7;i++)e.ingest('same',round(i*10,i+1,now-10000-i*86400000));assert.ok(ids(e).includes('exploration.revisit.7'));e.close();
});
test('compaction exploration needs matching successful lifecycle then a subsequent human input and normal reply',()=>{
 const e=make();const compact=[ev(0,'compaction/start',{turn:null,compactionId:'c'}),ev(1,'compaction/summary',{turn:null,compactionId:'c',usage:{totalTokens:1}}),ev(2,'compaction/end',{turn:null,compactionId:'c'})];e.ingest('chat',[...compact,...round(3)]);assert.ok(ids(e).includes('exploration.compaction.1'));e.close();
 for(const broken of [compact.slice(1),compact.filter(x=>x.type!=='compaction/summary'),compact.map(x=>x.type==='compaction/end'?{...x,data:{...x.data,error:'failed'}}:x),compact.map(x=>x.type==='compaction/end'?{...x,data:{...x.data,compactionId:'other'}}:x)]){const x=make();x.ingest('chat',[...broken,...round(3)]);assert.equal(ids(x).includes('exploration.compaction.1'),false);x.close();}
 const x=make();const r=round();x.ingest('chat',[r[0],r[1],...compact.map((v,i)=>({...v,seq:2+i,data:{...v.data,turn:1}})),...r.slice(2).map((v,i)=>({...v,seq:5+i}))]);assert.equal(ids(x).includes('exploration.compaction.1'),false);x.close();
});
test('twenty chapters unlock the current catalogue and old full layouts retain all surviving choices',()=>{
 const e=make(),restored=make();
 try {
  assert.equal(e.view().collection.chapters.length,20);
  assert.deepEqual(e.view().collection.unlockedDecor,[]);
  e.ingest('first',round());
  let view=e.view();
  assert.deepEqual(view.collection.unlockedDecor,view.collection.chapters[0].rewards);
  assert.ok(view.collection.unlockedDecor.includes('c1-clownfish'));
  assert.equal(view.collection.chapters[0].unlocked,true);
  assert.equal(view.collection.chapters[1].unlocked,false);
  for(let i=0;i<1000;i++)e.ingest('full',round(i*10,i+1,Date.parse('2026-01-01T04:00:00Z')+Math.min(i,364)*86400000));
  view=e.view();
  assert.equal(view.collection.chapters.filter(c=>c.unlocked).length,20);
  assert.ok(view.collection.chapters.every(c=>c.rewards.length>=8));
  assert.ok(!view.collection.unlockedDecor.includes('c15-blackcoral'));
  const selected=[...view.collection.unlockedDecor].reverse();
  assert.equal(new Set(selected).size,selected.length);
  assert.ok(selected.length>=160);
  const expected=e.preferences();
  expected.aquarium={...expected.aquarium,enabled:true,speed:1.3,selected};
  const old={...structuredClone(expected),card:{badgeIds:[],signature:'微光深渊'}};
  old.aquarium.selected.splice(3,0,'c15-anglerfish','c15-vampiresquid');
  e.db.prepare("INSERT OR REPLACE INTO config(key,value) VALUES ('preferences',?)").run(JSON.stringify(old));
  assert.deepEqual(e.preferences(),expected);
  const data=unpack(e.export());
  assert.deepEqual(data.preferences,expected);
  asV4(data);
  data.preferences=old;
  restored.import(pack(data));
  assert.deepEqual(restored.preferences(),expected);
  assert.deepEqual(restored.view().metrics,view.metrics);
  assert.throws(()=>restored.setPreferences({...expected,aquarium:{...expected.aquarium,selected:['c15-anglerfish']}}),/locked decor/);
 } finally {e.close();restored.close();}
});
test('existing SQLite ledgers retire only the card and preserve the tank, badges and purchases on reopen',()=>{
 const e=make();
 assert.throws(()=>e.setPreferences({aquarium:{...e.preferences().aquarium,selected:['c9-beluga']}}),/locked/);
 e.ingest('first',round());
 const expected=e.setPreferences({aquarium:{...e.preferences().aquarium,enabled:true,selected:['c1-whale'],density:8}});
 const decoration=SHOP_ITEMS.find(item=>item.category==='regular'&&item.price<60&&!item.badgeId);
 e.buyItem(decoration.id);
 e.equipItem(decoration.id,true);
 const original=e.export(),device=e.deviceId,file=e.file;
 const legacy={...expected,card:{badgeIds:['days.1'],signature:'previously saved signature'}};
 e.db.prepare("UPDATE config SET value=? WHERE key='preferences'").run(JSON.stringify(legacy));
 e.close();
 const next=new Engine(file,{profileId:'test',timezone:'Asia/Shanghai',now:()=>now});
 try {
  assert.equal(next.deviceId,device);
  assert.deepEqual(next.preferences(),expected);
  assert.deepEqual(JSON.parse(next.db.prepare("SELECT value FROM config WHERE key='preferences'").get().value),expected);
  assert.equal(next.export(),original);
  assert.throws(()=>next.setPreferences(legacy),/card/);
 }finally{next.close();}
});
test('schema 4 backups drop the retired card, preserve wallet and evidence, and merge idempotently',()=>{
 const a=make(),b=make(),clean=make();
 try {
  for(let i=0;i<10;i++)a.ingest('s'+i,round(0,1,now-10000-i*86400000,['read','write','bash']));
  a.setPreferences({aquarium:{...a.preferences().aquarium,enabled:true,selected:['c1-whale']}});
  const decor=SHOP_ITEMS.find(item=>item.category==='regular'&&item.price<60&&!item.badgeId);
  a.buyItem(decor.id);
  a.equipItem(decor.id,true);
  const legacy=unpack(a.export());
  asV4(legacy);
  legacy.preferences.card={badgeIds:['days.1','days.3','days.7','dialogues.1','dialogues.10'],signature:'private signature'};
  const backup=pack(legacy);
  b.inspect(backup);
  b.import(backup);
  assert.deepEqual(b.preferences(),a.preferences());
  assert.deepEqual(b.view().metrics,a.view().metrics);
  assert.deepEqual(b.view().earned,a.view().earned);
  assert.deepEqual(b.economy().equipped,[decor.id]);
  assert.equal(b.economy().balance,a.economy().balance);
  const merged=b.export();
  assert.equal(unpack(merged).schema,6);
  assert.ok(!merged.includes('private signature'));
  b.import(backup);
  assert.equal(b.export(),merged);
  const forged=structuredClone(legacy);
  forged.facts=[];forged.sessions=[];forged.awards=[];forged.preferences.aquarium.selected=['c9-beluga'];
  clean.import(pack(forged));
  assert.deepEqual(clean.preferences().aquarium.selected,[]);
  assert.equal(clean.view().collection.unlockedDecor.length,0);
  legacy.preferences.aquarium.speed=-1;
  assert.throws(()=>b.import(pack(legacy)));
  assert.equal(b.export(),merged);
 }finally{a.close();b.close();clean.close();}
});
test('frozen genuine v3 identity imports without resetting preferences and upgrade snapshots evidence once',()=>{
 const e=make();e.ingest('s',round());e.setPreferences({aquarium:{...e.preferences().aquarium,density:61}});const p=unpack(e.export());p.schema=3;p.rulesVersion=3;p.calendar=calendar2026;delete p.preferences;const old=JSON.parse(readFileSync('assets/legacy-catalog-v3.json','utf8'));p.artworkCatalogHash=createHash('sha256').update(JSON.stringify(old.map(({id,family,threshold})=>({id,family,threshold})))).digest('hex');p.awards=p.awards.filter(x=>old.some(y=>y.id===x.id));e.import(pack(p));assert.equal(e.preferences().aquarium.density,61);p.artworkCatalogHash='f'.repeat(64);assert.throws(()=>e.import(pack(p)),/mismatch/);
 e.db.prepare("UPDATE config SET value='3' WHERE key='rulesVersion'").run();const file=e.file;e.close();const next=new Engine(file,{profileId:'test',timezone:'Asia/Shanghai',now:()=>now});assert.equal(next.view().metrics.dialogues,1);assert.equal(readdirSync(join(file,'..','backups')).filter(x=>x.startsWith('before-rules-v5-')).length,1);next.close();const again=new Engine(file,{profileId:'test',timezone:'Asia/Shanghai',now:()=>now});assert.equal(readdirSync(join(file,'..','backups')).length,1);again.close();
});

test('imported display settings preserve an existing local choice while old backups never reset it',()=>{
 const a=make(),b=make();a.setPreferences({aquarium:{...a.preferences().aquarium,density:14}});b.setPreferences({aquarium:{...b.preferences().aquarium,density:37}});b.import(a.export());assert.equal(b.preferences().aquarium.density,37);a.close();b.close();
});
test('late session metadata excludes inherited and child evidence without rewriting facts',()=>{
 const e=make();const events=round(0,1,undefined,['read']);e.ingest('fork',events);e.ingest('fork',events,{inheritedEventCount:events.length});assert.equal(e.view().metrics.dialogues,0);assert.equal(ids(e).includes('exploration.tools.1'),false);assert.equal(unpack(e.export()).facts.length,events.length);assert.throws(()=>e.ingest('fork',[],{inheritedEventCount:events.length+1}),/metadata conflict/);e.close();
 const x=make();x.ingest('child',round(0,1,undefined,['write']));x.ingest('child',[],{origin:'subagent'});assert.equal(ids(x).includes('exploration.tools.1'),false);x.close();
});
test('rescanning old v3 tool facts enriches missing pairing coordinates without altering evidence',()=>{
 const e=make();const source=make();source.ingest('chat',round(0,1,undefined,['read']));const p=unpack(source.export());p.schema=3;p.rulesVersion=3;p.calendar=calendar2026;delete p.preferences;p.artworkCatalogHash=createHash('sha256').update(JSON.stringify(JSON.parse(readFileSync('assets/legacy-catalog-v3.json','utf8')).map(({id,family,threshold})=>({id,family,threshold})))).digest('hex');p.awards=p.awards.filter(x=>!x.id.startsWith('exploration.'));for(const f of p.facts){delete f.feature.callId;delete f.feature.step;delete f.feature.verifiedSuccess;if(f.type==='tool/call')delete f.feature.turn;}e.import(pack(p));assert.equal(ids(e).includes('exploration.tools.1'),false);e.ingest('chat',round(0,1,undefined,['read']));assert.ok(ids(e).includes('exploration.tools.1'));e.import(pack(p));assert.ok(ids(e).includes('exploration.tools.1'));e.close();source.close();
});

test('unknown tool identity, missing explicit success and mismatched coordinates never count as exploration',()=>{
 for(const mutate of [r=>delete r.find(x=>x.type==='tool/call').data.name,r=>r.find(x=>x.type==='tool/call').data.name='',r=>delete r.find(x=>x.type==='tool/result').data.message.content[0].isError,r=>r.find(x=>x.type==='tool/result').data.step=2,r=>r.find(x=>x.type==='tool/result').data.turn=2,r=>r.find(x=>x.type==='tool/result').data.error={name:'Error',code:'FAILED'}]){const e=make(),r=round(0,1,undefined,['read']);mutate(r);e.ingest('s',r);assert.equal(ids(e).includes('exploration.tools.1'),false);e.close();}
});
test('a chapter needs its round requirement even when the day requirement has already been met',()=>{
 const e=make();for(let i=0;i<9;i++)e.ingest('s',round(i*10,i+1,now-10000-(i%3)*86400000));assert.equal(e.view().collection.chapters.find(c=>c.id==='c2').unlocked,false);e.ingest('s',round(90,10,now-1000));assert.equal(e.view().collection.chapters.find(c=>c.id==='c2').unlocked,true);assert.deepEqual(e.view().collection.chapters.filter(c=>c.unlocked).map(c=>c.id),['c1','c16','c10','c2']);e.close();
});

test('actual SDK compaction summaries omit turn and still pair with a numbered owner before the next human round',()=>{
 const e=make(),first=round(),time=now-20000;const compact=[ev(2,'compaction/start',{turn:1,compactionId:'sdk'} ,time),ev(3,'compaction/summary',{compactionId:'sdk',usage:{totalTokens:1}},time),ev(4,'compaction/end',{turn:1,compactionId:'sdk'},time)];e.ingest('s',[...first.slice(0,2).map(v=>({...v,time})),...compact,...first.slice(2).map((v,i)=>({...v,seq:5+i,time})),...round(7,2)]);assert.ok(ids(e).includes('exploration.compaction.1'));e.close();
});

test('installed rc.3 native role tool result envelope pairs by source and top-level toolCallId',()=>{
 for(const isError of [false,true]){const e=make(),r=round(0,1,undefined,['bash']);const result=r.find(x=>x.type==='tool/result'),callId=result.data.message.source.callId;result.data.message={id:'tool-message',role:'tool',source:{kind:'tool',callId},toolCallId:callId,isError,content:[{type:'text',text:'private result'}]};e.ingest('native',r);assert.equal(ids(e).includes('exploration.tools.1'),!isError);e.close();}
});
