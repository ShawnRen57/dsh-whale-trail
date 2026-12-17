import test from 'node:test';
import pkg from '../package.json' with {type:'json'};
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
async function setup(t,initialTab,configure){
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
 configure?.(api,data,window);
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
 assert.equal(document.querySelector('footer .wt-build').textContent,'v'+pkg.version);
 await click('.wt-calendar',/已获得/);
 const card=document.querySelector('.wt-calendar [data-badge-id="festival.christmas.2026"]');
 assert.equal(card.closest('[hidden]'),null);
 assert.ok(document.querySelector('.wt-calendar [data-badge-id="festival.winter-solstice.2026"]').closest('[hidden]'));
 const original=document.querySelector('[aria-labelledby="wt-earned"] [data-badge-id^=festival]');
 assert.ok(original);
 assert.notEqual(card.getAttribute('aria-describedby'),original.getAttribute('aria-describedby'));
});

test('without the desktop helper, a fresh tank can try clothes without spending or changing its location',async t=>{
 const {document,window,click,writes,log,entries}=await setup(t,'aquarium',(api,d)=>{
   d.newReef=true;d.profileId='fresh-qa';
   d.partner={profile:d.profileId,sequence:0,available:false,state:'home',visits:{},reason:'platform'};
 });
 assert.deepEqual([...document.querySelectorAll('.wt-tabs button')].map(b=>b.textContent),['我的徽章','航海收藏册','水族馆','海洋商店','伙伴','显示屏']);
 assert.ok(!document.querySelector('.wt-tank-modes')?.textContent.includes('伙伴'));
 await click('.wt-tabs',/^伙伴$/);
 assert.equal(document.querySelector('.wt-companion-state').textContent,'纯水景');
 assert.equal(document.querySelector('.wt-partner-actions button').disabled,true);
 await click('.wt-suits',/冬至暖意/);
 assert.equal(document.querySelector('.wt-wear button').disabled,true);
 await click('.wt-suits',/晴雨同行/);
 await click('.wt-wear',/穿上这套/);
 assert.equal(JSON.parse(window.localStorage.getItem('whale-trail.partner.v1.fresh-qa')).outfit,'rain');
 assert.equal(window.localStorage.getItem(log),entries);
 assert.deepEqual(writes,[]);
});

test('a launcher without a shell overlay still completes desktop handoff, hide, find and return',async t=>{
 const calls=[];
 let state='home';
 const {document,click,writes}=await setup(t,'aquarium',(api,d)=>{
   d.profileId='launcher-qa';
   d.partner={profile:d.profileId,sequence:0,available:true,state,visits:{}};
   api.partner=async action=>{
     calls.push(action);
     if(action==='invite')state='starting';
     else if(action==='status'&&state==='starting')state='desktop';
     else if(action==='hide')state='hidden';
     else if(action==='show')state='desktop';
     else if(action==='back')state='home';
     return {...d.partner,state,sequence:calls.length};
   };
 });
 await click('.wt-tabs',/^伙伴$/);
 const location=()=>document.querySelector('.wt-companion-state').textContent;
 assert.equal(location(),'馆内陪伴');
 await click('.wt-partner-actions',/请到桌面/);
 await act(async()=>{await new Promise(r=>setTimeout(r,240));});
 assert.equal(location(),'正在桌面陪伴');
 await click('.wt-partner-actions',/暂时隐藏/);
 assert.equal(location(),'暂时隐藏');
 await click('.wt-partner-actions',/找回伙伴/);
 await click('.wt-partner-actions',/回到馆内/);
 assert.equal(location(),'馆内陪伴');
 assert.equal(calls.filter(a=>a==='invite').length,1);
 assert.deepEqual(writes,[]);
});

test('persona fittings distinguish a missing badge, sufficient funds and a confirmed purchase in the wardrobe',async t=>{
 const purchases=[];
 const {document,window,click}=await setup(t,'partners',(api,d)=>{
   d.profileId='persona-qa';
   d.earned.unshift({id:'mbti.intj',name:'深海建筑师',family:'mbti',achievedAt:Date.parse('2026-12-31T09:00:00Z')});
   d.economy={balance:5310,asOf:Date.now(),remainder:0,coinsPerHour:0,nextCoinAt:null,owned:[],equipped:[]};
   api.buyItem=async(id,equipped)=>{
     purchases.push([id,equipped]);
     return {...d,economy:{...d.economy,balance:110,owned:[id]}};
   };
 });
 const buy=()=>document.querySelector('.wt-wear button');
 const current=()=>document.querySelector('.wt-suits [aria-pressed=true]').dataset.suit;
 await click('.wt-closet-picker',/人格限定/);
 assert.equal(document.querySelectorAll('.wt-persona-suits button').length,16);
 assert.equal(current(),'mbti-intj');
 assert.equal(buy().disabled,false);
 await click('.wt-suits',/星图学者/);
 assert.equal(current(),'mbti-intp');
 assert.match(document.querySelector('.wt-wear').textContent,/先在年度航海回顾获得 INTP 徽章/);
 assert.equal(buy().disabled,true);
 assert.deepEqual(purchases,[]);
 await click('.wt-suits',/深海建筑师/);
 await click('.wt-wear',/购买/);
 assert.deepEqual(purchases,[]);
 assert.match(document.querySelector('.wt-wear').textContent,/购买后剩余 110/);
 await click('.wt-wear',/确认购买并使用/);
 assert.deepEqual(purchases,[['partner-mbti-intj',false]]);
 assert.equal(JSON.parse(window.localStorage.getItem('whale-trail.partner.v1.persona-qa')).outfit,'mbti-intj');
 assert.equal(document.querySelectorAll(".wt-partners").length,1);
 assert.ok(!buy());
 await click('.wt-closet-picker',/日常装扮/);
 await click('.wt-wear',/穿上这套/);
 await click('.wt-closet-picker',/人格限定/);
 assert.match(document.querySelector('.wt-suits [aria-pressed=true]').textContent,/已拥有/);
 await click('.wt-wear',/穿上这套/);
 assert.equal(purchases.length,1);
});

test('insufficient funds cannot purchase a persona outfit even after its badge is earned',async t=>{
 const {document,click}=await setup(t,'partners',(api,d)=>{
   d.profileId='persona-limited';
   d.earned.unshift({id:'mbti.intj',name:'深海建筑师',family:'mbti',achievedAt:Date.parse('2026-12-31T09:00:00Z')});
   d.economy={balance:5199,asOf:Date.now(),remainder:0,coinsPerHour:0,nextCoinAt:null,owned:[],equipped:[]};
 });
 await click('.wt-closet-picker',/人格限定/);
 assert.equal(document.querySelector('.wt-wear button').disabled,true);
 assert.match(document.querySelector('.wt-suits [aria-pressed=true]').textContent,/还差 1 金币/);
});
