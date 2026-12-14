import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Engine} from '../src/engine.ts';
import {scanHistory,HistoryCursors} from '../src/history.ts';
import {COIN_HOUR,tankCoinRate} from '../src/economy.ts';
import {CHAPTERS} from '../src/collection.ts';
import {SHOP_ITEMS,isInSeason} from '../src/shop-catalog.ts';

const stamp=day=>Date.parse(day+'T11:00:00+08:00');
function setup(t){
 const folder=mkdtempSync(join(tmpdir(),'whale-v31-'));
 const clock={now:stamp('2026-12-14')};
 const engines=[];
 function open(name='main'){
  const engine=new Engine(join(folder,name+'.sqlite'),{
   timezone:'Asia/Shanghai',profileId:'demo',now:()=>clock.now
  });
  engines.push(engine);
  return engine;
 }
 t.after(()=>{for(const engine of engines)if(engine.db.isOpen)engine.close();rmSync(folder,{recursive:true,force:true});});
 return {open,clock};
}

function round(start,turn,time,web=false,usage=100){
 const events=[];
 const push=(type,data)=>events.push({time:time+events.length,seq:start+events.length,type,data});
 const provider=web?'deepseek-chat-export':'deepseek';
 push('turn/start',{turn});
 push('step/start',{turn,step:1});
 push('user/message',{source:{kind:'user'},content:[{type:'text',text:'private text'}]});
 push('assistant/message',{turn,step:1,message:{
  source:{kind:'model',provider,model:web?provider:'normal-model'},
  content:[{type:'text',text:'private answer'}]},usage:{totalTokens:usage}});
 push('step/end',{turn,step:1});
 push('turn/end',{turn,reason:{kind:'completed'}});
 return events;
}
function preferences(e,selected,settled){
 return {aquarium:{...e.preferences().aquarium,enabled:true,selected,...(settled&&{settled})}};
}
test('DSH web turns and their tools do not unlock, count or affect a later native continuation',t=>{
 const {open}=setup(t),e=open();
 const old=round(0,1,stamp('2026-10-01'),true,1000000);
 old.splice(3,0,{type:'tool/result',seq:3,data:{message:{isError:false}},time:stamp('2026-10-01')+3});
 old.forEach((r,i)=>r.seq=i);
 e.ingest('import',old);
 assert.deepEqual(e.view().metrics,{days:0,dialogues:0,streak:0,bestStreak:0,tokens:0,missingUsage:0});
 assert.deepEqual(e.view().earned,[]);
 assert.deepEqual(e.view().collection.unlockedDecor,[]);
 assert.ok(e.view().warnings.includes('web-import'));
 const next=round(old.length,2,stamp('2026-12-12'),false,42);
 for(const event of next)e.ingest('import',[event]);
 e.ingest('import',[...old,...next]);
 const v=e.view();
 assert.deepEqual(v.activeDates,['2026-12-12']);
 assert.equal(v.metrics.dialogues,1);
 assert.equal(v.metrics.tokens,42);
 assert.equal(v.earned.some(b=>b.family==='festival'||b.family==='hidden'),false);
 assert.equal(v.years[0].tokens,42);
 const backup=e.verifiedExport();
 assert.doesNotMatch(backup,/private text|private answer|normal-model|deepseek-chat-export/);
 const copy=open('restore');
 assert.deepEqual(copy.import(backup).metrics,v.metrics);
});
test('legacy source enrichment corrects awards without revoking stocked residents, paid decor or income',t=>{
 const {open,clock}=setup(t),e=open();
 const original=round(0,1,stamp('2026-10-01'));
 delete original[3].data.message.source;
 e.ingest('old',original);
 assert.ok(e.view().earned.some(b=>b.family==='festival'));
 e.setPreferences(preferences(e,['c1-whale']));
 e.buyItem('c1-kelp',true);
 const prior=e.export();
 clock.now+=13*COIN_HOUR;
 const wallet=e.economy();
 const source=round(0,1,stamp('2026-10-01'),true);
 e.ingest('old',source);
 assert.equal(e.view().earned.length,0);
 assert.equal(e.view().metrics.dialogues,0);
 assert.deepEqual(e.view().collection.unlockedDecor,['c1-whale']);
 assert.deepEqual(e.preferences().aquarium.selected,['c1-whale']);
 assert.throws(()=>e.setPreferences(preferences(e,['c1-clownfish'])),/locked/);
 assert.deepEqual(e.economy(),wallet);
 const verified=e.verifiedExport(),newer=open('copy');
 newer.import(verified);newer.import(prior);
 assert.deepEqual(newer.economy(),wallet);
 assert.equal(newer.view().metrics.days,0);
 const older=open('older');older.import(prior);
 assert.equal(older.inspect(verified).enrichedFacts,1);
 older.import(verified);
 assert.deepEqual(older.economy(),wallet);
 const later=round(6,2,stamp('2026-12-01'));
 older.ingest('old',later);
 assert.equal(older.view().metrics.dialogues,1);
 assert.equal(older.view().earned.find(b=>b.id==='days.1').achievedAt,later[3].time);
});
test('annual facts split streaks by local year and preserve earned year-edition eligibility after December',t=>{
 const {open,clock}=setup(t),e=open(),other=open('empty');
 clock.now=stamp('2026-12-31')+500;
 e.ingest('private session',round(0,1,stamp('2026-12-31'),false,37));
 e.setPreferences(preferences(e,CHAPTERS[0].rewards));
 clock.now=stamp('2027-02-20');
 e.ingest('private session',[
  ...round(6,2,stamp('2027-01-01'),false,111),
  ...round(12,3,stamp('2027-01-02'),false,222),
 ]);
 const view=e.view(),[current,last]=view.years;
 assert.equal(view.metrics.bestStreak,3);
 assert.deepEqual([last.year,last.days,last.bestStreak,last.tokens,last.dialogues,last.monthly[11]],[2026,1,1,37,1,1]);
 assert.deepEqual([current.year,current.days,current.bestStreak,current.tokens,current.dialogues,current.monthly[0]],[2027,2,2,333,2,2]);
 assert.equal(current.badgeIds.length+last.badgeIds.length,view.earned.length);
 assert.equal(last.fish,8);assert.equal(last.chapters,1);
 assert.equal(last.lastDay,'2026-12-31');assert.equal(current.firstDay,'2027-01-01');
 assert.doesNotMatch(JSON.stringify(view.years),/private/);
 const item=SHOP_ITEMS.find(i=>i.id==='whale-cup-2026');
 assert.ok(isInSeason(item,e.date(clock.now),view.activeDates));
 assert.throws(()=>other.buyItem(item.id),/日期/);
 e.buyItem(item.id,true);
 assert.ok(e.economy().equipped.includes(item.id));
 other.import(e.verifiedExport());
 assert.deepEqual(other.economy(),e.economy());
});
test('legacy stock, saved scenes, availability checks, and hiding all displayed fish leave the same income',t=>{
 const {open,clock}=setup(t),e=open();
 e.ingest('first',round(0,1,stamp('2026-10-02')));
 const residents=['c1-whale','c1-clownfish'];
 e.setPreferences(preferences(e,residents));
 const rate=tankCoinRate(residents);
 assert.equal(e.economy().coinsPerHour,rate);
 e.buyItem('c1-kelp',true);
 const layout={id:'day',name:'浅湾',selected:residents,equipped:['c1-kelp'],density:24,speed:1,reducedMotion:false,timeOfDay:'day'};
 const hidden=preferences(e,[],residents);
 hidden.aquarium.presets=[layout];hidden.aquarium.timeOfDay='dusk';
 const balance=e.economy().balance;
 e.setPreferences(hidden,[]);
 assert.deepEqual(e.economy().equipped,[]);
 assert.equal(e.economy().coinsPerHour,rate);
 clock.now+=4*COIN_HOUR;
 assert.equal(e.economy().balance,balance+4*rate);
 const original=e.verifiedExport();
 const copy=open('copy');
 const preview=copy.inspect(original);
 assert.deepEqual([preview.settledBefore,preview.settledAfter,preview.ownedAfter],[0,2,1]);
 assert.equal(copy.economy().coinsPerHour,0);
 copy.import(original);copy.import(original);
 assert.deepEqual(copy.preferences(),hidden);
 assert.equal(copy.economy().coinsPerHour,rate);
 assert.throws(()=>copy.setPreferences(preferences(copy,[],[]),['water-ice']),/未购买/);
 assert.deepEqual(copy.preferences(),hidden);
 assert.throws(()=>copy.setPreferences(preferences(copy,[],['c9-beluga'])),/locked/);
 const restored=copy.setPreferences(preferences(copy,['c1-whale'],residents),layout.equipped);
 assert.deepEqual(copy.economy().equipped,['c1-kelp']);
 assert.deepEqual(restored.aquarium.settled,residents);
 assert.equal(copy.economy().coinsPerHour,rate);
});
test('incremental startup skips identical revisions, retries failed scans and never trusts cursors from backups',async t=>{
 const {open}=setup(t),e=open();
 const offsets=[];let revision='revision-secret-1',fail=false;
 let events=round(0,1,stamp('2026-10-01'),true);
 const header={id:'chat',createdAt:stamp('2026-10-01')};
 const persistence={
  list:async()=>[{header,revision,eventCount:events.length}],
  open:async(id,access)=>{
   assert.equal(access,'read');
   return {header,inheritedEventCount:0,close:async()=>{},read:async offset=>{
    offsets.push(offset);
    if(fail)throw new Error('busy');
    return {events:events.slice(offset)};
   }};
  },
 };
 const run=engine=>scanHistory(persistence,(id,batch,meta)=>engine.ingest(id,batch,meta),()=>false,new HistoryCursors(engine.db));
 assert.equal((await run(e)).failures,0);
 assert.deepEqual(offsets,[0]);
 assert.equal(e.view().metrics.days,0);
 assert.equal((await run(e)).failures,0);
 assert.deepEqual(offsets,[0]);
 revision='revision-secret-2';
 events.push(...round(6,2,stamp('2026-10-03')));
 fail=true;
 assert.equal((await run(e)).failures,1);
 fail=false;
 const reopen=open('main');
 assert.equal((await run(reopen)).failures,0);
 assert.equal(reopen.view().metrics.dialogues,1);
 assert.deepEqual(offsets,[0,6,6]);
 const text=reopen.verifiedExport();assert.doesNotMatch(text,/revision-secret/);
 const copy=open('copy');copy.import(text);
 await run(copy);
 assert.deepEqual(offsets,[0,6,6,0]);
 assert.equal(copy.view().metrics.dialogues,1);
});
test('an unfinished exported question cannot turn the first native round into a 31-day return',t=>{
 const {open}=setup(t),e=open();
 const incomplete=round(0,1,stamp('2026-10-01'),true).filter(r=>r.type!=='assistant/message');
 incomplete.at(-1).data.reason={kind:'error',error:{code:'DEEPSEEK_EXPORT_NO_REPLY',message:'private'}};
 e.ingest('chat',[...incomplete,...round(6,2,stamp('2026-12-01'))]);
 assert.equal(e.view().metrics.days,1);
 assert.equal(e.view().metrics.dialogues,1);
 assert.equal(e.view().earned.some(b=>b.id==='hidden.bottle-reply'),false);
 assert.doesNotMatch(e.verifiedExport(),/private/);
});
test('correcting a past holiday receipt preserves the owned edition without granting another seasonal privilege',t=>{
 const {open,clock}=setup(t),e=open();
 const first=stamp('2026-02-17');
 clock.now=first+100;
 e.ingest('legacy',round(0,1,first));
 e.setPreferences(preferences(e,CHAPTERS[0].rewards));
 clock.now=stamp('2026-11-20');
 e.buyItem('spring-lamp',true);
 const paid=e.economy();
 e.ingest('legacy',round(0,1,first,true));
 assert.equal(e.view().earned.length,0);
 assert.deepEqual(e.economy(),paid);
 assert.equal(e.view().activeDates.length,0);
 clock.now=stamp('2027-01-03');
 assert.throws(()=>e.buyItem('whale-cup-2026'),/日期/);
 const copy=open('fresh');
 copy.import(e.verifiedExport());
 assert.deepEqual(copy.economy(),e.economy());
 assert.deepEqual(copy.economy().equipped,['spring-lamp']);
 assert.equal(copy.view().earned.length,0);
 assert.throws(()=>copy.buyItem('whale-cup-2026'),/日期/);
});
test('a cached recap rolls over on local New Year, including a reply that crossed midnight',t=>{
 const {open,clock}=setup(t),e=open();
 clock.now=Date.parse('2026-12-31T23:59:59.999+08:00');
 e.ingest('first',round(0,1,stamp('2026-12-31')));
 assert.deepEqual(e.view().years.map(y=>y.year),[2026]);
 clock.now+=1;
 assert.deepEqual(e.view().years.map(y=>y.year),[2027,2026]);
 clock.now+=100;
 e.ingest('continuation',round(0,1,clock.now-103,false,345));
 const [newYear,oldYear]=e.view().years;
 assert.equal(newYear.days,0);assert.equal(newYear.dialogues,1);assert.equal(newYear.tokens,345);
 assert.equal(oldYear.lastDay,'2026-12-31');assert.equal(oldYear.days,1);
 assert.equal(e.view().earned.some(b=>b.id==='festival.new-year.2027'),false);
});
test('explicit resident lists merge at the current checkpoint, retaining the local display with no backdated production',t=>{
 const {open,clock}=setup(t),a=open('a'),b=open('b');
 for(const e of [a,b])e.ingest('shared',round(0,1,stamp('2026-10-02')));
 const first='c1-whale',second='c1-clownfish';
 a.setPreferences(preferences(a,[first],[first]));
 b.setPreferences(preferences(b,[],[second]));
 const base=a.economy();
 clock.now+=5*COIN_HOUR;
 const backup=b.verifiedExport(),before=a.export();
 const preview=a.inspect(backup);
 assert.deepEqual([preview.settledBefore,preview.settledAfter],[1,2]);
 assert.equal(preview.balanceBefore,base.balance+5);
 assert.equal(preview.balanceAfter,base.balance+5);
 assert.equal(a.export(),before,'rehearsal left the active ledger untouched');
 a.import(backup);
 assert.deepEqual(a.preferences().aquarium.selected,[first]);
 assert.deepEqual(a.preferences().aquarium.settled,[first,second]);
 assert.equal(a.economy().balance,preview.balanceAfter);
 assert.equal(a.economy().coinsPerHour,2);
 const combined=a.verifiedExport();
 a.import(backup);
 assert.equal(a.export(),combined);
 b.import(combined);
 assert.deepEqual(b.preferences().aquarium.selected,[]);
 assert.equal(b.economy().coinsPerHour,2);
 clock.now+=2*COIN_HOUR;
 assert.equal(a.economy().balance,base.balance+5+4);
 assert.deepEqual(a.economy(),b.economy());
 const fresh=open('fresh');fresh.import(combined);
 assert.deepEqual(fresh.preferences(),a.preferences());
 assert.deepEqual(fresh.economy(),a.economy());
});
