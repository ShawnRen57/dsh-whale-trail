import test from 'node:test';import assert from 'node:assert/strict';import {JSDOM} from 'jsdom';import React,{act} from 'react';import {createRoot} from 'react-dom/client';import {renderToStaticMarkup} from 'react-dom/server';import {BadgeDialog,BadgeCard,addBadgeMenu,watchAccountMenu,zh,en} from '../qa/ui-test.mjs';
const base={earned:[],unearned:[],activeDates:[],metrics:{days:1,streak:1,bestStreak:1,tokens:1,dialogues:1,missingUsage:0},timezone:'Asia/Shanghai',warnings:[],art:{}};
test('menu insertion preserves all original actions and routes badge entry to its own opener',()=>{
 const old=[],open=[];const tree=React.createElement('div',{},React.createElement('menu',{items:[{id:'settings',label:'settings'},{id:'contact',label:'contact'},{id:'signout',label:'out'}],onSelect:id=>old.push(id),onClose:()=>old.push('close')}));const out=addBadgeMenu(tree,'我的徽章',()=>open.push(true));const menu=React.Children.toArray(out.props.children)[0];assert.deepEqual(menu.props.items.map(i=>i.id),['settings','whale-trail','contact','signout']);menu.props.onSelect('signout');menu.props.onSelect('whale-trail');assert.deepEqual(old,['signout','close']);assert.equal(open.length,1);
});
test('locked hidden cards emit neither actual artwork nor unlock tooltip DOM',()=>{const b={id:'hidden.secret',name:'secret',family:'hidden',threshold:0,value:'FOUND',label:'HIDDEN',asset:'hidden-placeholder.svg'};const html=renderToStaticMarkup(React.createElement(BadgeCard,{badge:b,art:{'hidden.secret':'SECRET-ART'},copy:zh,zone:'Asia/Shanghai'}));assert.ok(html.includes('secret'));assert.ok(!html.includes('SECRET-ART'));assert.ok(!html.includes('role="tooltip"'));});
test('dialogue progress has no manual confirmation controls and newer refresh wins',async()=>{
 const dom=new JSDOM('<html><body><div id="root"></div></body></html>',{url:'http://localhost'});globalThis.window=dom.window;globalThis.document=dom.window.document;globalThis.HTMLElement=dom.window.HTMLElement;globalThis.IS_REACT_ACT_ENVIRONMENT=true;
 let resolveOld;let reads=0;const api={snapshot:async()=>{reads++;if(reads===1)return structuredClone(base);if(reads===2)return await new Promise(r=>{resolveOld=r;});return {...structuredClone(base),metrics:{...base.metrics,dialogues:10}};},backup:async()=>'',inspect:async()=>({}),restore:async()=>base};
 const root=createRoot(document.getElementById('root'));await act(async()=>root.render(React.createElement(BadgeDialog,{api,copy:zh,onClose:()=>{}})));
 const click=async(text)=>{const button=[...document.querySelectorAll('button')].find(b=>b.textContent===text||b.getAttribute('aria-label')===text);assert.ok(button,text);await act(async()=>button.dispatchEvent(new dom.window.MouseEvent('click',{bubbles:true})));};
 assert.ok(document.body.textContent.includes('对话轮次'));assert.ok(!/任务完成确认|确认完成|撤销完成|已完成任务/.test(document.body.textContent));await click('刷新');await click('刷新');await act(async()=>resolveOld(structuredClone(base)));assert.equal(document.querySelector('.wt-stat[data-metric=dialogues] b').textContent,'10');await act(async()=>root.unmount());dom.window.close();
});

