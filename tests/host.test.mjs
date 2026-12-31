import test from 'node:test';import assert from 'node:assert/strict';import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {Context} from '@deepseek-ai/cordis';
import {WhaleTrail} from '../lib/index.js';
import {SHOP_ITEMS} from '../src/shop-catalog.ts';
import {WELCOME_COINS} from '../src/economy.ts';
import {additionalRewards} from '../src/marine-fish.ts';
test('the real Cordis Host service returns JSON snapshot data without a manual progress command',async()=>{
 const ctx=new Context();ctx.provide('sessionPersistence',{list:async()=>[]});
 const service=new WhaleTrail(ctx,{dataRoot:mkdtempSync(join(tmpdir(),'whale-host-')),profileId:'test',timezone:'Asia/Shanghai',scanHistory:true});
 const result=await service.request({type:'snapshot'});assert.equal(result.type,'view');assert.equal(result.data?.metrics?.days,0);assert.ok(JSON.stringify(result).includes('hidden-placeholder.svg'));await assert.rejects(service.request({type:'complete',id:'s',done:true}));assert.equal(result.data.metrics.dialogues,0);assert.equal(result.data.tasks,undefined);service.engine.close();
});

test('local preview places every reward in the tank independently of real unlocks, preferences and backups',async t=>{
 const dataRoot=mkdtempSync(join(tmpdir(),'whale-preview-'));
 const services=[];
 function start(profileId) {
  const service=new WhaleTrail(new Context(),{dataRoot,profileId,timezone:'Asia/Shanghai',scanHistory:false});
  services.push(service);
  return service;
 }
 t.after(()=>{for(const s of services) s.engine.close();rmSync(dataRoot,{recursive:true,force:true});});
 const profile=start('test'),other=start('other');
 const snapshot=async service=>(await service.request({type:'snapshot'})).data;
 const baseline=await snapshot(profile);
 const custom={...baseline.preferences,aquarium:{...baseline.preferences.aquarium,density:62}};
 await profile.request({type:'preferences',preferences:custom});
 const backup=async()=>(await profile.request({type:'backup'})).text;
 const originalBackup=await backup();
 const requestPreview=(aquarium)=>profile.request({type:'preview-aquarium',aquarium});
 assert.equal(baseline.previewAquarium,undefined);
 await assert.rejects(requestPreview(custom.aquarium),/disabled/);
 const marker=join(dataRoot,'profiles','test','aquarium-preview.enabled');
 writeFileSync(marker,'',{mode:0o600});
 const full=await snapshot(profile);
 const ids=full.collection.chapters.flatMap(c=>c.rewards);
 assert.ok(ids.length>=160);assert.deepEqual(full.previewAquarium.selected,ids);
 assert.equal(full.previewAquarium.enabled,true);assert.equal(full.previewAquarium.density,62);
 assert.deepEqual(full.preferences,custom);
 assert.equal(full.economy.coinsPerHour,0);assert.equal(full.economy.balance,WELCOME_COINS);assert.ok(!('pending' in full.economy));
 assert.deepEqual(full.collection,baseline.collection);assert.deepEqual(full.earned,baseline.earned);
 assert.equal((await snapshot(other)).previewAquarium,undefined);
 await assert.rejects(profile.request({type:'preferences',preferences:{...custom,aquarium:full.previewAquarium}}),/locked decor/);
 await assert.rejects(requestPreview({...full.previewAquarium,selected:['cheat']}),/unknown preview decor/);
 const oldFile=join(dataRoot,'profiles','test','aquarium-preview.json');
 const newFish=new Set(full.collection.chapters.flatMap(chapter=>additionalRewards(chapter.id).map(kind=>chapter.id+'-'+kind)));
 const oldDecor=SHOP_ITEMS.filter(i=>i.legacyChapterId).map(i=>i.id);
 const previousFull=[...ids.filter(id=>!newFish.has(id)),...oldDecor];
 assert.equal(previousFull.length,78);
 writeFileSync(oldFile,JSON.stringify({...full.previewAquarium,selected:previousFull}));
 assert.deepEqual((await snapshot(profile)).previewAquarium.selected,ids);
 writeFileSync(oldFile,JSON.stringify({...full.previewAquarium,selected:['c1-clownfish','c1-kelp','c1-whale','c15-tubeworm']}));
 assert.deepEqual((await snapshot(profile)).previewAquarium.selected,['c1-clownfish','c1-whale']);
 // Reads migrate retired choices before applying the current catalogue length limit.
 for(const chosen of [[...ids].reverse(), ['c1-clownfish'], []]) {
  const surviving={...full.previewAquarium,selected:chosen,enabled:false,density:79};
  writeFileSync(oldFile,JSON.stringify({...surviving,selected:['c15-vampiresquid',...chosen,'c15-anglerfish']}));
  assert.deepEqual((await snapshot(profile)).previewAquarium,surviving);
 }
 await assert.rejects(requestPreview({...full.previewAquarium,selected:['c15-vampiresquid']}),/unknown preview decor/);
 const subset={...full.previewAquarium,selected:ids.slice(1),speed:1.5};
 assert.deepEqual((await requestPreview(subset)).data.previewAquarium,subset);
 assert.deepEqual((await snapshot(start('test'))).previewAquarium,subset);
 assert.equal(await backup(),originalBackup);
 rmSync(marker);
 await assert.rejects(requestPreview(subset),/disabled/);
 const restored=await snapshot(profile);
 assert.deepEqual(restored.preferences,custom);assert.equal(restored.previewAquarium,undefined);
 assert.deepEqual(restored.collection,baseline.collection);
});

