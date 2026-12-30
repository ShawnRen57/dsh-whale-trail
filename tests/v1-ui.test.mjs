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
 assert.doesNotMatch(hud().textContent,/今天已赚工资|今年已赚工资|距离下班/);
 assert.ok(hud().querySelector('button[title="打开我的徽章"]'));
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

test('settlement is independent from display, including a hidden legacy tank, and filters follow changes',async t=>{
 const s=snapshot(),writes=[];
 s.preferences.aquarium.selected=['c1-whale'];
 s.collection.chapters[0].completedAt=Date.now()-3600_000;
 const ui=await mount(t,React.createElement(AquariumEditor,{preferences:s.preferences,collection:s.collection,onSave:async p=>{writes.push(structuredClone(p.aquarium));}}));
 await ui.click(resident('小蓝鲸'));
 assert.deepEqual(writes.at(-1).settled,['c1-whale']);
 assert.deepEqual(writes.at(-1).selected,[]);
 assert.equal(writes.at(-1).visibilityChosen,true);
 await ui.click(ui.button('仅安家 · 小丑鱼'));
 assert.deepEqual(writes.at(-1).settled,['c1-whale','c1-clownfish']);
 assert.deepEqual(writes.at(-1).selected,[]);
 await ui.click(resident('小丑鱼'));
 assert.equal(writes.at(-1).enabled,false);
 assert.deepEqual(writes.at(-1).selected,['c1-clownfish']);
 const scope=document.querySelector('select[aria-label="生物状态"]');
 for(const [name,count] of [['settled',2],['unlocked',2],['recent',2],['displayed',1]]){
  await act(async()=>{scope.value=name;scope.dispatchEvent(new ui.dom.window.Event('change',{bubbles:true}));});
  assert.equal(document.querySelectorAll('.wt-decor-item').length,count);
 }
 assert.equal(writes.length,3);
});

test('all 160 unlocked residents can settle without being displayed; recalling a scene uses one write, leaving production intact',async t=>{
 const {collectionView,settledFish}=await import('../src/collection.ts');
 const times=Array.from({length:1000},(_,i)=>i);
 const s=snapshot(),writes=[];
 s.collection=collectionView(times,times);
 const a=s.preferences.aquarium;
 a.presets=[{id:'saved',name:'晨光浅滩',selected:['c1-whale'],equipped:['c1-shell','water-sunlit'],density:52,speed:1.2,timeOfDay:'dawn',reducedMotion:false}];
 const ui=await mount(t,React.createElement(AquariumEditor,{preferences:s.preferences,collection:s.collection,onSave:async(p,items)=>{writes.push(structuredClone({tank:p.aquarium,items}));}}));
 await ui.click(ui.button('全部安家 +'+COLLECTION_SIZE));
 assert.equal(writes[0].tank.settled.length,COLLECTION_SIZE);
 assert.deepEqual(writes[0].tank.selected,[]);
 assert.equal(writes[0].tank.enabled,false);
 await ui.click(ui.button('全部展示'));
 assert.equal(writes[1].tank.selected.length,COLLECTION_SIZE);
 await ui.click(ui.button('我的布景'));
 await ui.click(ui.button('切换'));
 const {items,tank}=writes[2];
 assert.equal(writes.length,3);
 assert.deepEqual(items,a.presets[0].equipped);
 assert.deepEqual(tank.selected,['c1-whale']);
 assert.equal(tank.timeOfDay,'dawn');
 assert.equal(tank.density,52);
 assert.equal(tank.speed,1.2);
 assert.equal(tank.reducedMotion,false);
 assert.equal(settledFish(tank).length,COLLECTION_SIZE);
});

