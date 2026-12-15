import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,statSync,symlinkSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {JSDOM} from 'jsdom';
import {Engine} from '../src/engine.ts';
import {BackupStore} from '../src/backup-store.ts';
import {createClientApi} from '../src/client/api.ts';
import {rememberObservation,localJournal,hasWonder} from '../src/client/encounters.ts';
import {requestSchema} from '../src/remote.ts';

const opened=Date.parse('2026-12-14T00:05:00+08:00');
const unpack=text=>JSON.parse(JSON.parse(text).payload);
const repack=data=>{
 const payload=JSON.stringify(data);
 return JSON.stringify({payload,format:'dshbadge',checksum:createHash('sha256').update(payload).digest('hex')});
};
function pair(t){
 const dir=mkdtempSync(join(tmpdir(),'whale-recovery-')),clock={now:opened},engines=[];
 const now=()=>clock.now;
 const open=(device,profileId='same')=>{
  const engine=new Engine(join(dir,device,'whale-trail.sqlite'),{timezone:'Asia/Shanghai',profileId,now});
  engines.push(engine);return engine;
 };
 t.after(()=>{for(const e of engines)if(e.db.isOpen)e.close();rmSync(dir,{recursive:true,force:true});});
 const a=open('a'),b=open('b');
 return {a,b,open,dir,now,clock};
}
test('sightings travel in a verified portable backup, with earliest dated and preserved undated encounters',t=>{
 const {a,b,open}=pair(t);
 const legacy=a.verifiedExport();
 assert.equal(unpack(legacy).schema,6);
 const evidence={home:null,'weather:aurora':30,'weather:rain':10,'life:held':900,'festival:countdown:2026':1};
 a.recordSightings(evidence);
 const text=a.verifiedExport();
 assert.deepEqual(unpack(text).observations,evidence);
 assert.equal(unpack(text).schema,7);
 assert.throws(()=>open('c','other').import(text),/profile/);
 b.recordSightings({home:50,'weather:aurora':20,'weather:rain':90,calf:200});
 const original=b.export(),preview=b.inspect(text);
 assert.deepEqual(preview.observationsBefore,{total:4,symbiosis:2,wonders:2});
 assert.deepEqual(preview.observationsAfter,{total:6,symbiosis:2,wonders:2});
 assert.equal(preview.earlierDates,1);
 assert.deepEqual(preview.addedObservations,['life:held','festival:countdown:2026']);
 assert.equal(b.export(),original);
 assert.equal(preview.stamp,b.inspect(text).stamp);
 b.import(text);b.import(text);b.import(legacy);
 assert.deepEqual(b.observations(),{...evidence,'weather:aurora':20,calf:200});
 assert.equal(b.view().earned.length,0);
 assert.equal(b.inspect(text).earlierDates,0);
 a.import(b.verifiedExport());
 assert.deepEqual(a.observations(),b.observations());
});
test('journal fields cannot carry text, cross profiles, forge badges or override economic history',t=>{
 const {a,b}=pair(t);
 a.recordSightings({'weather:snow':1});
 b.recordSightings({home:null});
 const prior=b.export();
 for(const observations of [{home:'private text'},{'weather:mars':25},{'weather:plankton':null},{'life:held':-1},{'life:play':opened+60001},{'festival:countdown:2099':1},{'days.100':1},{'__data':100},[],null,undefined]){
   assert.throws(()=>b.import(repack({...unpack(a.export()),observations})));
   assert.equal(b.export(),prior);
 }
 const corrupt=unpack(a.export());
 corrupt.sessions.push({id:'bad',meta:'{"origin":42}'});
 assert.throws(()=>b.import(repack(corrupt)));
 assert.equal(b.export(),prior);
 assert.equal(requestSchema.safeParse({type:'sync-journal',profile:'same',observations:{'life:held':false}}).success,false);
 assert.equal(requestSchema.safeParse({type:'inspect-local',profile:'same',id:'../../someplace'}).success,false);
});
test('daily rolling backups rotate only their own files after successful writes and preserve before-merge copies',t=>{
 const {a,dir,now,clock}=pair(t);
 const folder=join(dir,'a','backups');
 mkdirSync(folder,{recursive:true});
 const store=new BackupStore(a,now);
 a.recordSightings({home:null});
 store.beforeMerge();
 writeFileSync(join(folder,'leave-me.dshbadge'),'custom');
 for(let i=0;i<8;i++){
   assert.equal(store.daily(),true);
   assert.equal(store.daily(),false);
   assert.equal(new BackupStore(a,now).daily(),false);
   clock.now+=86400000;
 }
 const list=store.list();
 assert.equal(list.filter(e=>e.kind==='daily').length,7);
 assert.equal(list.filter(e=>e.kind==='before-merge').length,1);
 assert.equal(readFileSync(join(folder,'leave-me.dshbadge'),'utf8'),'custom');
 assert.deepEqual(unpack(store.read(list[0].id)).observations,{home:null});
 assert.throws(()=>store.read('../../not-a-backup'));
 const files=readdirSync(folder).filter(f=>f.startsWith('daily-'));
 if(process.platform!=='win32')assert.equal(statSync(join(folder,files[0])).mode&0o077,0);
 const verify=a.verifiedExport;
 a.verifiedExport=()=>{throw Error('simulated failure');};
 assert.throws(()=>store.daily(),/simulated failure/);
 assert.equal(store.list().length,list.length);
 a.verifiedExport=verify;
 const daily=join(folder,files.find(f=>f.includes(list[0].id)));
 writeFileSync(daily,'corrupted bytes');
 assert.throws(()=>a.inspect(store.read(list[0].id)));
 if(process.platform!=='win32'){
   rmSync(daily);symlinkSync(join(folder,'leave-me.dshbadge'),daily);
   assert.throws(()=>store.read(list[0].id));
 }
});
test('idle automatic checkpoint defers work, reports failures without throwing, and cancels cleanly on disposal',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const {a,now,clock}=pair(t);
 const store=new BackupStore(a,now);
 store.schedule();store.schedule();
 assert.equal(store.list().length,0);
 t.mock.timers.tick(12000);
 assert.equal(store.list().length,1);
 clock.now+=86400000;
 a.verifiedExport=()=>{throw Error('private path');};
 store.schedule();
 t.mock.timers.tick(12000);
 assert.equal(store.failed,true);
 assert.equal(store.list().length,1);
 const next=new BackupStore(a,now);
 next.schedule();next.stop();t.mock.timers.tick(60000);
 assert.equal(next.failed,false);
});
test('renderer mirrors local sightings before backup, imports to an offline profile, ignores unrelated storage and unregisters',async t=>{
 const {a,b}=pair(t);
 const dom=new JSDOM('<div></div>',{url:'https://whale.invalid'});
 const original=globalThis.window;
 globalThis.window=dom.window;
 t.after(()=>{dom.window.close();if(original)globalThis.window=original;else delete globalThis.window;});
 const storage=window.localStorage;
 storage.setItem('whale-trail.encounters.v1.same','home,ignored');
 storage.setItem('whale-trail.journal.v2.same',JSON.stringify({'life:held':11,private:'personal',other:12}));
 storage.setItem('whale-trail.journal.v2.other',JSON.stringify({'weather:rain':15}));
 storage.setItem('whale-trail.partner.v1.same','private nickname');
 let writes=0;
 const client=createClientApi(async r=>{
  const view=()=>({data:{profileId:'same',backupInfo:{journal:a.observations(),failed:false}}});
  switch(r.type){
   case 'snapshot':return {ok:true,value:view()};
   case 'backup':return {ok:true,value:{text:a.verifiedExport()}};
   case 'restore':a.import(r.text);return {ok:true,value:view()};
   case 'sync-journal':
    assert.equal(r.profile,'same');writes++;
    return {ok:true,value:{journal:a.recordSightings(r.observations)}};
   default:assert.fail('unexpected request');
  }
 },()=>{});
 await client.snapshot();
 rememberObservation('weather:aurora','same',120);
 const text=await client.backup();
 assert.deepEqual(unpack(text).observations,{home:null,'life:held':11,'weather:aurora':120});
 assert.doesNotMatch(text,/nickname|personal|weather:rain/);
 b.recordSightings({calf:null,'weather:snow':35,'weather:aurora':90});
 await client.restore(b.verifiedExport());
 assert.deepEqual(localJournal('same'),{home:null,calf:null,'life:held':11,'weather:snow':35,'weather:aurora':90});
 assert.equal(hasWonder('same'),true);
 const before=writes;
 client.disposeBackups();
 rememberObservation('weather:rain','same',333);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(writes,before);
});

test('rolling back the clock cannot poison the local journal or add future data through an import',t=>{
 const {a,b,clock}=pair(t);
 a.recordSightings({home:opened});
 const data=a.verifiedExport();
 clock.now-=7200000;
 assert.deepEqual(a.observations(),{home:opened});
 assert.throws(()=>b.import(data),/invalid journal/);
 assert.deepEqual(b.observations(),{});
});
test('live events defer automatic backup work until the host is idle',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const {a,now,clock}=pair(t);
 const store=new BackupStore(a,now);
 store.schedule();
 clock.now+=5000; t.mock.timers.tick(5000);
 store.activity();
 clock.now+=7000; t.mock.timers.tick(7000);
 assert.equal(store.list().length,0);
 clock.now+=12000; t.mock.timers.tick(12000);
 assert.equal(store.list().length,1);
});
