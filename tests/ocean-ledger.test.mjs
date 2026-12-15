import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash,randomUUID} from 'node:crypto';
import {Engine} from '../src/engine.ts';
import {asV4} from './legacy-backup.mjs';
import {WELCOME_COINS,fishCoinRate,legacyFishCoinRate,tankCoinRate,COIN_HOUR,projectedBalance} from '../src/economy.ts';
import {CHAPTERS} from '../src/collection.ts';
import {SHOP_ITEMS,legacyShopPrices} from '../src/shop-catalog.ts';

const start=Date.parse('2026-11-30T04:00:00Z');
function setup(t) {
  const folder=mkdtempSync(join(tmpdir(),'whale-ocean-'));
  const engines=new Set();
  const clock={t:start};
  function open(name='one') {
    const e=new Engine(join(folder,name+'.sqlite'),{profileId:'p',timezone:'Asia/Shanghai',now:()=>clock.t});
    engines.add(e);return e;
  }
  function close(e){engines.delete(e);e.close();}
  t.after(()=>{for(const e of engines)e.close();rmSync(folder,{recursive:true,force:true});});
  return {open,close,clock};
}
function earn(e,time,session='first') {
  const seq=(n,type,data)=>({seq:n,time:time+n,type,data});
  e.ingest(session,[
    seq(0,'turn/start',{turn:1}),seq(1,'user/message',{source:{kind:'user'},content:'hello'}),
    seq(2,'assistant/message',{turn:1,message:{content:'hi'}}),seq(3,'turn/end',{turn:1,reason:{kind:'completed'}}),
  ]);
}
function setFish(e,ids) {
  const p=e.preferences();e.setPreferences({...p,aquarium:{...p.aquarium,selected:ids}});
}
function oldBackup(e) {
  const data=JSON.parse(JSON.parse(e.export()).payload);
  asV4(data,4);
  data.preferences.card={badgeIds:[],signature:'旧版收藏'};
  delete data.ocean;
  data.preferences.aquarium.selected=['c1-whale','c1-shell'];
  const payload=JSON.stringify(data);
  return JSON.stringify({format:'dshbadge',payload,checksum:createHash('sha256').update(payload).digest('hex')});
}
const cheapest=()=>SHOP_ITEMS.filter(item=>item.category==='regular'&&!item.badgeId && item.price>0).sort((a,b)=>a.price-b.price)[0];

test('income starts when genuinely unlocked fish enter the real tank, carries fractions over fish changes and survives downtime',t=>{
  const {open,close,clock}=setup(t);
  let e=open();
  assert.equal(e.economy().balance,WELCOME_COINS);assert.equal(e.economy().remainder,0);assert.equal(e.economy().nextCoinAt,null);
  assert.throws(()=>setFish(e,['c1-whale']),/locked/);
  earn(e,clock.t-100);setFish(e,['c1-whale','c1-clownfish','c1-whale']);
  const a=fishCoinRate('c1-whale'),b=fishCoinRate('c1-clownfish');
  assert.ok(a>0 && b>0);assert.equal(e.economy().coinsPerHour,a+b);
  assert.equal(e.economy().nextCoinAt,clock.t+Math.ceil(COIN_HOUR/(a+b)));
  clock.t+=Math.floor(COIN_HOUR/3);
  setFish(e,['c1-clownfish']);
  close(e);clock.t+=COIN_HOUR*2;e=open();
  const produced=Math.floor((a+b)/3+b*2);
  assert.equal(e.economy().balance,WELCOME_COINS+produced);
  const fraction=e.economy().remainder;
  setFish(e,[]);clock.t+=COIN_HOUR*40;
  assert.equal(e.economy().balance,WELCOME_COINS+produced);
  assert.equal(e.economy().remainder,fraction);assert.equal(e.economy().nextCoinAt,null);
});