test('collection placement shows and settles an unlocked animal, without unlocking or showing a locked chapter',async t=>{
 const {settledFish}=await import('../src/collection.ts');
 const s=snapshot(),writes=[];
 const api={snapshot:async()=>structuredClone(s),saveAquarium:async a=>{
  writes.push(a);s.preferences.aquarium=a;return structuredClone(s);
 }};
 const ui=await mount(t,React.createElement(BadgeDialog,{api,copy:zh,onClose:()=>{},initialTab:'collection'}));
 await ui.click(ui.button('小蓝鲸'));await ui.click(ui.button('放入鱼缸'));
 assert.deepEqual(writes[0].selected,['c1-whale']);assert.deepEqual(settledFish(writes[0]),['c1-whale']);
 assert.equal(writes[0].enabled,true);
 await ui.click(ui.button('鳐鱼'));
 assert.equal(document.querySelector('.wt-field-note button'),null);
 await ui.click(ui.button('整章放入鱼缸'));
 assert.deepEqual(writes[1].selected,['c1-whale','c1-clownfish']);
 assert.deepEqual(settledFish(writes[1]),writes[1].selected);
});

test('an observed encounter can be replayed without changing the tank, or counting a second discovery',async t=>{
 const s=snapshot(),writes=[];
 const ui=await mount(t,React.createElement(AquariumEditor,{preferences:s.preferences,collection:s.collection,profileId:'local-reef',onSave:async p=>writes.push(p)}));
 const key='whale-trail.encounters.v1.local-reef';
 await act(async()=>{window.localStorage.setItem(key,'home');window.dispatchEvent(new window.Event('storage'));});
 await ui.click([...document.querySelectorAll('.wt-habitat-tabs button')].find(b=>b.textContent.includes('观察手册')));
 assert.equal(document.querySelectorAll('[data-encounter]').length,19);
 assert.equal(document.querySelector('[data-encounter="return"]'),null);
 assert.equal(document.querySelectorAll('[data-seen=true]').length,1);
 await ui.click(ui.button('回看 · 小丑鱼回家'));
 assert.ok(document.querySelector('.wt-trial-scene canvas'));
 await ui.click(ui.button('再看一次'));await ui.click(ui.button('关闭回看'));
 assert.equal(window.localStorage.getItem(key),'home');
 assert.equal(document.querySelector('.wt-trial-scene'),null);
 assert.deepEqual(writes,[]);
});

test('the first three shop offers are affordable; trial and comparison preserve the wallet, buying and placing uses a single request',async t=>{
 const s=snapshot(),calls=[];
 s.economy={owned:['driftwood'],equipped:['driftwood'],balance:60,coinsPerHour:2,asOf:Date.now(),remainder:0};
 const api={snapshot:async()=>structuredClone(s),equipItem:async(id,place)=>{
  calls.push(['equip',id,place]);s.economy.equipped=place?[id]:[];return structuredClone(s);
 },buyItem:async(id,place)=>{
  calls.push([id,place]);s.economy.owned.push(id);if(place)s.economy.equipped=[id];
  return structuredClone(s);
 }};
 const ui=await mount(t,React.createElement(BadgeDialog,{api,copy:zh,onClose:()=>{},initialTab:'shop'}));
 const cards=[...document.querySelectorAll('.wt-product')];
 assert.deepEqual(cards.slice(0,3).map(c=>c.dataset.product),['c1-kelp','little-anchor','c1-shell']);
 for(const c of cards.slice(0,3))assert.match(c.textContent,/仅购买购买并布置/);
 assert.match(cards[0].textContent,/布置将替换「白露沉木」/);
 assert.match(cards[3].textContent,/还差 660 枚 · 约/);
 await ui.click(ui.button('试摆 · 晴潮石阶'));
 const items=()=>document.querySelector('.wt-trial-scene').dataset.trialItems;
 assert.equal(items(),'driftwood water-sunlit');
 await ui.click(ui.button('当前鱼缸'));assert.equal(items(),'driftwood');
 await ui.click(ui.button('关闭试摆'));
 await ui.click(ui.button('试摆 · 摇曳海带'));
 assert.equal(items(),'c1-kelp');
 assert.deepEqual(calls,[]);
 await ui.click(document.querySelector('.wt-shop-trial .wt-sea-action'));
 assert.deepEqual(calls,[['c1-kelp',true]]);
 assert.ok(document.querySelector('[data-focus-item="c1-kelp"]'));
 await ui.click(ui.button('撤销替换'));
 assert.deepEqual(calls.at(-1),['equip','driftwood',true]);
 assert.ok(s.economy.owned.includes('c1-kelp'));
 assert.equal(document.querySelector('.wt-trial-scene'),null);
 await ui.click(cards[1].querySelector('.wt-product-foot button'));
 assert.deepEqual(calls.at(-1),['little-anchor',undefined]);
});

