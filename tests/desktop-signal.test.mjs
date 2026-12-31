import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {JSDOM} from 'jsdom';
import {portLabel} from '../src/port.ts';

test('desktop signals stay on the keeper through notices, localization, hiding and opt-out',async t=>{
  const {window}=new JSDOM(readFileSync(new URL('../desktop/window.html',import.meta.url),'utf8'),{pretendToBeVisual:true});
  const {document}=window, keeper=document.getElementById('keeper');
  const messages=[],frames=[];
  window.webkit={messageHandlers:{whale:{postMessage:m=>messages.push(m)}}};
  window.Image.prototype.decode=async()=>{};
  window.HTMLCanvasElement.prototype.getContext=()=>null;
  const globals={window,document,Image:window.Image,innerWidth:400,innerHeight:284,cancelAnimationFrame:()=>{},
    requestAnimationFrame:()=>0,matchMedia:()=>({matches:false,addEventListener(){}})};
  const saved=new Map(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
  Object.assign(globalThis,globals);
  t.after(()=>{
    window.close();
    for(const [key,desc] of saved)if(desc)Object.defineProperty(globalThis,key,desc);else delete globalThis[key];
  });
  // The avatar's rasterization is covered separately. Capture its input without
  // starting a native process or requiring a display in the Node test runner.
  window.framesPainted=frames;
  const art=new URL('../src/pixel/companion-art.ts',import.meta.url).href;
  const hooks=registerHooks({load(url,context,next){
    if(url!==art)return next(url,context);
    return {format:'module',shortCircuit:true,source:`
      export const pixelCompanionSheet='',pixelKittenSheet='',pixelPersonaSheet='';
      export const pixelCompanionPainter=()=> (s,outfit,period,signal,still)=>
        window.framesPainted.push({signal,still,motion:s.daily.motion});
    `};
  }});
  try{await import('../desktop/stage.ts');}finally{hooks.deregister();}
  await new Promise(resolve=>setImmediate(resolve));
  assert.ok(messages.some(m=>m.type==='ready'));
  assert.equal(document.querySelectorAll('canvas').length,2);
  const send=window.whaleReceive;
  const handoff=document.getElementById('handoff'),bubble=document.getElementById('bubble');
  const words=document.getElementById('words'),buttons=document.getElementById('buttons');
  const handoffs=()=>messages.filter(m=>m.type==='command'&&['handoff','review'].includes(m.kind));
  const configure=changes=>send({type:'config',reduced:true,outfit:'base',...changes});
  configure();
  const port={state:'approval',count:17,since:123};
  send({type:'port',port});
  assert.deepEqual(frames.at(-1),{signal:port,still:true,motion:'signal'});
  assert.equal(keeper.title,portLabel(port));
  assert.match(keeper.getAttribute('aria-label'),/鲸鱼娘.*17/);
  send({type:'notice',kind:'approval'});
  assert.equal(handoff.hidden,false);
  assert.equal(handoff.textContent,'查看');
  send({type:'port',port,waiting:2});
  assert.equal(words.textContent,'2 项待确认 · 15 项运行中');
  assert.equal(keeper.title,words.textContent);
  assert.equal(keeper.getAttribute('aria-label'),'鲸鱼娘 · '+keeper.title);
  send({type:'port',port,waiting:1});
  const notice=words.textContent;
  assert.equal(notice,'1 项待确认 · 16 项运行中');
  keeper.click();
  assert.deepEqual(handoffs(),[{type:'command',kind:'handoff'}]);
  assert.equal(words.textContent,notice);
  assert.equal(frames.at(-1).motion,'signal');
  document.getElementById('later').click();
  assert.deepEqual(messages.findLast(m=>m.type==='command'),{type:'command',kind:'snooze'});
  assert.equal(document.getElementById('bubble').hidden,true);
  assert.equal(frames.at(-1).signal,port);
  configure({hidden:true});
  assert.equal(keeper.title,'');
  assert.doesNotMatch(keeper.getAttribute('aria-label'),/17/);
  send({type:'notice',kind:'done',done:3,failed:2});
  assert.equal(bubble.hidden,true);
  handoff.click();
  assert.equal(handoffs().length,1);
  configure({english:true,reduced:false});
  assert.equal(keeper.title,portLabel(port,true,1));
  send({type:'notice',kind:'approval'});
  assert.equal(bubble.hidden,false);
  assert.equal(words.textContent,'1 awaiting approval · 16 running');
  assert.equal(handoff.textContent,'View');
  handoff.click();
  assert.equal(bubble.hidden,true);
  assert.deepEqual(handoffs()[1],{type:'command',kind:'handoff'});
  send({type:'notice',kind:'approval'});
  for(const state of ['working','done','failed','idle']){
    const value={state,count:state==='working'?5:0,since:200};
    send({type:'port',port:value});
    assert.deepEqual(frames.at(-1),{signal:value,still:false,motion:undefined});
    assert.equal(keeper.title,portLabel(value,true));
    assert.equal(document.getElementById('bubble').hidden,true);
  }
  send({type:'notice',kind:'done',done:3,failed:2});
  assert.equal(words.textContent,'3 completed · 2 incomplete');
  assert.equal(handoff.hidden,false);
  configure({passthrough:true});
  assert.equal(buttons.hidden,true);
  handoff.click();
  assert.equal(handoffs().length,2);
  configure();
  send({type:'notice',kind:'done',done:0,failed:1});
  assert.equal(words.textContent,'1 轮未完成');
  assert.equal(buttons.hidden,false);
  handoff.click();
  assert.equal(handoffs().length,3);
  assert.equal(handoffs().at(-1).kind,'review');
  assert.equal(bubble.hidden,true);
  send({type:'notice',kind:'focus'});
  assert.equal(handoff.hidden,true);
  document.getElementById('dismiss').click();
  keeper.click(); // normal interaction when there are no active turns
  assert.equal(handoffs().length,3);
  send({type:'port',port:null});
  assert.equal(keeper.title,'');
  assert.equal(frames.at(-1).signal,undefined);
  send({type:'notice',kind:'approval'});
  assert.equal(bubble.hidden,false,'reminders can be enabled on their own');
  assert.equal(handoff.hidden,true);
  handoff.click();
  assert.equal(handoffs().length,3);
});
