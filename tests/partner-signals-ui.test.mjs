import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {BadgeDialog,zh,en} from '../qa/ui-test.mjs';

async function setup(t,copy=zh,location='home'){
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
  const profileId='signals-'+location+'-'+copy.title;
  const data={profileId,newReef:location==='pure',timezone:'Asia/Shanghai',earned:[],unearned:[],activeDates:[],metrics:{days:0},warnings:[],art:{},
    collection:{chapters:[],unlockedDecor:[]},preferences:{aquarium:{enabled:true,selected:[],reducedMotion:true}}};
  const calls=[];
  let enabled=false;
  const api={snapshot:async()=>data,partner:async(action,profile,options)=>{
    calls.push(action);
    if(action==='configure')enabled=options.port;
    return {profile,state:location==='hidden'?'hidden':'home',available:false,visits:{},sequence:calls.length,
      port:enabled?{state:'approval',count:4,since:Date.now()}:undefined};
  }};
  await act(async()=>root.render(React.createElement(BadgeDialog,{api,copy,onClose:()=>{},initialTab:'partners'})));
  const find=selector=>document.querySelector(selector);
  const click=async(selector,text='')=>{
    const el=[...document.querySelectorAll(selector)].find(e=>e.textContent.startsWith(text));
    assert.ok(el,'missing '+selector+' '+text);
    await act(async()=>el.click());
  };
  await click('.wt-partner-nav button',copy===zh?'任务信号':'Agent signals');
  return {find,click,calls};
}

test('all six demonstrations use the same keeper in the existing preview and stay local while disabled',async t=>{
  const {find,click,calls}=await setup(t);
  const pier=find('.wt-pier');
  const keeper=pier.querySelector('[data-whale-companion]');
  assert.ok(keeper);
  assert.equal(find('.wt-port-page input').checked,false);
  assert.equal(find('.wt-port-page canvas, .wt-harbour'),null);
  for(const [button,state,label] of [
    ['执行中','working','Agent 工作中'],['待确认','approval','等待你确认'],['多任务','working','3 项进行中'],
    ['完成','done','本轮回复完成'],['失败','failed','本轮未完成'],['空闲','idle','空闲']
  ]){
    await click('.wt-port-demo button',button);
    assert.equal(pier.querySelector('[data-whale-companion]'),keeper);
    assert.equal(pier.dataset.agentPort,state);
    assert.equal(pier.dataset.scene,state==='approval'?'signal':undefined);
    assert.ok(find('.wt-signal-line [role=status]').textContent.includes(label));
    assert.ok(find('.wt-port-demo [aria-pressed=true]').textContent.startsWith(button));
  }
  await click('.wt-signal-line button','结束演示');
  assert.equal(pier.dataset.agentPort,undefined);
  assert.equal(find('.wt-port-page input').checked,false);
  assert.deepEqual(calls,[]);
});

test('live approval resumes after a sample and on returning to Agent signals, disabling clears it',async t=>{
  const {find,click,calls}=await setup(t,en);
  const pier=find('.wt-pier');
  const text=()=>find('.wt-signal-line [role=status]').textContent;
  await click('.wt-port-page input');
  assert.match(text(),/Approval needed.*4 active/);
  assert.equal(pier.dataset.scene,'signal');
  await click('.wt-port-demo button','Done');
  assert.equal(pier.dataset.agentPort,'done');
  assert.equal(pier.dataset.scene,undefined);
  await click('.wt-signal-line button','End preview');
  assert.equal(pier.dataset.scene,'signal');
  await click('.wt-port-demo button','Multiple');
  await click('.wt-partner-nav button','Wardrobe');
  assert.equal(pier.dataset.agentPort,undefined);
  await click('.wt-partner-nav button','Agent signals');
  assert.match(text(),/Approval needed.*4 active/);
  await click('.wt-port-page input');
  assert.equal(pier.dataset.scene,undefined);
  assert.equal(pier.dataset.agentPort,undefined);
  assert.ok(calls.every(action=>action==='configure'||action==='status'));
});

test('turning on signals respects pure water and a hidden desktop companion',async t=>{
  for(const [location,hint] of [['pure','馆内陪伴'],['hidden','找回伙伴']]){
    await t.test(location,async t=>{
      const {find,click,calls}=await setup(t,zh,location);
      await click('.wt-port-page input');
      assert.ok(find('.wt-signal-hint').textContent.includes(hint));
      assert.equal(find('.wt-companion-state').textContent,location==='pure'?'纯水景':'暂时隐藏');
      assert.ok(calls.every(action=>action==='configure'||action==='status'));
    });
  }
});