test('shop estimates include fractional progress and recorded years protect annual offers without replacing a festival badge',async()=>{
 const {offerFor,shortDelay}=await import('../src/client/shop-rules.ts');
 const {SHOP_ITEMS,isInSeason}=await import('../src/shop-catalog.ts');
 const item=id=>SHOP_ITEMS.find(g=>g.id===id);
 const now=Date.parse('2027-01-01T07:30Z'),today='2027-01-01';
 const wallet={owned:[],equipped:[],balance:44,coinsPerHour:1,asOf:now-900_000,remainder:1_800_000};
 const badge=item('spring-lamp').badgeId;
 const offer=(g,days=[],badges=[],day=today)=>offerFor(g,wallet,new Set(badges),day,now,isInSeason(g,day,days));
 const kelp=offer(item('c1-kelp'));
 assert.equal(kelp.state,'saving');assert.equal(kelp.missing,1);
 assert.equal(shortDelay(kelp.delay,false),'15 分钟');
 assert.equal(offer(item('whale-cup-2026')).state,'ended');
 assert.equal(offer(item('whale-cup-2026'),['2026-05-12']).state,'saving');
 assert.equal(offer(item('orrery-2027'),[],[],'2026-12-31').state,'upcoming');
 assert.equal(offer(item('spring-lamp'),['2026-02-17']).state,'badge');
 assert.equal(offer(item('spring-lamp'),[],[badge]).state,'saving');
});
test('first round can start the pair without a claim, auto-opens the tank and remembers dismissal per profile',async t=>{
 const s={...snapshot(2),profileId:'first-cove'};
 const api={snapshot:async()=>structuredClone(s),saveAquarium:async tank=>{
   s.preferences={aquarium:structuredClone(tank)};return structuredClone(s);
 }};
 const ui=await mount(t,React.createElement(BadgeDialog,{api,copy:zh,onClose:()=>{}}));
 await ui.click(ui.button('放入浅湾'));
 assert.equal(s.preferences.aquarium.enabled,true);
 assert.deepEqual(s.preferences.aquarium.selected,['c1-whale','c1-clownfish']);
 assert.deepEqual(s.preferences.aquarium.settled,s.preferences.aquarium.selected);
 assert.ok(document.querySelector('.wt-editor'));
 await ui.click(ui.button('我的徽章'));
 assert.equal(document.querySelector('.wt-first-lagoon'),null);
});
test('a manually hidden tank stays hidden on the welcome path, no mutation required',async t=>{
 const s={...snapshot(2),profileId:'quiet'};
 s.preferences.aquarium.visibilityChosen=true;
 const ui=await mount(t,React.createElement(BadgeDialog,{api:{snapshot:async()=>s},copy:zh,onClose:()=>{}}));
 assert.doesNotMatch(document.body.textContent,/放入浅湾/);
 await ui.click(ui.button('看看鱼缸'));
 assert.equal(document.querySelector('.wt-editor [role=switch]').checked,false);
});
test('a saved shift works without pay, and pay masking and visibility remain separate',async t=>{
 const profile='just-hours',s={...snapshot(),profileId:profile};
 const api={snapshot:async()=>s};
 const ui=await mount(t,React.createElement(React.Fragment,null,
  React.createElement(PixelInstrument,{profile,badges:2,onOpen:()=>{}}),
  React.createElement(BadgeDialog,{api,copy:zh,initialTab:'settings',onClose:()=>{}})));
 assert.equal(document.querySelector('.wt-work-settings [type=number]').required,false);
 await act(async()=>document.querySelector('.wt-work-settings form').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true})));
 const hud=()=>document.querySelector('[data-whale-instrument]').textContent;
 assert.match(hud(),/距离下班/);assert.doesNotMatch(hud(),/工资/);
 const key='whale-trail.work-clock.v1.'+profile;
 const shift=JSON.parse(window.localStorage.getItem(key));
 assert.equal(shift.annual,0);
 for(const hidePay of [false,true]){
  window.localStorage.setItem(key,JSON.stringify({...shift,annual:33000,hidePay}));
  await act(async()=>window.dispatchEvent(new window.Event('whale-trail:work-clock')));
  assert.equal(hud().includes('今天已赚工资'),!hidePay);
  assert.match(hud(),/距离下班/);
 }
});
test('art requests are lazy per tab and never include a locked secret; import warning is explicit',async t=>{
 const requests=[];
 const s={...snapshot(2),art:{},warnings:['web-import'],unearned:[{id:'hidden.future',name:'未来',family:'hidden',threshold:1}]};
 const api={snapshot:async()=>structuredClone(s),badgeArt:async ids=>{requests.push(ids);return Object.fromEntries(ids.map(id=>[id,image]));}};
 const ui=await mount(t,React.createElement(BadgeDialog,{api,copy:zh,initialTab:'aquarium',onClose:()=>{}}));
 assert.equal(requests.length,0);
 await ui.click(ui.button('我的徽章'));
 assert.deepEqual(requests,[['days.1','days.2']]);
 assert.match(document.body.textContent,/已排除网页版/);
 assert.equal(document.querySelector('[data-badge-id="days.2"] img').getAttribute('src'),image);
 await ui.click(ui.button('水族馆'));await ui.click(ui.button('我的徽章'));
 assert.equal(requests.length,1);
});

