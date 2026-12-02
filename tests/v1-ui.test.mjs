import test from 'node:test';
import assert from 'node:assert/strict';
import {COLLECTION_SIZE} from '../src/collection.ts';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {PixelInstrument,BadgeDialog,AquariumEditor,zh} from '../qa/ui-test.mjs';

const image='data:image/png;base64,iVBORw0KGgo=';
const preferences=()=>({aquarium:{enabled:false,selected:[],density:8,speed:0.5,color:'#abcdef',reducedMotion:true}});
const earned=(n=6)=>Array.from({length:n},(_,i)=>({id:'days.'+(i+1),name:'航迹徽章'+(i+1),family:'days',threshold:i+1,value:String(i+1),label:'DAYS',asset:'days.'+(i+1)+'.png',achievedAt:1792468800000}));
const collection=()=>({chapters:[{id:'c1',name:'初见浅湾',days:1,dialogues:1,rewards:['c1-whale','c1-clownfish','c1-kelp','c1-shell'],unlocked:true,completedAt:1792468800000,progress:{days:1,dialogues:1}},{id:'c2',name:'珊瑚小径',days:3,dialogues:10,rewards:['c2-ray','c2-tang','c2-coral','c2-anemone'],unlocked:false,progress:{days:1,dialogues:1}}],unlockedDecor:['c1-whale','c1-clownfish','c1-kelp','c1-shell']});
const snapshot=(n=6)=>({earned:earned(n),unearned:[],activeDates:['2026-10-20'],metrics:{days:1,streak:1,bestStreak:1,tokens:5641704,dialogues:1,missingUsage:0},timezone:'Asia/Shanghai',warnings:[],art:Object.fromEntries(earned(n).map(b=>[b.id,image])),collection:collection(),preferences:preferences()});

async function mount(t,element){
 const dom=new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>',{url:'http://localhost'});
 const previous=Object.fromEntries(['window','document','HTMLElement','Image','IS_REACT_ACT_ENVIRONMENT'].map(key=>[key,globalThis[key]]));
 globalThis.window=dom.window;globalThis.document=dom.window.document;globalThis.HTMLElement=dom.window.HTMLElement;globalThis.Image=dom.window.Image;globalThis.IS_REACT_ACT_ENVIRONMENT=true;
 // jsdom does not implement pixel canvases. These tests exercise controls and persistence,
 // so a missing rendering context uses the component's supported fallback.
 dom.window.HTMLCanvasElement.prototype.getContext=()=>null;
 const root=createRoot(document.getElementById('root'));
 const render=async next=>{await act(async()=>root.render(next));};
 await render(element);
 t.after(async()=>{await act(async()=>root.unmount());dom.window.close();for(const [key,value] of Object.entries(previous)){if(value===undefined)delete globalThis[key];else globalThis[key]=value;}});
 const button=(label)=>{const found=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===label||b.getAttribute('aria-label')===label);assert.ok(found,'visible button: '+label);return found;};
 const click=async element=>{await act(async()=>element.dispatchEvent(new dom.window.MouseEvent('click',{bubbles:true})));};
 return {dom,root,render,button,click};
}
function resident(name) {
 const card=[...document.querySelectorAll('.wt-decor-item')].find(el=>el.textContent.includes(name));
 assert.ok(card,'resident card: '+name);
 return card;
}
function hasSaveAquariumButton(){
 return [...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='保存水族馆');
}

test('the collection shows automatically completed rewards and opens the aquarium without a claim step',async t=>{
 const s=snapshot();const ui=await mount(t,React.createElement(BadgeDialog,{api:{snapshot:async()=>structuredClone(s)},copy:zh,onClose:()=>{}}));
 await ui.click(ui.button('航海收藏册'));
 assert.match(document.body.textContent,/章节达成后自动解锁/);assert.match(document.body.textContent,/初见浅湾已完成/);assert.match(document.body.textContent,/珊瑚小径航行中/);
 for(const name of ['小蓝鲸','小丑鱼','摇曳海带','珍珠贝'])assert.ok(document.body.textContent.includes(name),name);
 assert.equal([...document.querySelectorAll('button')].some(b=>/^(领取|领取奖励|解锁章节|确认完成)$/.test(b.textContent.trim())),false);
 await ui.click(ui.button('布置我的水族馆 →'));
 assert.equal(ui.button('水族馆').getAttribute('aria-pressed'),'true');assert.equal(ui.button('我的鱼缸').getAttribute('aria-pressed'),'true');assert.equal(hasSaveAquariumButton(),false);
});

test('choosing and removing a resident immediately persists the tank',async t=>{
 const s=snapshot(),saves=[];
 const ui=await mount(t,React.createElement(AquariumEditor,{preferences:s.preferences,collection:s.collection,onSave:async value=>{saves.push(structuredClone(value));}}));
 const locked=resident('鳐鱼');
 assert.equal(locked.disabled,true);
 await ui.click(locked);
 assert.deepEqual(saves,[]);
 assert.equal(hasSaveAquariumButton(),false);
 await ui.click(resident('小蓝鲸'));
 assert.equal(resident('小蓝鲸').getAttribute('aria-pressed'),'true');
 assert.deepEqual(saves,[{...s.preferences,aquarium:{...s.preferences.aquarium,selected:['c1-whale'],enabled:true}}]);
 await ui.click(resident('小蓝鲸'));
 assert.equal(resident('小蓝鲸').getAttribute('aria-pressed'),'false');
 assert.equal(saves.length,2);
 assert.deepEqual(saves[1].aquarium.selected,[]);
});