test('purchase validates balance, earned badge, calendar and ownership; retries and two connections never spend twice',t=>{
  const {open,clock}=setup(t);const a=open(),b=open();
  const cheap=cheapest();assert.ok(cheap.price<=WELCOME_COINS);
  a.buyItem(cheap.id);b.buyItem(cheap.id);
  assert.equal(a.economy().balance,WELCOME_COINS-cheap.price);
  assert.deepEqual(a.economy().owned,[cheap.id]);
  a.equipItem(cheap.id,true);b.equipItem(cheap.id,true);assert.deepEqual(b.economy().equipped,[cheap.id]);
  a.equipItem(cheap.id,false);assert.deepEqual(b.economy().equipped,[]);
  assert.throws(()=>b.buyItem('missing'),/商品/);
  const expensive=SHOP_ITEMS.find(i=>i.category==='regular'&&!i.badgeId&&i.price>WELCOME_COINS);
  assert.ok(expensive);assert.throws(()=>a.buyItem(expensive.id),/金币不足/);
  assert.throws(()=>a.equipItem(expensive.id,true),/先购买/);
  const limited=SHOP_ITEMS.find(i=>i.badgeId&&!i.startsOn&&!i.endsOn);assert.ok(limited);
  assert.throws(()=>a.buyItem(limited.id),/徽章/);
  const year=SHOP_ITEMS.find(i=>i.endsOn);assert.ok(year);
  clock.t=Date.parse(year.endsOn+'T12:00:00Z')+7*86400000;
  assert.throws(()=>a.buyItem(year.id),/日期/);
});

test('backups merge the production timeline once across devices, without doubling welcome coins, income or charges',t=>{
  const {open,clock}=setup(t);const a=open('a'),b=open('b');
  earn(a,clock.t-100);setFish(a,['c1-clownfish']);
  const baseline=a.export();b.import(baseline);
  const rate=fishCoinRate('c1-clownfish');
  clock.t+=2*COIN_HOUR;assert.equal(a.economy().balance,b.economy().balance);
  clock.t+=COIN_HOUR;a.buyItem(cheapest().id);b.buyItem(cheapest().id);
  const before=a.economy();
  const backup=b.export();assert.doesNotThrow(()=>a.inspect(backup));
  a.import(backup);a.import(backup);b.import(a.export());
  assert.deepEqual(a.economy(),before);assert.deepEqual(b.economy(),before);
  assert.equal(before.balance,WELCOME_COINS+3*rate-cheapest().price);
  const fresh=open('fresh');fresh.import(a.export());assert.deepEqual(fresh.economy(),before);
});

test('old backups grandfather and equip only original chapter decor proven by that backup',t=>{
  const {open,clock}=setup(t);
  const recipient=open('new'),empty=open('empty'),prior=open('legacy');
  earn(recipient,clock.t-100);
  recipient.import(oldBackup(empty));
  assert.deepEqual(recipient.economy().owned,[]);
  earn(prior,clock.t-100);
  const legacy=oldBackup(prior);recipient.import(legacy);recipient.import(legacy);
  assert.deepEqual(recipient.economy().owned.sort(),['c1-kelp','c1-shell'].sort());
  assert.ok(recipient.economy().equipped.includes('c1-shell'));
  assert.equal(recipient.economy().balance,WELCOME_COINS);
});

test('the owning profile can wear its earned holiday exhibit after the festival; changing a shared slot replaces only its occupant',t=>{
  const {open,clock}=setup(t),e=open();
  const days=JSON.parse(readFileSync('assets/calendar-2026.json','utf8')).dates;
  const festival=SHOP_ITEMS.find(item=>item.category==='festival'&&item.badgeId);
  const stamp=Date.parse(days[festival.badgeId.split('.')[1]]+'T04:00:00Z');
  clock.t=stamp+1000;earn(e,stamp);setFish(e,['c1-whale']);
  clock.t+=120*24*COIN_HOUR;
  assert.ok(e.economy().balance>=festival.price);
  e.buyItem(festival.id);e.equipItem(festival.id,true);
  const old=SHOP_ITEMS.find(i=>i.category==='regular'&&i.slot==='west-shelf');
  const other=SHOP_ITEMS.find(i=>i.category==='regular'&&i.slot===old.slot&&i.id!==old.id);
  e.buyItem(old.id);e.equipItem(old.id,true);e.buyItem(other.id);e.equipItem(other.id,true);
  const after=e.economy();
  assert.ok(after.equipped.includes(other.id));assert.ok(!after.equipped.includes(old.id));
  e.equipItem(old.id,false);assert.deepEqual(e.economy(),after);
  const f=open('copy');f.import(e.export());assert.deepEqual(f.economy(),after);
});

