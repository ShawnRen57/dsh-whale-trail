import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir, mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {Context} from '@deepseek-ai/cordis';
import {WhaleTrail} from '../lib/index.js';
import {spriteCache} from '../src/client/sheets.ts';
import {badgeName} from '../src/client/badge-names.ts';
import React from 'react';
import {JSDOM} from 'jsdom';
import {addBadgeMenu,watchAccountMenu} from '../qa/ui-test.mjs';

test('3.4 production build only references bundled digest-addressed sheets, no path traversal',async t=>{
 const temp=await mkdtemp(join(tmpdir(),'whale-sprite-'));
 const ctx=new Context();ctx.provide('sessionPersistence',{list:async()=>[]});
 const service=new WhaleTrail(ctx,{dataRoot:temp,profileId:'test',timezone:'Asia/Shanghai',scanHistory:false});
 t.after(async()=>{service.engine.close();await rm(temp,{recursive:true,force:true})});
 const client=await readFile('lib/client.js','utf8');
 const keys=new Set([...client.matchAll(/whale-sheet:([a-f0-9]{64})/g)].map(m=>m[1]));
 assert.ok(keys.size>50);
 assert.ok(Buffer.byteLength(client)<20*1024**2);
 const paths=new Set(await readdir('lib/sprites'));
 for(const digest of keys){
   assert.ok(paths.has(digest+'.webp'));
   const response=await service.request({type:'sprite',digest});
   assert.equal(response.digest,digest);
   assert.equal(createHash('sha256').update(Buffer.from(response.webp,'base64')).digest('hex'),digest);
 }
 for(const digest of ['../index.js','0'.repeat(64),'a'.repeat(65),'Z'.repeat(64)])
    await assert.rejects(service.request({type:'sprite',digest}));
});
test('3.4 sprite reads share work, bound concurrency, evict, support retries and clean shutdown',async()=>{
 let running=0,max=0,calls=0,fail=true;
 const cache=spriteCache(async digest=>{
   calls++;running++;max=Math.max(running,max);
   await new Promise(r=>setTimeout(r,1));running--;
   if(digest==='bad'&&fail){fail=false;throw Error('retry');}
   return {digest,webp:'UklGRtest'};
 },40);
 const first=cache.resolve('a');
 assert.equal(first,cache.resolve('a'));
 await Promise.all(['a','b','c','d','e','f'].map(id=>cache.resolve(id)));
 assert.equal(max,3);assert.equal(calls,6);
 await cache.resolve('a');assert.equal(calls,7);
 await cache.resolve('a');assert.equal(calls,7);
 await assert.rejects(cache.resolve('bad'),/retry/);
 await cache.resolve('bad');
 const jobs=Array.from({length:8},(_,i)=>cache.resolve(String(i)));
 cache.close();
 for(const result of await Promise.allSettled(jobs)) assert.equal(result.status,'rejected');
});
test('every published badge has a display title in both locales',async()=>{
 const catalog=JSON.parse(await readFile('assets/catalog.json','utf8'));
 for(const b of catalog){
   assert.match(badgeName(b,true),/^[^\p{Script=Han}]+$/u,b.id);
   assert.equal(badgeName(b,false),b.name);
 }
});
test('extra native actions before settings, keyboard order and linked menus survive host upgrades',()=>{
 const actions=['account','settings','more','contact','logout'];
 const tree=React.createElement('menu',{items:actions.map(id=>({id}))});
 const enhanced=addBadgeMenu(tree,'My badges',()=>{});
 assert.deepEqual(enhanced.props.items.map(i=>i.id),['account','settings','whale-trail','more','contact','logout']);
 assert.equal(addBadgeMenu(enhanced,'My badges',()=>{}),enhanced);
 const menu='<button role="menuitem">Profile</button><button role="menuitem">Settings</button><button role="menuitem">Extra</button><button role="menuitem">Feedback</button>';
 const {window}=new JSDOM('<button data-signed-out data-collapsed aria-haspopup="menu" aria-controls="linked" aria-expanded="true"></button><div role="menu" data-anchor-side="top">'+menu+'</div><div role="menu" id="linked">'+menu+'</div>');
 const doc=window.document;
 const dispose=watchAccountMenu(doc,seat=>{if(seat)seat.button.textContent='My badges'},()=>{});
 assert.equal(doc.querySelectorAll('[data-whale-menu-item]').length,1);
 assert.equal(doc.querySelector('#linked [data-whale-menu-item]').previousElementSibling.textContent,'Settings');
 dispose();assert.equal(doc.querySelectorAll('[data-whale-menu-item]').length,0);
 window.close();
});