test('child-owning account menu keeps its notifications and native focus behavior', async () => {
 const dom = new JSDOM('<button id="account" data-collapsed="false" data-signed-out="false" aria-haspopup="menu" aria-expanded="false"></button><aside id="notifications">message</aside>');
 const doc = dom.window.document, trigger = doc.querySelector('#account');
 const flush = () => new Promise(resolve => setImmediate(resolve));
 let opened = 0, seat;
 const stop = watchAccountMenu(doc, next => {
  seat = next;
  if (seat) seat.button.textContent = 'My badges';
 }, () => { opened++; });
 const menu = doc.createElement('div');
 menu.setAttribute('role', 'menu');
 menu.dataset.anchorSide = 'top';
 const items = ['Settings', 'Feedback', 'Sign out'];
 menu.innerHTML = '<div>' + items.map(label => '<div class="itemWrap"><button role="menuitem" class="menuRow"><span class="icon"></span><span class="label">'+label+'</span></button></div>').join('') + '</div>';
 trigger.onclick = () => {
  const open = trigger.getAttribute('aria-expanded') !== 'true';
  trigger.setAttribute('aria-expanded', String(open));
  if (open) doc.body.append(menu); else menu.remove();
 };
 // A same-shape menu elsewhere in the app stays untouched when the account is closed.
 doc.body.append(menu);
 await flush();
 assert.equal(seat, undefined);
 menu.remove();
 trigger.click();
 await flush();
 const buttons = [...menu.querySelectorAll('button[role="menuitem"]:not(:disabled)')];
 assert.deepEqual(buttons.map(button => button.textContent), ['Settings', 'My badges', 'Feedback', 'Sign out']);
 assert.equal(seat.iconClass, 'icon');
 assert.equal(seat.labelClass, 'label');
 assert.equal(buttons[1].className, 'menuRow');
 assert.equal(buttons[1].parentElement.className, 'itemWrap');
 assert.equal(doc.querySelector('#notifications').textContent, 'message');
 buttons[1].focus();
 buttons[1].click();
 await flush();
 assert.equal(opened, 1);
 assert.equal(trigger.getAttribute('aria-expanded'), 'false');
 assert.equal(doc.activeElement, trigger);
 assert.equal(seat, null);
 trigger.click();
 await flush();
 assert.equal(menu.querySelectorAll('[data-whale-menu-item]').length, 1);
 stop();
 assert.deepEqual([...menu.querySelectorAll('button')].map(button => button.textContent), items);
 dom.window.close();
});

test('festival cards show the newer season first and its exact date on keyboard focus', async () => {
 const dom = new JSDOM('<div id="root"></div>', {url:'http://localhost'});
 globalThis.window=dom.window;
 globalThis.document=dom.window.document;
 globalThis.HTMLElement=dom.window.HTMLElement;
 globalThis.IS_REACT_ACT_ENVIRONMENT=true;
 const festivals = [[2026,'2026-02-17'],[2027,'2027-02-06']].map(([year, date]) => ({
  id:'festival.spring.'+year, name:'Spring '+year, family:'festival', threshold:year,
  value:String(year), label:'SPRING FESTIVAL', how:'春节当天有效使用', festivalDate:date
 }));
 const api={snapshot:async()=>({...base,unearned:festivals})};
 const root=createRoot(document.getElementById('root'));
 try {
  await act(async()=>root.render(React.createElement(BadgeDialog,{api,copy:en,onClose:()=>{}})));
  const groups=[...document.querySelectorAll('.wt-family')];
  assert.deepEqual(groups.map(group=>group.getAttribute('aria-label')), [en.festival+' · 2027', en.festival+' · 2026']);
  for (const [index,date] of ['2027-02-06','2026-02-17'].entries()) {
   await act(async()=>groups[index].querySelector('[data-badge-id]').focus());
   assert.equal(groups[index].querySelector('[role="tooltip"]').textContent,'Use Harness on '+date+' (SPRING FESTIVAL).');
  }
 } finally {
  await act(async()=>root.unmount());
  dom.window.close();
 }
});

test('reserved hidden designs are identified without revealing their artwork or rules',()=>{
 for(const id of ['hidden.cross-host','hidden.nesting-dolls']){
  const badge={id,name:'test',family:'hidden',how:'SPOILER',asset:'hidden-placeholder.svg'};
  const html=renderToStaticMarkup(React.createElement(BadgeCard,{badge,art:{[id]:'SECRET-ART'},copy:zh,zone:'Asia/Shanghai'}));
  assert.match(html,/预留/);
  assert.doesNotMatch(html,/SECRET-ART|SPOILER|role="tooltip"/);
 }
});
