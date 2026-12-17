import test from 'node:test';
import pkg from '../package.json' with {type:'json'};
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {BadgeDialog,zh,en} from '../qa/ui-test.mjs';

for(const copy of [zh,en])test(copy===zh?'备份预览列出差异，取消不写入，第二次点击后合并':'Local preview lists named items and merges only after confirmation',async t=>{
 const dom=new JSDOM('<div id="root"></div>',{url:'https://local.invalid',pretendToBeVisual:true});
 const {window}=dom,{document}=window;
 const globals={window,document,HTMLElement:window.HTMLElement,Image:window.Image,IS_REACT_ACT_ENVIRONMENT:true};
 const saved=Object.fromEntries(Object.keys(globals).map(k=>[k,globalThis[k]]));
 Object.assign(globalThis,globals);
 window.HTMLCanvasElement.prototype.getContext=()=>null;
 const root=createRoot(document.getElementById('root'));
 t.after(async()=>{
   await act(async()=>root.unmount());
   window.close();
   for(const [key,value] of Object.entries(saved))if(value===undefined)delete globalThis[key];else globalThis[key]=value;
 });
 const profileId='backup-demo';
 const data={profileId,voyage:{days:0,events:[],chart:[]},timezone:'Asia/Shanghai',earned:[],unearned:[{name:'初次航行',id:'days.1',label:'1D',family:'days',threshold:1}],
  backupInfo:{failed:false,journal:{}},activeDates:[],metrics:{days:0,streak:0,bestStreak:0,tokens:0,dialogues:0},warnings:[],art:{},collection:{chapters:[],unlockedDecor:[]},
  preferences:{aquarium:{enabled:false,selected:[],density:22,speed:1,color:'#167164',reducedMotion:true}}};
 const preview={stamp:'a'.repeat(64),newFacts:3,duplicateFacts:1,enrichedFacts:0,daysBefore:0,daysAfter:1,dialoguesBefore:0,dialoguesAfter:3,
   ownedBefore:0,ownedAfter:2,earnedBefore:0,earnedAfter:1,settledBefore:0,settledAfter:1,balanceBefore:100,balanceAfter:20,retainedLayout:true,
   observationsBefore:{total:0,symbiosis:0,wonders:0},observationsAfter:{total:1,symbiosis:0,wonders:1},addedBadges:['days.1'],addedObservations:['weather:aurora'],addedItems:['c1-kelp','partner-coffee'],addedSpecies:['c1-clownfish']};
 const calls=[];
 const api={
  snapshot:async()=>data,listBackups:async()=>({entries:[{id:'sample',kind:'daily',at:Date.now()}],failed:false}),
  inspectLocal:async(profile,id)=>{assert.equal(profile,profileId);assert.equal(id,'sample');return preview;},
  restoreLocal:async(...args)=>{calls.push(args);return data;}
 };
 await act(async()=>root.render(React.createElement(BadgeDialog,{api,copy,onClose:()=>{}})));
 const tap=async text=>{
  const b=[...document.querySelectorAll('.wt-backups button')].find(b=>b.textContent===text);
  assert.ok(b,text);await act(async()=>b.click());
 };
 const version=document.querySelector('.wt-version');
 assert.equal(version.querySelector('b').textContent,'v'+pkg.version);
 await act(async()=>version.click());
 assert.ok(document.querySelector('.wt-guide-page'));
 assert.equal(document.querySelector('.wt-guide-cover button'),null,'An empty account should see a first-round hint');
 for(const page of [1,2]){
  await act(async()=>document.querySelectorAll('.wt-guide-row button')[page-1].click());
  assert.equal(document.querySelectorAll('.wt-navbook nav button')[page].getAttribute('aria-pressed'),'true');
  await act(async()=>document.querySelector('.wt-version').click());
 }
 await act(async()=>document.querySelector('.wt-shield').click());
 assert.ok(document.querySelector('.wt-private'));
 assert.equal(document.querySelectorAll('.wt-work-settings,.wt-summary,.wt-guide-page,.wt-backups,.wt-tabs').length,0);
 assert.equal(window.localStorage.getItem('whale-trail.meeting.v1'),'on');
 await act(async()=>document.querySelector('.wt-private button:last-child').click());
 assert.equal(window.localStorage.getItem('whale-trail.meeting.v1'),null);
 await act(async()=>document.querySelector('.wt-version').click());
 await tap(copy===zh?'本机备份':'Local backups');
 await tap(copy===zh?'预览合并':'Preview merge');
 const panel=document.querySelector('.wt-merge-preview');
 assert.equal(panel.querySelectorAll('dt').length,9);
 assert.match(panel.textContent,copy===zh?/紫色极光/:/Aurora/);
 assert.match(panel.textContent,copy===zh?/午后咖啡/:/Coffee break/);
 assert.match(panel.textContent,copy===zh?/初次航行/:/First Dive/);
 await tap(copy.mergeCancel);
 assert.equal(calls.length,0);
 await tap(copy===zh?'预览合并':'Preview merge');
 await tap(copy.mergeConfirm);
 assert.deepEqual(calls,[[profileId,'sample',preview.stamp]]);
 assert.equal(document.querySelector('.wt-merge-preview'),null);
 assert.equal(document.querySelector('.wt-backups [role=status]').textContent,copy.restored);
});