test('each festival vintage requires its own badge, and both collections remain usable after their season', t=>{
  const {open,clock}=setup(t), account=open();
  const day=year=>JSON.parse(readFileSync('assets/calendar-'+year+'.json','utf8')).dates.spring;
  const first=Date.parse(day(2026)+'T04:00:00Z');
  clock.t=first+100;earn(account,first,'spring-2026');
  setFish(account,CHAPTERS[0].rewards);
  clock.t+=10*24*COIN_HOUR;
  account.buyItem('spring-lamp');
  assert.throws(()=>account.buyItem('coral-lion-2027'),/徽章/);
  const next=Date.parse(day(2027)+'T04:00:00Z');
  clock.t=next+100;earn(account,next,'spring-2027');
  const before=account.economy().balance;
  account.buyItem('coral-lion-2027');
  assert.equal(before-account.economy().balance,1480);
  clock.t=Date.parse('2028-01-15T04:00:00Z');
  account.equipItem('coral-lion-2027',true);
  assert.ok(account.economy().equipped.includes('coral-lion-2027'));
  account.equipItem('spring-lamp',true);
  assert.ok(account.economy().owned.includes('coral-lion-2027'));
  assert.ok(!account.economy().equipped.includes('coral-lion-2027'));
  const restored=open('restore');restored.import(account.export());restored.import(account.export());
  assert.deepEqual(restored.economy(),account.economy());

  const late=open('2027-only');
  earn(late,next,'only-2027');
  assert.throws(()=>late.buyItem('spring-lamp'),/徽章/);
});

test('the three 2027 annual editions follow profile time at both year boundaries and stay placeable in 2028', t=>{
  const {open,clock}=setup(t),e=open();
  clock.t=Date.parse('2026-01-01T00:00:01+08:00');earn(e,clock.t-100);setFish(e,CHAPTERS[0].rewards);
  const editions=SHOP_ITEMS.filter(item=>item.startsOn==='2027-01-01');
  assert.deepEqual(editions.map(x=>x.id),['orrery-2027','voyager-sextant-2027','horn-beacon-2027']);
  assert.equal(editions[0].price,6800);
  clock.t=Date.parse('2026-12-31T23:59:59.999+08:00');
  for(const item of editions)assert.throws(()=>e.buyItem(item.id),/日期/);
  clock.t++;
  e.buyItem(editions[0].id);e.equipItem(editions[0].id,true);
  clock.t=Date.parse('2027-12-31T23:59:59.999+08:00');e.buyItem(editions[1].id);
  clock.t++;assert.throws(()=>e.buyItem(editions[2].id),/日期/);
  e.equipItem(editions[1].id,true);
  const opened=open('copy');opened.import(e.export());
  assert.deepEqual(opened.economy(),e.economy());
  assert.deepEqual(e.economy().equipped.sort(),editions.slice(0,2).map(x=>x.id).sort());
});

test('two devices that spent the same balance on different items surface a reversible merge conflict',t=>{
  const {open}=setup(t),a=open('a'),b=open('b');
  const eligible=SHOP_ITEMS.filter(i=>i.category==='regular'&&!i.badgeId&&i.price<=WELCOME_COINS && i.price>WELCOME_COINS/2);
  assert.ok(eligible.length>=2);
  a.buyItem(eligible[0].id);b.buyItem(eligible[1].id);
  const original=a.export();
  assert.throws(()=>a.inspect(b.export()),/金币不足/);assert.equal(a.export(),original);
  assert.throws(()=>a.import(b.export()),/金币不足/);assert.equal(a.export(),original);
});

test('the HUD read shares the real wallet, does not alter the backup, and observes writes by other connections',t=>{
  const {open,clock}=setup(t),a=open('a'),b=open('a');const before=a.export();
  assert.equal(a.aquariumStatus().profileId,'p');assert.equal(a.aquariumStatus().badgeCount,0);
  clock.t+=5000;assert.equal(a.aquariumStatus().economy.balance,WELCOME_COINS);assert.equal(a.export(),before);
  earn(b,clock.t-100);setFish(b,['c1-whale']);
  clock.t+=COIN_HOUR;
  const status=a.aquariumStatus();assert.ok(status.badgeCount>0);assert.equal(status.economy.balance,WELCOME_COINS+fishCoinRate('c1-whale'));
  assert.deepEqual(b.aquariumStatus().economy,status.economy);
});

