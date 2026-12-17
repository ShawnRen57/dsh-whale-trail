import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {BadgeDialog,zh} from '../qa/ui-test.mjs';
import {voyageYears} from '../src/voyage-year.ts';

async function mount(t){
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
 const years=voyageYears('2026-05-12',at=>new Date(at).toISOString().slice(0,10),days,log,[],[],collection,'UTC',Date.parse('2026-05-13'));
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
 const named=()=>find('.wt-print-options label','显示任务名称').querySelector('input').checked;
 await click('.wt-pass');
 await page('相遇');
 assert.deepEqual(calls,[]);
 await page('工坊');
 assert.deepEqual(calls,[2026]);
 assert.match(find('.wt-work-row').textContent,/private-2026/);
 await page('分享');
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
 await click('.wt-print-options label','用量与估算费用');
 await click('.wt-year-top button','2025');
 await page('分享');
 assert.equal(find('.wt-print-options input').checked,false);
 assert.deepEqual(calls,[2026]);
 await click('.wt-year-top button','我的徽章');
 await click('.wt-pass');
 await page('分享');
 assert.deepEqual(calls,[2026]);
 assert.equal(find('.wt-print-options input').checked,false);
 await click('.wt-print-options input');
 assert.deepEqual(calls,[2026,2026]);
 assert.equal(named(),false);
 assert.doesNotMatch(JSON.stringify(window.localStorage),/private-/);
 await render('another');
 await click('.wt-pass');
 await page('分享');
 assert.equal(named(),true);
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
