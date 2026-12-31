import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {defaultPreferences} from '../src/collection.ts';
import {visitUrl,parseVisit} from '../src/visit.ts';
import {importPlan,sceneCode} from '../src/client/scene-code.ts';

test('a visitor can bring back a design but never the sender’s collection, appearance or currency',()=>{
 const scene={selected:['c1-whale','c1-clownfish'],equipped:['c1-shell','c1-kelp'],
  layout:[{id:'c1-kelp',layer:'mid',x:.8,foot:.87,scale:1,flip:true}],
  speed:1.1,timeOfDay:'day',density:50,weather:'clear'};
 const link=visitUrl({scene,look:{outfit:'coffee',coat:'calico',collar:'hat',toy:'yarn'},forms:['whale']});
 const check=raw=>importPlan(raw,{...scene,selected:[],equipped:[],layout:[]},['c1-clownfish'],['c1-shell']);
 const plan=check(' '+link+' ');
 assert.deepEqual(plan,check(sceneCode(scene)));
 assert.deepEqual(plan,check(new URL(link).hash));
 assert.deepEqual(plan.draft,{...scene,selected:['c1-clownfish'],equipped:['c1-shell'],layout:[]});
 assert.deepEqual(plan.missingFish,['c1-whale']);
 assert.deepEqual(plan.missingGoods,['c1-kelp']);
 assert.throws(()=>check(link.replace('shawnren57.github.io','elsewhere.invalid')));
 assert.throws(()=>check(link.slice(0,-2)));
});

test('direct invite is read-only and exposes only chosen cosmetics and scene fields',async t=>{
 const {window}=new JSDOM('<div id="root"></div>',{url:'https://local.invalid',pretendToBeVisual:true});
 const {document}=window;
 const globals={window,document,HTMLElement:window.HTMLElement,Image:window.Image,IS_REACT_ACT_ENVIRONMENT:true};
 const saved=Object.fromEntries(Object.keys(globals).map(k=>[k,globalThis[k]]));
 Object.assign(globalThis,globals);
 const {createRoot}=await import("react-dom/client");
 const {AquariumEditor}=await import("../qa/ui-test.mjs");
 window.HTMLCanvasElement.prototype.getContext=()=>null;
 const root=createRoot(document.getElementById('root'));
 t.after(async()=>{
   await act(async()=>root.unmount());
   window.close();
   for(const [key,value] of Object.entries(saved))if(value===undefined)delete globalThis[key];else globalThis[key]=value;
 });
 const writes=[],equipped=['c1-shell'];
 const prefs=defaultPreferences();prefs.aquarium.selected=['c1-whale'];
 const data={earned:[],unearned:[],activeDates:[],collection:{chapters:[],unlockedDecor:['c1-whale']},
   economy:{owned:equipped},profileId:'studio-review',timezone:'Asia/Shanghai'};
 await act(async()=>root.render(React.createElement(AquariumEditor,{data,collection:data.collection,preferences:prefs,
   equipped,onSave:async p=>{writes.push(p.aquarium);}})));
 const button=label=>[...document.querySelectorAll('button')].find(el=>el.textContent.trim()===label);
 const click=async label=>{
   const target=button(label);
   assert.ok(target&&!target.disabled,label);
   await act(async()=>target.click());
 };
 await click('分享');
 const field=()=>document.querySelector('.wt-visit-link').value;
 const before=parseVisit(field());
 assert.deepEqual(before.scene.selected,['c1-whale']);
 assert.deepEqual(before.scene.equipped,equipped);
 assert.notEqual(before.scene.timeOfDay,'auto');
 assert.notEqual(before.scene.weather,'auto');
 assert.deepEqual(Object.keys(before.look).sort(),['coat','collar','outfit','toy']);
 assert.ok(document.querySelector('.wt-visit-qr').width>160);
 await act(async()=>document.querySelector('.wt-visit-friends').click());
 const {look,...water}=before;
 assert.deepEqual(parseVisit(field()),water);
 const input=document.querySelector('.wt-studio-import textarea');
 const edit=async raw=>act(async()=>{
   Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype,'value').set.call(input,raw);
   input.dispatchEvent(new window.Event('input',{bubbles:true}));
 });
 await edit(field().slice(0,-4));await click('查看差异');
 assert.ok(document.querySelector('.wt-studio-import [role=alert]'));
 await edit(visitUrl({scene:{...before.scene,selected:['c1-clownfish']}}));await click('查看差异');
 assert.equal(button('载入预览'),undefined);
 assert.match(document.querySelector('.wt-studio-import').textContent,/避免清空/);
 await edit(visitUrl({scene:{...before.scene,timeOfDay:'night',density:73}}));await click('查看差异');
 await click('载入预览');
 assert.equal(writes.length,0);
 await click('撤销');
 await click('重做');
 assert.equal(writes.length,0);
 await click('应用到我的鱼缸');
 assert.equal(writes.length,1);assert.equal(writes[0].density,73);
});