test('an existing SQLite installation keeps earned chapter decorations and its selected fish when first opened by the shop release',t=>{
  const {open,close,clock}=setup(t);let e=open();
  earn(e,clock.t-100);
  const legacyPrefs=e.preferences();
  legacyPrefs.aquarium.enabled=true;legacyPrefs.aquarium.selected=['c1-shell','c1-clownfish','c1-kelp'];
  e.db.prepare("INSERT OR REPLACE INTO config VALUES ('preferences',?)").run(JSON.stringify(legacyPrefs));
  e.db.exec("DELETE FROM config WHERE key IN ('oceanCatalogCutoff','oceanTankReady'); DROP TABLE ocean_events");
  close(e);e=open();
  const wallet=e.economy();
  assert.deepEqual(wallet.owned,['c1-kelp','c1-shell']);assert.deepEqual(wallet.equipped,wallet.owned);
  assert.deepEqual(e.preferences().aquarium.selected,['c1-clownfish']);
  assert.equal(wallet.coinsPerHour,fishCoinRate('c1-clownfish'));assert.equal(wallet.remainder,0);assert.equal(wallet.balance,WELCOME_COINS);
  const backup=e.export();close(e);e=open();
  assert.equal(e.export(),backup);clock.t+=COIN_HOUR;assert.equal(e.economy().balance,WELCOME_COINS+fishCoinRate('c1-clownfish'));
});

test('a backward clock leaves already purchased festival goods and credited money available',t=>{
  const {open,clock}=setup(t),e=open();
  const dates=JSON.parse(readFileSync('assets/calendar-2026.json','utf8')).dates;
  const item=SHOP_ITEMS.find(i=>i.category==='festival');
  clock.t=Date.parse(dates[item.badgeId.split('.')[1]]+'T04:00:00Z')+100;
  earn(e,clock.t-50);setFish(e,['c1-whale']);
  clock.t+=24*COIN_HOUR*50;e.buyItem(item.id);
  const before=e.economy();clock.t-=24*COIN_HOUR*100;
  assert.deepEqual(e.economy(),before);
  assert.doesNotThrow(()=>e.equipItem(item.id,true));assert.ok(e.economy().equipped.includes(item.id));
});


test('the shop and host agree to the millisecond when an item becomes affordable without a claim',t=>{
  const {open,clock}=setup(t),e=open();
  earn(e,clock.t-100);setFish(e,['c1-clownfish']);
  const base=e.economy();
  const item=SHOP_ITEMS.find(i=>i.category==='regular'&&!i.badgeId&&i.price>base.balance);
  const wait=Math.ceil((item.price-base.balance)*COIN_HOUR/base.coinsPerHour);
  clock.t+=wait-1;
  assert.equal(projectedBalance(base,clock.t),item.price-1);
  assert.equal(e.economy().balance,item.price-1);
  assert.throws(()=>e.buyItem(item.id),/金币不足/);
  clock.t++;
  assert.equal(projectedBalance(base,clock.t),item.price);
  e.buyItem(item.id);
  assert.equal(e.economy().balance,0);
  assert.equal(e.economy().remainder,(wait*base.coinsPerHour)%COIN_HOUR);
  assert.deepEqual(e.economy().owned,[item.id]);
});

