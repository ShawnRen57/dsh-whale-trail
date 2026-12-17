import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Engine} from '../src/engine.ts';
import {COIN_HOUR} from '../src/economy.ts';
import {CHAPTERS} from '../src/collection.ts';
import {PERSONA_CODES,personaFor} from '../src/year-personas.ts';
import {personaOutfits,partnerItems,partnerProduct,personaOutfit,outfitPersona,outfitBadge,isPersonaOutfit} from '../src/partner-catalog.ts';
import {wardrobe,canWear,accessory,outfits} from '../src/partner.ts';
import {goals,furnishings} from '../src/client/shop-rules.ts';

const fixture=(t)=>{
 const folder=mkdtempSync(join(tmpdir(),'persona-wallet-'));
 const clock={t:Date.parse('2026-01-01T03:00:00Z')};
 function open(name){
  const e=new Engine(join(folder,name+'.sqlite'),{profileId:'demo',timezone:'Asia/Shanghai',now:()=>clock.t});
  return e;
 }
 const a=open('a'),b=open('b');
 t.after(()=>{a.close();b.close();rmSync(folder,{recursive:true,force:true});});
 const events=[];
 for(let turn=1;turn<=3;turn++){
  for(const [type,data] of [['turn/start',{turn}],['user/message',{source:{kind:'user'},content:'hello'}],['assistant/message',{turn,message:{content:'hi'}}],['turn/end',{turn,reason:{kind:'completed'}}]]){
   events.push({seq:events.length,type,data,time:clock.t-300+events.length});
  }
 }
 a.ingest('log',events);
 const p=a.preferences();
 a.setPreferences({...p,aquarium:{...p.aquarium,selected:[...CHAPTERS[0].rewards]}});
 assert.equal(a.economy().coinsPerHour,8);
 return {a,b,clock};
};
const edit=(text,modify)=>{
 const file=JSON.parse(text),data=JSON.parse(file.payload);
 const receipt=data.ocean.entries.find(r=>r.action.type==='buy'&&r.action.item==='partner-mbti-isfj');
 assert.ok(receipt);
 modify(receipt,data);
 file.payload=JSON.stringify(data);file.checksum=createHash('sha256').update(file.payload).digest('hex');
 return JSON.stringify(file);
};

test('the 16 developer outfits follow their own badge codes, never a companion flag or a free token',()=>{
 const catalog=JSON.parse(readFileSync(new URL('../assets/catalog.json',import.meta.url),'utf8'));
 assert.equal(personaOutfits.length,16);assert.equal(new Set(personaOutfits).size,16);
 assert.deepEqual(outfits.filter(isPersonaOutfit),personaOutfits);
 assert.equal(isPersonaOutfit('mbti-xxxx'),false);
 for(const code of PERSONA_CODES){
  const style=personaOutfit(code),badge='mbti.'+code.toLowerCase(),id=partnerProduct(style);
  assert.equal(outfitPersona(style),code);
  assert.equal(outfitBadge(style),badge);
  assert.equal(id,'partner-mbti-'+code.toLowerCase());
  const item=partnerItems.find(x=>x.id===id);
  assert.equal(item.price,5200);assert.equal(item.slot,'partner');
  assert.equal(item.badgeId,badge);
  assert.equal(catalog.find(x=>x.id===badge)?.name,personaFor(code).name);
  assert.equal(item.enName,code+' · '+personaFor(code,true).name);
  assert.ok(goals.includes(item));assert.ok(!furnishings.includes(item));
  assert.equal(canWear(style,wardrobe([{id:badge}]),true),false);
  assert.equal(canWear(style,wardrobe([{id:badge}],['partner-surf']),true),false);
  assert.equal(canWear(style,wardrobe([{id:badge}],[id])),true);
  assert.equal(accessory(style,'rain'),style);
 }
});

test('a personal reveal and sufficient earned coins are both required, replaying a purchase is free',t=>{
 const {a,b,clock}=fixture(t);
 const id='partner-mbti-isfj';
 assert.throws(()=>a.buyItem(id),/徽章/);
 assert.equal(a.revealPersona(2026),true);
 assert.ok(a.view().earned.some(x=>x.id==='mbti.isfj'));
 assert.throws(()=>a.buyItem(id),/金币不足/);
 clock.t+=650*COIN_HOUR;
 const wallet=a.economy();assert.ok(wallet.balance>=5200);
 assert.throws(()=>a.buyItem('partner-mbti-infj'),/徽章/);
 assert.throws(()=>a.buyItem(id,true),/伙伴用品/);
 assert.deepEqual(a.economy(),wallet);
 a.buyItem(id);a.buyItem(id);
 const receipt=a.economy();
 assert.equal(receipt.balance,wallet.balance-5200);
 assert.deepEqual(receipt.owned,[id]);
 assert.deepEqual(receipt.equipped,[]);
 assert.equal(receipt.decorByYear,undefined);
 assert.throws(()=>a.setPreferences(a.preferences(),[id]),/伙伴用品/);
 const archive=a.verifiedExport();
 b.import(archive);b.import(archive);
 assert.deepEqual(b.economy(),receipt);
 assert.ok(canWear('mbti-isfj',wardrobe(b.view().earned,b.economy().owned)));
});

test('a re-signed backup cannot turn an invalid outfit, underpayment or premature receipt into ownership',t=>{
 const {a,b,clock}=fixture(t);
 clock.t+=650*COIN_HOUR;
 assert.equal(a.revealPersona(2026),true);
 a.buyItem('partner-mbti-isfj');
 const archive=a.export(),before=b.economy();
 for(const mutate of [
   r=>{r.action.paid=1;},
   r=>{r.action.item='partner-mbti-intp';},
   r=>{r.at--;},
   r=>{delete r.action.edition;delete r.action.paid;},
 ]){
   assert.throws(()=>b.import(edit(archive,mutate)));
   assert.deepEqual(b.economy(),before);
   assert.equal(b.view().earned.length,0);
 }
 b.import(archive);assert.deepEqual(b.economy(),a.economy());
});