test('the shop exposes one authoritative wallet to the desktop HUD and strict RPC commands',async t=>{
 const dataRoot=mkdtempSync(join(tmpdir(),'whale-shop-host-'));
 const service=new WhaleTrail(new Context(),{dataRoot,profileId:'demo',timezone:'Asia/Shanghai',scanHistory:false});
 t.after(()=>{service.engine.close();rmSync(dataRoot,{recursive:true,force:true});});
 const send=request=>service.request(request);
 const first=await send({type:'aquarium-status'});
 assert.deepEqual(Object.keys(first).sort(),['badgeCount','dialogues','economy','profileId','reefStamp']);
 assert.ok(first.reefStamp.length<=14);
 const cheap=SHOP_ITEMS.find(i=>i.category==='regular'&&!i.badgeId&&i.price<first.economy.balance);
 await assert.rejects(send({type:'buy-item',itemId:cheap.id,price:0}));
 await Promise.all([send({type:'buy-item',itemId:cheap.id}),send({type:'buy-item',itemId:cheap.id})]);
 const placed=await send({type:'equip-item',itemId:cheap.id,equipped:true});
 const hud=await send({type:'aquarium-status'});
 assert.equal(placed.data.profileId,'demo');
 assert.equal(hud.economy.balance,first.economy.balance-cheap.price);
 assert.deepEqual(hud.economy.equipped,[cheap.id]);
 await assert.rejects(send({type:'collect-coins'}));
 await assert.rejects(send({type:'set-namecard',card:{badgeIds:[],signature:''}}));
});

test('snapshots omit image data and artwork is strictly restricted to requested visible badges',async t=>{
 const dataRoot=mkdtempSync(join(tmpdir(),'whale-art-host-'));
 const service=new WhaleTrail(new Context(),{dataRoot,profileId:'gallery',timezone:'Asia/Shanghai',scanHistory:false});
 t.after(()=>{service.engine.close();rmSync(dataRoot,{recursive:true,force:true});});
 const send=request=>service.request(request);
 const first=(await send({type:'snapshot'})).data;
 assert.deepEqual(first.art,{});
 const secret=first.unearned.find(b=>b.family==='hidden');
 const request=await send({type:'badge-art',ids:['days.1',secret.id,'../catalog.json','days.1','unlisted']});
 assert.deepEqual(Object.keys(request.art),['days.1']);
 assert.match(request.art['days.1'],/^data:image\/webp;base64,/);
 await assert.rejects(send({type:'badge-art',ids:Array(97).fill('days.1')}));
 const placed=(await send({type:'buy-item',itemId:'c1-kelp',equipped:true})).data;
 assert.deepEqual(placed.economy.equipped,['c1-kelp']);
 assert.deepEqual(placed.art,{});
 assert.equal(JSON.stringify(placed).includes('base64,'),false);
 const empty=await send({type:'set-aquarium',aquarium:first.preferences.aquarium,equipped:[]});
 assert.deepEqual(empty.economy.equipped,[]);
 const backup=(await send({type:'backup'})).text;
 const invalid=JSON.parse(backup);invalid.checksum='invalid';
 await assert.rejects(send({type:'restore',text:JSON.stringify(invalid)}),/校验和/);
 await assert.rejects(send({type:'inspect',text:'private text'}),error=>/备份内容/.test(error.message)&&!error.message.includes('private text'));
 const restored=(await send({type:'restore',text:backup})).data;
 assert.deepEqual(restored.economy.owned,['c1-kelp']);
});