function envelope(data) {
  const payload=JSON.stringify(data);
  return JSON.stringify({format:'dshbadge',payload,checksum:createHash('sha256').update(payload).digest('hex')});
}
function retiredStore(t,version) {
  const env=setup(t), {open,close,clock}=env;
  const e=open('old');earn(e,start-100);setFish(e,['c1-clownfish']);
  const snapshot=JSON.parse(JSON.parse(e.export()).payload);
  const entry=(hour,action)=>({id:randomUUID(),at:start+hour*COIN_HOUR,order:0,action});
  const rows=[entry(0,{type:'stock',fish:['c1-clownfish']}),entry(1,{type:'collect'}),
    entry(2,{type:'buy',item:'little-anchor',paid:legacyShopPrices['little-anchor']}),
    entry(3,{type:'buy',item:'c1-kelp'}),entry(4,{type:'equip',item:'little-anchor',equipped:true})];
  const checkpoint=start+5*COIN_HOUR;
  e.db.exec("DELETE FROM ocean_events; DELETE FROM config WHERE key IN ('oceanLegacyThrough','oceanCreditedThrough')");
  const insert=e.db.prepare('INSERT INTO ocean_events VALUES (?,?)');
  for(const r of rows)insert.run(r.id,JSON.stringify(r));
  if(version===2)e.db.prepare("INSERT INTO config VALUES ('oceanCreditedThrough',?)").run(String(checkpoint));
  snapshot.ocean={version,entries:rows,...(version===2?{creditedThrough:checkpoint}:{})};
  close(e);clock.t=checkpoint+1234;
  return {...env,backup:envelope(snapshot),snapshot,rows};
}
for(const version of [1,2])test('SQLite and restored v'+version+' keep old production, fractions, receipts and inventory before switching to slower rates',t=>{
  const {open,close,clock,backup}=retiredStore(t,version);
  let old=open('old');const copy=open('copy');copy.import(backup);
  const v1Rate=legacyFishCoinRate('c1-clownfish'),newRate=fishCoinRate('c1-clownfish');
  const pocket=WELCOME_COINS+5*v1Rate-legacyShopPrices['little-anchor']-legacyShopPrices['c1-kelp'];
  const atUpgrade=old.economy();
  assert.equal(atUpgrade.balance,pocket);assert.equal(atUpgrade.remainder,1234*v1Rate);
  assert.equal(atUpgrade.coinsPerHour,newRate);assert.deepEqual(atUpgrade.equipped,['little-anchor']);
  assert.deepEqual(copy.economy(),atUpgrade);
  const modern=old.export();assert.equal(JSON.parse(JSON.parse(modern).payload).ocean.version,3);
  clock.t+=23*COIN_HOUR;copy.import(backup);copy.import(modern);
  const later=old.economy();assert.equal(later.balance,pocket+23*newRate);assert.deepEqual(copy.economy(),later);
  const blank=open('blank');blank.import(modern);assert.deepEqual(blank.economy(),later);
  close(old);clock.t-=12*COIN_HOUR;old=open('old');
  assert.deepEqual(old.economy(),later);
});

test('merging different upgrade times preserves the latest proven old earnings once and never reprices a modern stock period',t=>{
  const {open,clock,backup}=retiredStore(t,2);
  const early=open('early'),late=open('late');early.import(backup);const base=early.economy();
  clock.t+=24*COIN_HOUR;late.import(backup);
  const lateBalance=late.economy();assert.equal(lateBalance.balance,base.balance+24*legacyFishCoinRate('c1-clownfish'));
  early.import(late.export());late.import(early.export());
  assert.deepEqual(early.economy(),lateBalance);assert.deepEqual(late.economy(),lateBalance);
  setFish(early,['c1-whale']);const stock=early.economy();
  clock.t+=COIN_HOUR*40;
  const stillOld=open('stillOld');stillOld.import(backup);
  early.import(stillOld.export());
  assert.equal(early.economy().balance,stock.balance+40*fishCoinRate('c1-whale'));
});

test('a current receipt at a retired price is rejected atomically',t=>{
  const {open}=setup(t),a=open('a'),b=open('b');a.buyItem('little-anchor');
  const payload=JSON.parse(JSON.parse(a.export()).payload);
  const action=payload.ocean.entries.find(e=>e.action.type==='buy').action;action.paid=legacyShopPrices[action.item];
  const original=b.export();assert.throws(()=>b.import(envelope(payload)),/价格/);assert.equal(b.export(),original);
  delete action.edition;assert.throws(()=>b.import(envelope(payload)),/收据/);assert.equal(b.export(),original);
});

test('all 160 residents increase production, the same stock earns equally in any order, and preview duplicates earn nothing extra',()=>{
  const ids=CHAPTERS.flatMap(c=>c.rewards);
  let prior=0;
  for(let i=1;i<=ids.length;i++){
    const rate=tankCoinRate(ids.slice(0,i));assert.ok(rate>prior);prior=rate;
  }
  assert.equal(tankCoinRate(ids.slice(0,8)),8);
  assert.equal(tankCoinRate(ids.slice(0,24)),12);
  assert.equal(tankCoinRate(ids.slice(0,64)),28.25);
  assert.equal(tankCoinRate(ids),65.75);
  assert.equal(tankCoinRate(ids.toReversed()),65.75);
  assert.equal(tankCoinRate([...ids,...ids,'c0-missing']),65.75);
});

