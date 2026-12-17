import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {Engine} from '../src/engine.ts';
import {OceanLedger} from '../src/ocean-ledger.ts';
import {CHAPTERS,COLLECTION_SIZE} from '../src/collection.ts';
import {furnishings} from '../src/client/shop-rules.ts';
import {partnerItems} from '../src/partner-catalog.ts';
import {yearCollection} from '../src/client/year-collection.ts';

test('album totals count unique unlocked species and owned furnishings, including waters and frames but no companion goods',()=>{
  const data={
    collection:{unlockedDecor:[...CHAPTERS.flatMap(c=>c.rewards),'c1-whale','c1-shell','unknown']},
    preferences:{aquarium:{selected:['c1-whale'],settled:['c1-clownfish']}},
    economy:{owned:[...furnishings,...partnerItems].map(x=>x.id).concat('c1-kelp','unknown'),equipped:[]},
    years:[{year:2026,fish:8},{year:2027,fish:COLLECTION_SIZE-8}],
  };
  assert.deepEqual(yearCollection(data,2026),{fish:COLLECTION_SIZE,decor:furnishings.length,yearFish:8});
  assert.deepEqual(yearCollection(data,2027),{fish:COLLECTION_SIZE,decor:furnishings.length,yearFish:COLLECTION_SIZE-8});
});

test('a retained fish or undated gift counts towards totals without inventing acquisition years',()=>{
  const data={collection:{unlockedDecor:['c1-whale']},years:[{year:2026,fish:0}],
    economy:{owned:['c1-kelp','c1-shell'],decorByYear:{2026:1}}};
  assert.deepEqual(yearCollection(data,2026),{fish:1,decor:2});
  assert.deepEqual(yearCollection({...data,economy:undefined},2026),{fish:1,decor:0});
  const empty={collection:{unlockedDecor:[]},years:[],economy:{owned:['partner-hat']}};
  assert.deepEqual(yearCollection(empty,2026),{fish:0,decor:0,yearFish:0,yearDecor:0});
});

test('old chapter gifts are never attributed to the year in which the user upgraded',t=>{
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  db.exec('CREATE TABLE config(key TEXT PRIMARY KEY,value TEXT)');
  const old=Date.parse('2025-12-15'),now=Date.parse('2026-01-10');
  const ledger=new OceanLedger(db,at=>new Date(at).toISOString().slice(0,10),()=>now);
  const view={collection:{chapters:[{...CHAPTERS[0],unlocked:true,completedAt:old}],unlockedDecor:CHAPTERS[0].rewards},
    earned:[],activeDates:['2025-12-15'],years:[{year:2025,fish:8}]};
  ledger.grandfather(view,now,[]);
  const economy=ledger.view(view);
  assert.deepEqual(economy.owned,['c1-kelp','c1-shell']);
  assert.deepEqual(yearCollection({...view,economy},2026),{fish:8,decor:2,yearFish:0});
});

test('purchases are grouped by profile year once across retries, display changes and backup restores',t=>{
  const dir=mkdtempSync(join(tmpdir(),'year-collection-'));
  let now=Date.parse('2026-09-18T09:00:00Z');
  const open=name=>new Engine(join(dir,name+'.sqlite'),{profileId:'demo',timezone:'Asia/Shanghai',now:()=>now});
  const a=open('a'),b=open('b');
  t.after(()=>{a.close();b.close();rmSync(dir,{recursive:true,force:true});});
  a.ingest('sample',[
    ['turn/start',{turn:1}],['user/message',{source:{kind:'user'},content:'hello'}],
    ['assistant/message',{turn:1,message:{content:'ok'}}],['turn/end',{turn:1,reason:{kind:'completed'}}],
  ].map(([type,data],seq)=>({type,data,seq,time:now-10+seq})));
  const p=a.preferences();
  a.setPreferences({...p,aquarium:{...p.aquarium,selected:['c1-whale']}});
  now=Date.parse('2026-12-31T15:59:59Z');
  a.buyItem('c1-kelp',true);
  now+=2000;
  a.equipItem('c1-kelp',false);
  a.buyItem('c1-kelp');
  a.buyItem('c1-shell');
  a.buyItem('partner-hat');
  const backup=a.export();
  assert.ok(!backup.includes('decorByYear'));
  b.import(backup);
  b.import(backup);
  for(const engine of [a,b]){
    const data={...engine.view(),economy:engine.economy()};
    assert.deepEqual(data.economy.decorByYear,{2026:1,2027:1});
    assert.deepEqual(yearCollection(data,2026),{fish:8,decor:2,yearFish:8,yearDecor:1});
    assert.deepEqual(yearCollection(data,2027),{fish:8,decor:2,yearFish:0,yearDecor:1});
    data.economy.decorByYear[2027]=999;
    assert.equal(engine.economy().decorByYear[2027],1);
  }
  assert.equal(a.export(),backup);
  assert.deepEqual(a.economy(),b.economy());
});
