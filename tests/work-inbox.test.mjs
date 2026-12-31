import test from 'node:test';
import assert from 'node:assert/strict';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {JSDOM} from 'jsdom';
import {createWorkLog} from '../src/work-log.ts';
import {createPort,readPort} from '../src/port.ts';
import {departure,sinceDeparture,singleTarget,navigate,resolveTasks} from '../src/client/work-summary.ts';
import {registerPort,showTasks,WorkInbox,initTaskPartner} from '../qa/ui-test.mjs';

function fixture(){
  const statuses=new Map(),archive=[],listeners=new Set(),opened=[];
  const ids=['first','next','other','past','hidden','branch','empty'];
  const byId=Object.fromEntries(ids.map(id=>[id,{title:'private '+id}]));
  byId.branch.parentId='first';byId.empty.blank=true;archive.push('hidden');
  const table=getSnapshot=>({getSnapshot,subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);}});
  const stores={
    sessions:{list:table(()=>({phase:'ready',ids,byId}))},
    workspaces:{list:table(()=>({phase:'ready',archivedSessionIds:archive}))},
    'uiSession:sessionStatus':table(()=>statuses),
    uiWorkspace:{openSession(id){opened.push(id);}}
  };
  const ctx={get:key=>stores[key]};
  function set(id,approval){
    statuses.set(id,{running:true,pendingInteraction:approval?{kind:'approval',key:approval}:undefined});
    for(const fn of listeners)fn();
  }
  return {statuses,archive,opened,stores,set,ctx};
}

test('work log joins only live matched outcomes, forgets them and hashes across runtimes',async()=>{
  const log=createWorkLog(),port=createPort(log.record),at=Date.now(),ctx=fixture().ctx;
  const session={id:'past',header:{},inheritedEventCount:2};
  const event=(seq,turn,kind)=>port.observe(session,{seq,time:at+seq,type:kind?'turn/end':'turn/start',data:{turn,reason:{kind}}},at+seq);
  event(1,1);event(2,1,'completed');event(3,2);event(4,2,'aborted');event(5,3);event(6,3,'error');event(6,3,'error');
  const start=log.snapshot(0,at+6);
  const away=departure(start,at+8);
  event(7,4);event(8,4,'completed');event(9,5);event(10,5,'blocked');
  const result=log.snapshot(0,at+10);
  assert.deepEqual([result.done,result.failed],[1,2]);
  assert.deepEqual(sinceDeparture(away,result,at+9).map(row=>row.result),['done']);
  assert.deepEqual(sinceDeparture(away,result,at+11).map(row=>row.result),['blocked','done']);
  assert.doesNotMatch(JSON.stringify(result),/past|private/);
  const matches=await resolveTasks(result,readPort(ctx).eligible,()=>false);
  assert.equal(matches.get(result.results[0].key),'past');
  assert.equal(log.snapshot(0,at+13*3600000).results.length,0);
  for(let n=1;n<=60;n++)log.record('other','done',at+n);
  assert.equal(log.snapshot(0,at+60).results.length,40);
  log.clear();log.record('past','done',at+21);
  const reset=log.snapshot(0,at+21);
  assert.notEqual(reset.results[0].key,result.results[0].key);
  assert.deepEqual(sinceDeparture(away,reset,at+22),[]);
});

test('session navigation rechecks the exact approval and archive state, never guesses a target',async()=>{
  const f=fixture(),read=()=>readPort(f.ctx);
  for(const id of ['hidden','empty','branch','first'])f.set(id,'a1');
  f.set('next');
  const signal={state:'approval',count:2},first=singleTarget(read(),signal);
  assert.deepEqual(first,{id:'first',state:'approval',approval:'a1'});
  f.set('next','a2');
  assert.equal(singleTarget(read(),signal),undefined);
  f.set('first','a3');
  assert.equal(await navigate(read(),first),false);
  f.archive.push('first');
  assert.equal(await navigate(read(),{id:'first',state:'result'}),false);
  f.stores.uiWorkspace.openSession=async()=>{throw Error('changed');};
  assert.equal(await navigate(read(),{id:'next',state:'approval',approval:'a2'}),false);
  assert.deepEqual(f.opened,[]);
});

test('0.2 Cordis contexts expose status through the parent service and deny direct injection',async()=>{
  const f=fixture();
  f.set('next','ask');
  f.stores.uiSession={sessionStatus:f.stores['uiSession:sessionStatus']};
  delete f.stores['uiSession:sessionStatus'];
  const restricted=new Proxy(f.ctx,{get(o,k){if(k==='get')return o.get;throw Error('undeclared service');}});
  const live=readPort(restricted);
  assert.deepEqual(live.waiting,['next']);
  assert.equal(await navigate(live,singleTarget(live,{state:'approval',count:1})),true);
  delete f.stores.uiWorkspace;
  assert.equal(live.workspace(),undefined);
  delete f.stores.uiSession;
  assert.equal(readPort(restricted),undefined);
});