test('automatically posted coins survive a restart and a backward clock before the first purchase',t=>{
  const {open,close,clock}=setup(t);
  let e=open();earn(e,clock.t-100);setFish(e,['c1-clownfish']);
  clock.t+=COIN_HOUR+201;
  const viewed=e.economy();const anchor=clock.t;
  close(e);clock.t-=COIN_HOUR/2;e=open();
  assert.deepEqual(e.economy(),viewed);
  e.buyItem(cheapest().id);assert.equal(e.economy().balance,viewed.balance-cheapest().price);
  clock.t=anchor;assert.equal(e.economy().balance,viewed.balance-cheapest().price);
});

test('fractional rates price a growing tank exactly at the next coin, through restocking, restart, and backup',t=>{
  const {open,close,clock}=setup(t);let e=open();
  for(let i=0;i<3;i++)earn(e,start-3000+i*100,'round'+i);
  const ids=CHAPTERS.slice(0,2).flatMap(c=>c.rewards);
  setFish(e,ids.slice(0,9));const startView=e.economy();assert.equal(startView.coinsPerHour,8.25);
  clock.t+=333333;
  assert.equal(e.economy().remainder,333333*8.25);
  setFish(e,ids.slice(0,8));const before=e.economy();
  close(e);e=open();const b=open('copy');b.import(e.export());
  assert.deepEqual(e.economy(),before);assert.deepEqual(b.economy(),before);
  clock.t=before.nextCoinAt-1;assert.equal(projectedBalance(before,clock.t),WELCOME_COINS);
  clock.t++;assert.equal(e.economy().balance,WELCOME_COINS+1);
  assert.equal(e.economy().balance,projectedBalance(before,clock.t));assert.deepEqual(e.economy(),b.economy());
});

test('partner goods debit once, retain their ownership through restore and never enter the aquarium layout',t=>{
  const {open,clock}=setup(t);const a=open();
  assert.throws(()=>a.buyItem('partner-surf'),/金币不足/);
  earn(a,clock.t-50);setFish(a,['c1-whale','c1-clownfish']);
  const before=a.economy();
  clock.t+=Math.ceil(18000/before.coinsPerHour)*COIN_HOUR;
  const budget=a.economy().balance;
  for(const id of ['partner-surf','partner-coffee','partner-sakura','partner-bow','partner-bed']){
    a.buyItem(id);a.buyItem(id);
    assert.throws(()=>a.equipItem(id,true),/伙伴用品/);
    assert.throws(()=>a.setPreferences(a.preferences(),[id]),/伙伴用品/);
  }
  const receipt=a.economy();
  assert.equal(receipt.balance,budget-6200-2600-4800-760-1350);
  assert.deepEqual(receipt.equipped,[]);
  assert.equal(receipt.coinsPerHour,before.coinsPerHour);
  const b=open('restored');const backup=a.verifiedExport();
  b.import(backup);b.import(backup);
  assert.deepEqual(b.economy(),receipt);
});

test('v3.4 frame purchases are atomic, replace each other and restore without charging again',t=>{
  const {open,clock}=setup(t),a=open();
  assert.throws(()=>a.buyItem('frame-amber',true),/金币不足/);
  earn(a,clock.t-50);setFish(a,CHAPTERS[0].rewards);
  const initial=a.economy();
  clock.t+=2000*24*COIN_HOUR;
  const budget=a.economy().balance;
  for(const id of ['frame-amber','frame-laurel','frame-celestial']){
    a.buyItem(id,true);a.buyItem(id,true);
    assert.deepEqual(a.economy().equipped,[id]);
  }
  a.equipItem('frame-amber',true);
  const receipt=a.economy();
  assert.equal(receipt.balance,budget-300000);
  assert.deepEqual(receipt.equipped,['frame-amber']);
  assert.equal(receipt.coinsPerHour,initial.coinsPerHour);
  const b=open('restored'),backup=a.verifiedExport();
  b.import(backup);b.import(backup);
  assert.deepEqual(b.economy(),receipt);
});
