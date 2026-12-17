import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {AquariumEditor} from '../qa/ui-test.mjs';
import {defaultPreferences} from '../src/collection.ts';

test('scene deep link opens the editor and the undo cap cannot silently discard an earlier draft',async t=>{
 const {window}=new JSDOM('<div id="root"></div>',{url:'https://local.invalid',pretendToBeVisual:true});
 const {document}=window;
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
 const writes=[],equipped=['c1-shell'];
 const prefs=defaultPreferences();
 const data={earned:[],unearned:[],activeDates:[],collection:{chapters:[],unlockedDecor:[]},
   economy:{owned:equipped},profileId:'studio-review',timezone:'Asia/Shanghai'};
 await act(async()=>root.render(React.createElement(AquariumEditor,{data,collection:data.collection,preferences:prefs,
   initialPane:'scenes',equipped,onSave:async p=>{writes.push(p.aquarium);}})));
 const button=label=>[...document.querySelectorAll('button')].find(el=>el.textContent.trim()===label);
 const click=async label=>{
   const target=button(label);
   assert.ok(target&&!target.disabled,label);
   await act(async()=>target.click());
 };
 await click('自由布景');
 for(let i=0;i<41;i++)await click('翻转');
 for(let i=0;i<40;i++)await click('撤销');
 assert.ok(button('撤销').disabled);
 await click('取消');
 assert.ok(button('放弃修改'));
 assert.equal(writes.length,0);
 await click('继续编辑');
 await click('应用到我的鱼缸');
 assert.equal(writes.length,1);
 assert.equal(writes[0].layout[0].flip,true);
 assert.equal(document.querySelector('.wt-studio'),null);
});
