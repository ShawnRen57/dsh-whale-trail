import test from 'node:test';import assert from 'node:assert/strict';import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {Context} from '@deepseek-ai/cordis';
import {WhaleTrail} from '../lib/index.js';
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
 const custom={...baseline.preferences,aquarium:{...baseline.preferences.aquarium,density:62},card:{badgeIds:[],signature:'航海中'}};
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
 assert.equal(ids.length,36);assert.deepEqual(full.previewAquarium.selected,ids);
 assert.equal(full.previewAquarium.enabled,true);assert.equal(full.previewAquarium.density,62);
 assert.deepEqual(full.preferences,custom);
 assert.deepEqual(full.collection,baseline.collection);assert.deepEqual(full.earned,baseline.earned);
 assert.equal((await snapshot(other)).previewAquarium,undefined);
 await assert.rejects(profile.request({type:'preferences',preferences:{...custom,aquarium:full.previewAquarium}}),/locked decor/);
 await assert.rejects(requestPreview({...full.previewAquarium,selected:['cheat']}),/unknown preview decor/);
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