async function mount(t,profile){
  const f=fixture(),log=createWorkLog();
  const {window}=new JSDOM('<div id="root"></div>',{url:'https://local.invalid',pretendToBeVisual:true});
  const {document}=window;
  document.hasFocus=()=>true;
  const globals={window,document,HTMLElement:window.HTMLElement,IS_REACT_ACT_ENVIRONMENT:true};
  const old=Object.fromEntries(Object.keys(globals).map(k=>[k,globalThis[k]]));
  Object.assign(globalThis,globals);
  const stop=registerPort(f.ctx);
  const root=createRoot(document.querySelector('#root'));
  t.after(async()=>{
    await act(async()=>root.unmount());stop();window.close();
    for(const [k,v]of Object.entries(old))if(v===undefined)delete globalThis[k];else globalThis[k]=v;
  });
  const settings={port:true,outfit:'auto',coat:'ginger',collar:'none',toy:'none',quiet:false};
  const port={state:'idle',count:0,since:0};
  const read=()=>({profile,state:'desktop',visits:{},settings:{...settings},port:{...port},work:log.snapshot(0)});
  const init=()=>initTaskPartner({partner:read(),profileId:profile,earned:[],activeDates:[],metrics:{days:1},collection:{chapters:[]}});
  const calls=[];
  const call=async action=>{calls.push(action);const status=read();if(action==='take')log.take();return status;};
  init();
  await act(async()=>root.render(React.createElement(WorkInbox,{profile,english:false,call})));
  const find=selector=>document.querySelector(selector);
  const wait=async()=>{for(let i=0;i<3;i++)await act(async()=>{await new Promise(resolve=>setTimeout(resolve,6));});};
  return {...f,settings,calls,log,port,init,wait,find};
}

test('concurrent picker keeps titles private, maps past results, and handles keyboard and sharing mode',async t=>{
  const f=await mount(t,'many');
  f.set('first','a1');f.set('next','a2');f.set('other');
  f.log.record('past','max-tokens',Date.now());
  await act(async()=>{f.init();showTasks('many');});
  await f.wait();
  const text=()=>document.body.textContent;
  assert.match(text(),/2 项待确认 · 1 项运行中/);
  assert.doesNotMatch(text(),/private/);
  await act(async()=>f.find('.wt-work-bar button').click());
  assert.match(text(),/private past/);
  assert.doesNotMatch(text(),/private hidden|private branch/);
  assert.doesNotMatch(JSON.stringify(window.localStorage),/private|first|past/);
  await act(async()=>f.find('[data-kind="max-tokens"]').click());
  assert.deepEqual(f.opened,['past']);assert.equal(f.find('.wt-work'),null);
  await act(async()=>showTasks('many'));
  assert.doesNotMatch(text(),/private/);
  await act(async()=>f.set('next'));
  assert.match(text(),/1 项待确认 · 2 项运行中/);
  await act(async()=>document.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true})));
  assert.equal(f.find('.wt-work'),null);
  await act(async()=>showTasks('many'));
  await act(async()=>{window.localStorage.setItem('whale-trail.meeting.v1','on');window.dispatchEvent(new window.Event('whale-trail:meeting'));});
  assert.equal(f.find('.wt-work'),null);
});

test('return brief excludes pre-departure replies, only interrupts once and respects quiet settings',async t=>{
  const f=await mount(t,'away');
  let clock=Date.now();
  t.mock.method(Date,'now',()=>clock);
  f.log.record('past','done',clock-300);
  const event=async name=>act(async()=>{window.dispatchEvent(new window.Event(name));});
  await event('blur');clock+=6100;
  f.set('next','a2');f.log.record('first','done',clock);f.log.record('other','error',clock);
  await act(async()=>f.init());
  await event('focus');await event('focus');
  assert.match(f.find('.wt-return').textContent,/1 项待确认 · 1 轮未完成 · 1 轮完成/);
  assert.deepEqual(f.calls,['status']);
  await act(async()=>f.find('.wt-return button').click());
  assert.equal(document.querySelectorAll('.wt-inbox-row').length,3);
  await act(async()=>f.find('.wt-work-history button').click());
  assert.equal(document.querySelectorAll('.wt-inbox-row').length,4);
  await act(async()=>f.find('.wt-work-head button').click());
  await act(async()=>showTasks('away'));
  assert.equal(document.querySelectorAll('.wt-inbox-row').length,4,'manual review always shows all recent results');
  await act(async()=>f.find('.wt-work-head button').click());
  await event('blur');clock+=6100;
  await event('focus');assert.equal(f.find('.wt-return'),null,'no repeat for the same waiting session');
  await event('blur');clock+=6100;
  f.settings.quiet=true;f.settings.quietStart='00:00';f.settings.quietEnd='23:59';
  clock=new Date(clock).setHours(12,0,0,0)+86400000;
  f.log.record('past','done',clock);await act(async()=>f.init());
  await event('focus');assert.equal(f.find('.wt-return'),null);
});

test('desktop handoff is consumed once and cannot redirect to a replacement session',async t=>{
  const f=await mount(t,'direct');
  f.set('first','a1');Object.assign(f.port,{state:'approval',count:1});
  f.log.handoff(f.port,'first');
  await act(async()=>f.init());await f.wait();
  assert.deepEqual(f.opened,['first']);
  assert.deepEqual(f.calls,['take']);
  f.log.handoff(f.port,'next');
  await act(async()=>f.init());await f.wait();
  assert.deepEqual(f.opened,['first']);assert.ok(f.find('.wt-work'));
  f.settings.port=false;
  await act(async()=>f.init());
  assert.equal(f.find('.wt-work'),null);
});
