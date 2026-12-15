import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {BadgeDialog,zh} from '../qa/ui-test.mjs';

function fixture() {
 const earned=[{id:'festival.christmas.2026',family:'festival',name:'鲸铃叮当',how:'圣诞节当天有效使用',threshold:2026,festivalDate:'2026-12-25',achievedAt:Date.parse('2026-12-25T12:00:00+08:00')}];
 const unearned=[{id:'festival.winter-solstice.2026',family:'festival',name:'冬至暖航',threshold:2026,festivalDate:'2026-12-22'}];
 return {profileId:'journal-test',timezone:'Asia/Shanghai',earned,unearned,activeDates:['2026-12-25','2026-12-31'],metrics:{days:2,streak:0,bestStreak:1,tokens:30000,dialogues:8},warnings:[],art:{},collection:{chapters:[],unlockedDecor:[]},preferences:{aquarium:{enabled:true,selected:[],density:22,speed:1,color:'#167164',reducedMotion:true}}};
}
async function setup(t,initialTab){
 const dom=new JSDOM('<div id="root"></div>',{url:'https://local.invalid',pretendToBeVisual:true});
 const {window}=dom,{document}=window;
 const globals={window,document,HTMLElement:window.HTMLElement,Image:window.Image,IS_REACT_ACT_ENVIRONMENT:true};
 const saved=Object.fromEntries(Object.keys(globals).map(k=>[k,globalThis[k]]));
 Object.assign(globalThis,globals);
 window.HTMLCanvasElement.prototype.getContext=()=>null;
 const root=createRoot(document.getElementById('root'));
 const log='whale-trail.journal.v2.journal-test';
 const entries=JSON.stringify({'weather:snow':Date.parse('2026-12-25T16:01:00Z'),'life:held':Date.parse('2026-12-24T07:00:00Z'),'festival:winter-solstice:2026':1});
 window.localStorage.setItem(log,entries);
 t.after(async()=>{
   await act(async()=>root.unmount());
   window.close();
   for(const [key,value] of Object.entries(saved))if(value===undefined)delete globalThis[key];else globalThis[key]=value;
 });
 const data=fixture(),writes=[];
 const api={snapshot:async()=>data,saveAquarium:async a=>{writes.push(a);return data;}};
 await act(async()=>root.render(React.createElement(BadgeDialog,{api,copy:zh,onClose:()=>{},initialTab})));
 const click=async(root,re)=>{
   const button=[...document.querySelectorAll(root+' button')].find(b=>re.test(b.getAttribute('aria-label')||b.textContent));
   assert.ok(button,'missing control '+re);await act(async()=>button.click());
 };
 return {document,window,click,writes,log,entries};
}

test('the observation notebook separates earned replays from preview-only sightings',async t=>{
 const {document,window,click,writes,log,entries}=await setup(t,'aquarium');
 await click('.wt-habitat-tabs',/观察手册/);
 assert.equal(document.querySelectorAll('[data-encounter]').length,19);
 assert.equal(document.querySelector('[data-encounter="return"]'),null);
 await click('.wt-journal-filters',/海洋奇观/);
 assert.equal(document.querySelectorAll('[data-memory]').length,7);
 const snow=document.querySelector('[data-memory="weather:snow"]');
 assert.equal(snow.querySelector('time').dateTime,'2026-12-26');
 assert.equal(document.querySelectorAll('[data-memory] button').length,1);
 await click('[data-memory="weather:snow"]',/回看/);
 assert.ok(document.querySelector('.wt-trial-scene canvas'));
 await click('.wt-shop-trial',/再看一次/);
 await act(async()=>document.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true})));
 assert.ok(!document.querySelector('.wt-trial-scene'));
 await click('.wt-journal-filters',/居民日常/);
 assert.equal(document.querySelectorAll('[data-memory] button').length,1);
 await click('.wt-journal-filters',/节日记忆/);
 assert.equal(document.querySelectorAll('[data-memory] button').length,2);
 assert.equal(document.querySelector('[data-memory="festival:winter-solstice:2026"] button'),null);
 assert.ok(document.querySelector('[data-memory="festival:countdown:2026"] button'));
 assert.equal(document.querySelector('[data-memory="festival:christmas:2026"] time'),null);
 await click('.wt-journal-filters',/航行记忆/);
 assert.ok(document.querySelector('[data-encounter="return"]'));
 assert.equal(window.localStorage.getItem(log),entries);
 assert.deepEqual(writes,[]);
});

test('the release number and earned festival archive are visible without duplicate tooltip IDs',async t=>{
 const {document,click}=await setup(t,'badges');
 assert.match(document.querySelector('footer').textContent,/v3\.2\.0/);
 await click('.wt-calendar',/已获得/);
 const card=document.querySelector('.wt-calendar [data-badge-id="festival.christmas.2026"]');
 assert.equal(card.closest('[hidden]'),null);
 assert.ok(document.querySelector('.wt-calendar [data-badge-id="festival.winter-solstice.2026"]').closest('[hidden]'));
 const original=document.querySelector('[aria-labelledby="wt-earned"] [data-badge-id^=festival]');
 assert.ok(original);
 assert.notEqual(card.getAttribute('aria-describedby'),original.getAttribute('aria-describedby'));
});
