import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {Context} from '@deepseek-ai/cordis';
import {WhaleTrail} from '../lib/index.js';
import {requestSchema} from '../src/remote.ts';
import {PERSONA_CODES} from '../src/year-personas.ts';
import {createHash} from 'node:crypto';
import sharp from 'sharp';

test('the review RPC only accepts the active profile and a year, not a gallery selection',async t=>{
 const root=mkdtempSync(join(tmpdir(),'keeper-rpc-')),ctx=new Context();
 const service=new WhaleTrail(ctx,{dataRoot:root,profileId:'review',timezone:'Asia/Shanghai',scanHistory:false});
 t.after(async()=>{await ctx.fiber.dispose();rmSync(root,{recursive:true,force:true});});
 const time=Date.parse('2025-06-01T01:00:00Z');
 const request={type:'review-year',profile:'review',year:2025};
 const events=[];
 for(let turn=1;turn<=3;turn++){
  const add=(type,data)=>events.push({type,seq:events.length,time:time+events.length,data});
  add('turn/start',{turn});add('user/message',{source:{kind:'user'},content:'private'});
  add('assistant/message',{turn,message:{content:'private'},usage:{totalTokens:10}});
  add('turn/end',{turn,reason:{kind:'completed'}});
 }
 await service.request({type:'snapshot'});
 service.engine.ingest('thread',events);
 for(const extra of [{code:'INTJ'},{id:'mbti.intj'},{year:2025.5},{year:99999}])
  assert.equal(requestSchema.safeParse({...request,...extra}).success,false);
 await assert.rejects(service.request({...request,profile:'other'}),/profile changed/);
 const before=(await service.request({type:'snapshot'})).data;
 const letter={...request,type:'year-letter',english:false};
 await assert.rejects(service.request({...letter,profile:'other'}),/profile changed/);
 assert.equal(await service.request(letter),null);
 const poem={lines:['wave','reef','light','home'],wish:'See you next year.'};
 let calls=0;
 ctx.provide('agentDefaultModel',{currentSelection:()=>({provider:'sim',model:'small'})});
 ctx.provide('llm',{prepareCall:async()=>({config:{},async *stream(args){
  calls++;
  assert.doesNotMatch(JSON.stringify(args),/thread|private|review|usage/);
  yield {type:'text-delta',index:0,text:JSON.stringify(poem)};
  yield {type:'finish',reason:{kind:'stop'}};
 }})});
 const preview=await service.request(letter);
 assert.equal(preview.model,'sim / small');
 assert.equal(calls,0);
 assert.equal(before.dialogueDays['2025-06-01'],3);
 const confirmed={...letter,ticket:preview.ticket};
 assert.deepEqual(await service.request(confirmed),poem);
 assert.equal(await service.request(confirmed),null);
 assert.equal(calls,1);
 assert.doesNotMatch(JSON.stringify(await service.request({type:'backup'})),/See you next year|sim \/ small/);
 const ids=before.unearned.filter(b=>b.family==='mbti').map(b=>b.id);
 assert.equal(ids.length,16);
 const {art}=await service.request({type:'badge-art',ids});
 assert.equal(new Set(Object.values(art)).size,16);
 assert.equal(service.engine.view().earned.some(b=>b.family==='mbti'),false);
 const view=(await service.request(request)).data;
 const earned=v=>v.earned.filter(b=>b.family==='mbti');
 assert.deepEqual(earned(view).map(b=>b.id),['mbti.isfj']);
 assert.deepEqual(earned((await service.request(request)).data),earned(view));
 assert.equal(view.economy.balance,before.economy.balance);
 assert.doesNotMatch(JSON.stringify(await service.request({type:'backup'})),/private/);
});

test('all 16 portraits and their seals have distinct visible art, with transparent cell gutters',async()=>{
 const img=sharp('src/client/art/keepers.webp');
 const {width,height,hasAlpha}=await img.metadata();
 assert.deepEqual([width,height,hasAlpha],[1280,1280,true]);
 const portraits=new Set(),seals=new Set();
 const digest=b=>createHash('sha256').update(b).digest('hex');
 for(const [i,code] of PERSONA_CODES.entries()){
   const bytes=await img.clone().extract({left:i%4*320,top:Math.floor(i/4)*320,width:320,height:320}).raw().toBuffer();
   let area=0;
   for(let n=3;n<bytes.length;n+=4){
     if(bytes[n]<128)continue;
     const pixel=(n-3)/4;
     assert.ok(pixel%320>=2&&pixel%320<318&&pixel>=640&&pixel<318*320,code);
     area++;
   }
   assert.ok(area>20000,code);
   portraits.add(digest(bytes));
   const centre=await sharp('assets/web/mbti.'+code.toLowerCase()+'.webp').extract({left:120,top:120,width:144,height:120}).raw().toBuffer();
   seals.add(digest(centre));
 }
 assert.equal(portraits.size,16);assert.equal(seals.size,16);
});