test('the save response updates the dialog snapshot and survives moving between feature tabs',async t=>{
 let current=snapshot();const saves=[];const api={snapshot:async()=>structuredClone(current),savePreferences:async p=>{saves.push(structuredClone(p));current={...current,preferences:structuredClone(p),metrics:{...current.metrics,tokens:777,dialogues:12}};return structuredClone(current);}};
 const ui=await mount(t,React.createElement(BadgeDialog,{api,copy:zh,onClose:()=>{}}));await ui.click(ui.button('水族馆'));
 const whale=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('小蓝鲸'));await ui.click(whale);assert.equal(saves.length,1);
 await ui.click(ui.button('航海收藏册'));await ui.click(ui.button('水族馆'));const selected=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('小蓝鲸'));assert.equal(selected.getAttribute('aria-pressed'),'true');
 await ui.click(ui.button('我的徽章'));assert.equal(document.querySelector('[data-metric="tokens"] b').textContent,'777');assert.equal(document.querySelector('[data-metric="dialogues"] b').textContent,'12');
 assert.equal([...document.querySelectorAll('.wt-tabs button')].some(b=>b.textContent==='航海名片'),false);
});

test('an older in-flight refresh cannot replace the snapshot returned by a newer preference save',async t=>{
 const initial=snapshot();let reads=0,resolveRefresh;const api={snapshot:async()=>++reads===1?structuredClone(initial):new Promise(resolve=>{resolveRefresh=resolve;}),savePreferences:async p=>({...structuredClone(initial),preferences:structuredClone(p)})};
 const ui=await mount(t,React.createElement(BadgeDialog,{api,copy:zh,onClose:()=>{}}));await ui.click(ui.button('刷新'));await ui.click(ui.button('水族馆'));await ui.click(resident('小蓝鲸'));
 await act(async()=>resolveRefresh(structuredClone(initial)));await ui.click(ui.button('航海收藏册'));await ui.click(ui.button('水族馆'));
 assert.equal([...document.querySelectorAll('button')].find(b=>b.textContent.includes('小蓝鲸')).getAttribute('aria-pressed'),'true');
});

for (const localDebug of [false,true]) {
 test('full collection is display-only and cannot replace the real tank (local debug '+localDebug+')',async t=>{
  const s=snapshot();
  s.preferences.aquarium={...s.preferences.aquarium,enabled:true,selected:['c1-whale']};
  if (localDebug) s.previewAquarium={...s.preferences.aquarium,selected:['c2-ray']};
  const original=structuredClone(s.preferences);
  const writes=[];
  const api={
   snapshot:async()=>structuredClone(s),
   savePreferences:async p=>{writes.push(p);return s;},
   saveAquarium:async p=>{writes.push(p);return s;},
   savePreviewAquarium:async p=>{writes.push(p);return s;},
  };
  const ui=await mount(t,React.createElement(BadgeDialog,{api,copy:zh,onClose:()=>{}}));
  await ui.click(ui.button('水族馆'));
  assert.equal(ui.button('我的鱼缸').getAttribute('aria-pressed'),'true');
  assert.equal(resident('小蓝鲸').getAttribute('aria-pressed'),'true');
  assert.equal(resident('鳐鱼').disabled,true);
  await ui.click(ui.button('全图鉴预览'));
  assert.equal(ui.button('全图鉴预览').getAttribute('aria-pressed'),'true');
  assert.match(document.querySelector('.wt-aquarium-stage > span').textContent,new RegExp('^'+COLLECTION_SIZE+' '));
  await ui.click(resident('鳐鱼'));
  await ui.click(resident('小蓝鲸'));
  const seen=new Set();
  for(let page=0;page<COLLECTION_SIZE;page++){
   const cards=[...document.querySelectorAll('.wt-decor-item')];
   assert.ok(cards.length>0 && cards.every(card=>card.disabled));
   const previous=seen.size;
   for(const card of cards) seen.add(card.querySelector('[data-specimen]').dataset.specimen);
   assert.equal(seen.size-previous,cards.length,'each page shows distinct exhibits');
   if(ui.button('下一页').disabled)break;
   await ui.click(ui.button('下一页'));
  }
  assert.equal(seen.size,COLLECTION_SIZE);
  while(!ui.button('上一页').disabled)await ui.click(ui.button('上一页'));
  assert.equal(hasSaveAquariumButton(),false);
  await ui.click(ui.button('我的鱼缸'));
  assert.equal(resident('鳐鱼').disabled,true);
  assert.equal(resident('小蓝鲸').getAttribute('aria-pressed'),'true');
  assert.deepEqual(s.preferences,original);
  assert.deepEqual(writes,[]);
 });
}

