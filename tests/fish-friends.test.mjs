import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {collectionView} from '../src/collection.ts';
import {friendKey,readFriends,befriend,friendship,nickname} from '../src/client/fish-friends.ts';
import {journalDay} from '../src/client/journal.ts';

const pool=new Set(['c1-whale','c1-clownfish','c2-tang','c2-ray']);
const since='2026-12-30';
const calf=befriend([],pool,'c1-whale','泡泡',since,{[since]:10})[0];

test('special fish are profile-specific, unlocked, counted only once and limited to three',()=>{
 assert.notEqual(friendKey('a/b'),friendKey('a%2Fb'));
 assert.equal(nickname('   海盐  '),'海盐');
 assert.equal(nickname('海\u202e盐'),undefined);
 assert.equal(nickname('🐋'.repeat(17)),undefined);
 assert.equal(nickname('🐋'.repeat(16)),'🐋'.repeat(16));
 assert.equal(befriend([],pool,'locked','',since,{}),undefined);
 const two=befriend([calf],pool,'c1-clownfish','',since,{});
 const trio=befriend(two,pool,'c2-tang','青禾',since,{});
 assert.equal(befriend(trio,pool,'c2-ray','',since,{}),undefined);
 const rename=befriend(trio,pool,'c1-whale','云朵','2027-02-01',{});
 assert.equal(rename.length,3);
 assert.deepEqual(rename[0],{...calf,nickname:'云朵'});
 const saved=[{...calf,body:'ignored'},calf,{...calf,id:'fake'},{...two[1],since:'2026-02-29'},...trio,{...calf,id:'c2-ray'}];
 assert.deepEqual(readFriends(JSON.stringify(saved),pool),trio);
 assert.deepEqual(readFriends('broken',pool),[]);
});

test('companionship uses only new rounds on the first day and later completion dates',()=>{
 const days={'2026-12-01':200,[since]:12,'2026-12-31':2,'2027-01-01':4,'2027-01-04':100};
 assert.deepEqual(friendship(calf,'2027-01-01',days),{age:3,active:3,rounds:8,first:since,peak:'2027-01-01',most:4,level:1});
 assert.equal(friendship(calf,since,{[since]:3}).rounds,0);
 assert.equal(friendship(calf,'2026-12-29',days).age,0);
 const start=Date.parse(since);
 const iso=i=>new Date(start+i*86400000).toISOString().slice(0,10);
 const month=Object.fromEntries(Array.from({length:31},(_,i)=>[iso(i),i===0?10:1]));
 assert.equal(friendship(calf,iso(2),month).level,0);
 assert.equal(friendship(calf,iso(7),month).level,2);
 assert.equal(friendship(calf,iso(30),month).level,3);
 assert.equal(friendship(calf,iso(30),month).peak,iso(1));
});

test('from a field note to a private named friend, then rename and confirm removal without writing the tank',async t=>{
 const dom=new JSDOM('<div id="root"></div>',{url:'https://local.invalid',pretendToBeVisual:true});
 const {window}=dom,{document}=window;
 const globals={window,document,HTMLElement:window.HTMLElement,Image:window.Image,IS_REACT_ACT_ENVIRONMENT:true};
 const saved=Object.fromEntries(Object.keys(globals).map(key=>[key,globalThis[key]]));
 Object.assign(globalThis,globals);
 const {createRoot}=await import("react-dom/client");
 const {BadgeDialog,zh,en}=await import("../qa/ui-test.mjs");
 window.HTMLCanvasElement.prototype.getContext=()=>null;
 const root=createRoot(document.getElementById('root'));
 t.after(async()=>{await act(async()=>root.unmount());window.close();
  for(const [key,v] of Object.entries(saved))if(v===undefined)delete globalThis[key];else globalThis[key]=v;
 });
 const zone='Asia/Shanghai',day=journalDay(Date.now(),zone);
 const collection=collectionView([Date.now()],[Date.now()]);
 const stats={profileId:'fish41',timezone:zone,dialogueDays:{[day]:6},collection,activeDates:[day],warnings:[],earned:[],unearned:[],art:{},
  metrics:{days:1,streak:1,bestStreak:1,tokens:99,dialogues:6},preferences:{aquarium:{enabled:false,selected:[],density:8,speed:1,color:'#123456',reducedMotion:true}}};
 const writes=[];
 const api={snapshot:async()=>structuredClone(stats),saveAquarium:async a=>{writes.push(a);return stats;}};
 const show=async(copy=zh)=>act(async()=>root.render(React.createElement(BadgeDialog,{key:stats.profileId+copy.title,api,copy,onClose:()=>{},initialTab:'collection'})));
 const button=async (selector,label)=>{
  const b=[...document.querySelectorAll(selector+' button')].find(b=>b.textContent.includes(label));
  assert.ok(b,'missing control '+label);
  await act(async()=>b.click());
 };
 const rename=async name=>act(async()=>{
   const input=document.querySelector('.wt-friend-entry input');
   Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(input,name);
   input.dispatchEvent(new window.Event('input',{bubbles:true}));
 });
 await show();
 await button('.wt-chapter','鳐鱼');
 assert.equal(document.querySelector('.wt-field-note .wt-friend-entry'),null);
 await button('.wt-chapter','小蓝鲸');
 await button('.wt-friend-entry','设为特别伙伴');
 await rename('泡泡');
 await button('.wt-friend-entry','开始同行');
 const key=friendKey('fish41');
 assert.deepEqual(JSON.parse(window.localStorage.getItem(key)),[{id:'c1-whale',since:day,nickname:'泡泡',baseline:6}]);
 assert.match(document.querySelector('.wt-friend-story').textContent,/见证 0 轮/);
 stats.profileId='second';
 await show();
 assert.doesNotMatch(document.querySelector('.wt-friends').textContent,/泡泡/);
 stats.profileId='fish41';stats.dialogueDays[day]=10;
 await show(en);
 await button('.wt-friend-strip','泡泡');
 assert.match(document.querySelector('.wt-friend-story').textContent,/4 complete rounds/);
 await button('.wt-friends','Rename');
 await rename('海盐');await button('.wt-friends','Save');
 assert.equal(JSON.parse(window.localStorage.getItem(key))[0].baseline,6);
 assert.match(document.querySelector('.wt-friends').textContent,/海盐/);
 await button('.wt-friends','End journey');await button('.wt-friends','Cancel');
 assert.ok(window.localStorage.getItem(key));
 await button('.wt-friends','End journey');await button('.wt-friends','Confirm removal');
 assert.equal(window.localStorage.getItem(key),null);
 assert.deepEqual(writes,[]);
});
