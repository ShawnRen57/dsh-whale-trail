import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {BadgeDialog,zh} from '../qa/ui-test.mjs';
import {voyageYears} from '../src/voyage-year.ts';

async function mount(t,withRounds=false){
 const {window}=new JSDOM('<div id="root"></div>',{url:'https://local.invalid',pretendToBeVisual:true});
 const {document}=window;
 const globals={window,document,HTMLElement:window.HTMLElement,Image:window.Image,IS_REACT_ACT_ENVIRONMENT:true};
 const previous=new Map(Object.keys(globals).map(k=>[k,globalThis[k]]));
 Object.assign(globalThis,globals);
 window.HTMLCanvasElement.prototype.getContext=()=>null;
 const root=createRoot(document.getElementById('root'));
 t.after(async()=>{
   await act(async()=>root.unmount());
   window.close();
   for(const [k,v] of previous)if(v===undefined)delete globalThis[k];else globalThis[k]=v;
 });
 const collection={chapters:[],unlockedDecor:[]};
 const days=['2025-05-12','2026-05-12'],log=days.map(date=>({time:Date.parse(date),feature:{usage:100}}));
 const years=voyageYears('2026-05-12',at=>new Date(at).toISOString().slice(0,10),days,log,withRounds?log.map(r=>({time:r.time,session:'confidential'})):[],[],collection,'UTC',Date.parse('2026-05-13'));
 const data={profileId:'sample',timezone:'UTC',years,earned:[],unearned:[],activeDates:days,
  metrics:{days:2,streak:0,bestStreak:1,dialogues:0,tokens:200},warnings:[],art:{},collection,
  preferences:{aquarium:{enabled:false,selected:[],reducedMotion:true}}};
 const calls=[];
 const api={snapshot:async()=>data,yearSpend:async(profile,year)=>{
   calls.push(year);
   return {year,tokens:100,yuan:.0001,tasks:[{title:'private-'+year,tokens:100}],assumedSplit:0,assumedModel:0};
 }};
 const render=async profileId=>{
   data.profileId=profileId;
   await act(async()=>root.render(React.createElement(BadgeDialog,{key:profileId,api,copy:zh,onClose:()=>{}})));
 };
 await render('sample');
 const find=(selector,text='')=>[...document.querySelectorAll(selector)].find(e=>e.textContent.includes(text));
 const click=async(selector,text)=>{
   const el=find(selector,text);
   assert.ok(el,selector+' '+(text??''));
   await act(async()=>el.click());
 };
 const page=chapter=>click('.wt-turn [aria-label="'+chapter+'"]');
 return {window,api,find,click,calls,page,render};
}

test('passport reads task titles on demand, reuses the matching annual projection and remembers only share flags per profile',async t=>{
 const {window,find,click,calls,page,render}=await mount(t);
 window.localStorage.setItem('whale-trail.share.v1.sample',JSON.stringify({tokens:true,names:true,seal:true}));
 const named=()=>find('.wt-print-options label','显示任务名称').querySelector('input').checked;
 await click('.wt-pass');
 await page('相遇');
 assert.deepEqual(calls,[]);
 await page('工坊');
 assert.deepEqual(calls,[2026]);
 assert.match(find('.wt-work-row').textContent,/private-2026/);
 await page('分享');
 assert.equal(named(),false);
 assert.doesNotMatch(find('.wt-print').textContent,/private-/);
 await click('.wt-print-options label','显示任务名称');
 assert.equal(named(),true);
 assert.equal(find('.wt-share-scope').dataset.named,'true');
 await click('.wt-share-scope summary');
 assert.equal(find('.wt-share-scope li').textContent,'private-2026');
 await click('.wt-print-options label','显示任务名称');
 await page('人格');
 await page('分享');
 assert.equal(named(),false);
 assert.equal(find('.wt-share-scope').dataset.named,'false');
 assert.equal(find('.wt-share-scope li'),undefined);
 assert.doesNotMatch(find('.wt-print').textContent,/private-/);
 await click('.wt-print-options label','显示任务名称');
 assert.equal(named(),true);
 await click('.wt-year-top button','2025');
 await page('分享');
 assert.equal(named(),false);
 await click('.wt-year-top button','2026');
 await page('分享');
 assert.equal(named(),false);
 await click('.wt-print-options label','用量与估算费用');
 await click('.wt-year-top button','2025');
 await page('分享');
 assert.equal(find('.wt-print-options input').checked,false);
 assert.deepEqual(calls,[2026,2025,2026]);
 await click('.wt-year-top button','我的徽章');
 await click('.wt-pass');
 await page('分享');
 assert.deepEqual(calls,[2026,2025,2026]);
 assert.equal(find('.wt-print-options input').checked,false);
 await click('.wt-print-options input');
 assert.deepEqual(calls,[2026,2025,2026,2026]);
 assert.equal(named(),false);
 assert.doesNotMatch(JSON.stringify(window.localStorage),/private-/);
 await render('another');
 await click('.wt-pass');
 await page('分享');
 assert.equal(named(),false);
});

test('a stale response cannot expose titles from another year, and unavailable usage can be retried',async t=>{
 const {api,click,find,page}=await mount(t);
 const read=api.yearSpend;
 let resolve;
 api.yearSpend=()=>new Promise(res=>{resolve=res;});
 await click('.wt-pass');
 await page('工坊');
 await click('.wt-year-top button','2025');
 api.yearSpend=async()=>({year:2026,tokens:100,tasks:[{title:'wrong-year',tokens:100}]});
 await page('工坊');
 await act(async()=>resolve(await read('sample',2026)));
 assert.equal(find('.wt-work-row'),undefined);
 api.yearSpend=read;
 await click('.wt-work-statement button','重新读取年度明细');
 assert.match(find('.wt-work-row').textContent,/private-2025/);
});
test('annual letters require explicit review and are not stored or carried over to other years',async t=>{
 const {window,api,click,page,find,calls}=await mount(t,true);
 let sent=0;
 api.previewLetter=async()=>({ticket:'one-use',model:'test-model',facts:'年份 · 2026'});
 api.composeLetter=async(...args)=>{
  sent++;
  assert.deepEqual(args,['sample',2026,false,'one-use']);
  return {lines:['海边的信','风','月','潮'],wish:'回到初见时。'};
 };
 await click('.wt-pass');
 await page('来信');
 await click('.wt-letter button','请 AI');
 assert.match(find('.wt-letter-consent').textContent,/test-model/);
 await click('.wt-letter button','取消');
 assert.equal(sent,0);
 await click('.wt-letter button','请 AI');
 await click('.wt-letter button','发送摘要');
 assert.equal(sent,1);
 assert.match(find('.wt-letter').textContent,/海边的信/);
 await click('.wt-year-top button','2025');
 await page('来信');
 assert.doesNotMatch(find('.wt-letter').textContent,/海边的信|confidential/);
 assert.deepEqual(calls,[]);
 assert.doesNotMatch(JSON.stringify(window.localStorage),/海边的信|one-use|test-model/);
});