test('reef fish retain chapter unlock status and field notes inside the chapter list',async t=>{
 const s=snapshot();
 const ui=await mount(t,React.createElement(BadgeDialog,{api:{snapshot:async()=>s},copy:zh,onClose:()=>{}}));
 await ui.click(ui.button('航海收藏册'));
 assert.equal([...document.querySelectorAll('button')].some(button=>button.textContent.includes('热带礁鱼')),false);
 const clown=ui.button('小丑鱼');
 const tang=ui.button('蓝倒吊');
 assert.equal(clown.dataset.locked,'false');
 assert.equal(tang.dataset.locked,'true');
 assert.match(clown.closest('.wt-chapter').textContent,/初见浅湾/);
 await ui.click(clown);
 assert.match(clown.closest('.wt-chapter').querySelector('.wt-field-note').textContent,/白环/);
 await ui.click(tang);
 assert.match(tang.closest('.wt-chapter').querySelector('.wt-field-note').textContent,/黄色尾鳍/);
});

test('tank visibility is above the preview and stays off while editing residents or browsing the full collection',async t=>{
 let current=snapshot();
 current.profileId='tank-profile';
 const writes=[];
 const api={
  snapshot:async()=>structuredClone(current),
  saveAquarium:async aquarium=>{
   writes.push(structuredClone(aquarium));
   current.preferences.aquarium=structuredClone(aquarium);
   return structuredClone(current);
  },
 };
 const ui=await mount(t,React.createElement(BadgeDialog,{api,copy:zh,onClose:()=>{}}));
 await ui.click(ui.button('水族馆'));
 const toggle=()=>document.querySelector('.wt-editor [role="switch"]');
 assert.equal(toggle().checked,false);
 assert.equal(toggle().closest('details'),null);
 assert.ok(toggle().compareDocumentPosition(document.querySelector('.wt-aquarium-stage')) & ui.dom.window.Node.DOCUMENT_POSITION_FOLLOWING);
 await ui.click(toggle());await ui.click(toggle());
 assert.equal(writes.at(-1).enabled,false);
 assert.equal(writes.at(-1).visibilityChosen,true);
 await ui.click(ui.button('我的徽章'));await ui.click(ui.button('水族馆'));
 await ui.click(resident('小蓝鲸'));await ui.click(resident('小丑鱼'));
 assert.deepEqual(writes.at(-1).selected,['c1-whale','c1-clownfish']);
 assert.equal(writes.at(-1).enabled,false);
 const committed=writes.length;
 await ui.click(ui.button('全图鉴预览'));
 assert.equal(toggle(),null);
 await ui.click(resident('鳐鱼'));
 await ui.click(ui.button('我的鱼缸'));
 assert.equal(toggle().checked,false);assert.equal(writes.length,committed);
 await ui.click(toggle());
 assert.equal(writes.at(-1).enabled,true);
 assert.deepEqual(writes.at(-1).selected,['c1-whale','c1-clownfish']);
});

test('the Display tab can hide and restore the instrument without salary or an enabled aquarium; visibility is profile-specific',async t=>{
 let profile='one';
 const api={snapshot:async()=>({...snapshot(),profileId:profile})};
 const pair=()=>React.createElement(React.Fragment,null,
  React.createElement(PixelInstrument,{profile,badges:3,onOpen:()=>{}}),
  React.createElement(BadgeDialog,{key:profile,api,copy:zh,onClose:()=>{}}));
 const ui=await mount(t,pair());
 const hud=()=>document.querySelector('[data-whale-instrument]');
 const toggle=()=>document.querySelector('.wt-work-settings [role="switch"]');
 assert.ok(hud());assert.match(hud().textContent,/距本年结束\d+ 天/);
 assert.match(hud().textContent,/今天已赚工资—/);
 await ui.click(ui.button('显示屏'));
 assert.equal(toggle().checked,true);
 await ui.click(toggle());assert.equal(hud(),null);
 await ui.click(ui.button('我的徽章'));await ui.click(ui.button('显示屏'));
 assert.equal(toggle().checked,false);
 profile='two';await ui.render(pair());await ui.click(ui.button('显示屏'));
 assert.ok(hud());assert.equal(toggle().checked,true);
 profile='one';await ui.render(pair());await ui.click(ui.button('显示屏'));
 assert.equal(hud(),null);await ui.click(toggle());assert.ok(hud());
 assert.match(hud().textContent,/距本年结束\d+ 天/);
});

test('idle display updates across midnight even before the first fish or salary setup',async t=>{
 t.mock.timers.enable({apis:['Date','setTimeout'],now:new Date(2027,11,31,23,59,58)});
 const ui=await mount(t,React.createElement(PixelInstrument,{profile:'midnight',onOpen:()=>{}}));
 Object.defineProperty(document,'hidden',{value:false,configurable:true});
 await act(async()=>document.dispatchEvent(new ui.dom.window.Event('visibilitychange')));
 const hud=document.querySelector('[data-whale-instrument]');
 assert.match(hud.textContent,/距本年结束0 天/);
 await act(async()=>t.mock.timers.tick(2000));
 assert.match(hud.textContent,/距本年结束365 天/);
});