test('a new visitor can try the clownfish encounter before any round, without purchases or a real tank',async t=>{
 const s={...snapshot(0),profileId:'lagoon-empty',activeDates:[],collection:{chapters:[],unlockedDecor:[]},metrics:{days:0,dialogues:0,streak:0,bestStreak:0,tokens:0,missingUsage:0}};
 const writes=[];
 const api={snapshot:async()=>structuredClone(s),saveAquarium:async a=>{writes.push(a);return s;},buyItem:async id=>{writes.push(id);return s;}};
 const ui=await mount(t,React.createElement(BadgeDialog,{api,copy:zh,onClose:()=>{}}));
 assert.ok(document.querySelector('.wt-cove canvas[data-aquarium-mode="preview"]'));
 assert.equal(document.querySelector('.wt-cove-start'),null);
 await ui.click(ui.button('试看 · 小丑鱼回家'));
 assert.ok(document.querySelector('.wt-cove [data-whale-replay="home"]'));
 assert.equal(document.querySelector('.wt-cove-start'),null);
 await ui.click(ui.button('返回浅湾'));
 assert.equal(document.querySelector('.wt-cove [data-whale-replay]'),null);
 assert.deepEqual(writes,[]);
});

test('a first reef from existing history saves once and closes directly onto an available new chat',async t=>{
 const {collectionView}=await import('../src/collection.ts');
 const s={...snapshot(),profileId:'lagoon-old',metrics:{...snapshot().metrics,days:86,dialogues:362},
   collection:collectionView(Array(86).fill(1),Array(362).fill(1))};
 const writes=[];
 let closed=0;
 const api={snapshot:async()=>structuredClone(s),saveAquarium:async(a,items)=>{
   writes.push({a,items});s.preferences.aquarium=a;return structuredClone(s);
 }};
 const ui=await mount(t,React.createElement(BadgeDialog,{api,copy:zh,onClose:()=>{closed++;}}));
 const hud=document.createElement('div');hud.setAttribute('data-whale-instrument','');document.body.prepend(hud);
 assert.match(document.querySelector('.wt-cove').textContent,/86 天.*362 轮.*128 种.*虎鲸/);
 await ui.click(ui.button('试看 · 小丑鱼回家'));
 assert.equal(document.querySelector('.wt-cove-start'),null);
 await ui.click(ui.button('返回浅湾'));
 assert.equal(writes.length,0);
 await ui.click(ui.button('放入浅湾'));
 assert.equal(writes.length,1);
 assert.equal(writes[0].items,undefined);
 assert.equal(writes[0].a.selected.includes('c2-anemone'),false);
 assert.ok(writes[0].a.selected.includes('c6-orca'));
 assert.deepEqual(writes[0].a.selected,writes[0].a.settled);
 assert.equal(document.querySelector('.wt-cove'),null);
 assert.equal(closed,1);
});
