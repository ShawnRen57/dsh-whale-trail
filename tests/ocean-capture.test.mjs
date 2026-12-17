import test from 'node:test';
import assert from 'node:assert/strict';
import {recordCanvas,recordingAvailable,encodePng} from '../src/client/ocean-capture.ts';
import {captureSize,currentOceanFrame,renderOceanFrame} from '../src/client/ocean-photo.ts';

test('wallpaper and movie dimensions preserve aspect in landscape and portrait within their budgets',()=>{
  for(const [w,h] of [[1920,1080],[1080,1920],[360,800],[3440,1440],[3840,2160],[8192,8192]]){
    for(const wallpaper of [false,true]){
      const {width,height}=captureSize(w,h,wallpaper);
      const limit=wallpaper?3840:1920;
      assert.ok(Math.max(width,height)<=limit&&width*height<=limit*limit*9/16);
      assert.equal((width|height)&1,0);
      assert.ok(Math.abs(width/height-w/h)<.015);
    }
  }
  assert.deepEqual(captureSize(1920,1080,true),{width:3840,height:2160});
  assert.throws(()=>captureSize(Infinity,10));assert.throws(()=>captureSize(0,0));
});

test('without a browser, no host screen access or aquarium is assumed',async()=>{
  assert.equal(recordingAvailable(),false);
  assert.equal(currentOceanFrame(),undefined);
  assert.equal(await renderOceanFrame({}),undefined);
});

function recordingHarness(t) {
  const view=new EventTarget(),doc=new EventTarget();
  let callbacks=new Map(),now=0,closed=0,n=0,draws=0;
  Object.assign(view,{performance:{now:()=>now},setTimeout,clearTimeout,
    requestAnimationFrame:fn=>{callbacks.set(++n,fn);return n;},
    cancelAnimationFrame:i=>callbacks.delete(i)});
  class Drawing {
    constructor(){this.width=1920;this.height=1080;this.ownerDocument=doc;}
    captureStream(){return {getTracks:()=>[{stop:()=>{closed++;}}]};}
    getContext(){return {drawImage:()=>{draws++;}};}
  }
  Object.assign(doc,{defaultView:view,createElement:()=>new Drawing()});
  class Recorder {
    static isTypeSupported(type){return type==='video/webm;codecs=vp8';}
    constructor(stream,opts){this.mimeType=opts.mimeType;this.state='inactive';}
    start(){this.state='recording';}
    stop(){
      this.state='inactive';
      this.ondataavailable?.({data:new Blob(['frames'],{type:this.mimeType})});
      this.onstop?.();
    }
  }
  for(const [key,value] of Object.entries({MediaRecorder:Recorder,HTMLCanvasElement:Drawing})){
    const previous=globalThis[key];
    globalThis[key]=value;
    t.after(()=>{if(previous===undefined)delete globalThis[key];else globalThis[key]=previous;});
  }
  return {canvas:new Drawing(),doc,advance(ms){
    now=ms;
    const queue=callbacks;callbacks=new Map();
    for(const fn of queue.values())fn();
  },check(){
    assert.equal(closed,1);assert.equal(callbacks.size,0);
  },get copies(){return draws;}};
}

test('WebM fallback records from elapsed time, leaves high-res annual artwork intact and releases tracks',async t=>{
  const h=recordingHarness(t),progress=[],times=[];
  h.canvas.width=1600;h.canvas.height=3400;
  const done=recordCanvas(h.canvas,at=>times.push(at),{onProgress:f=>progress.push(f)});
  for(const ms of [4,450,5100,11900,12000])h.advance(ms);
  const blob=await done;
  assert.equal(blob.type,'video/webm;codecs=vp8');
  assert.deepEqual(times,[0,.45,5.1,11.9]);
  assert.equal(progress.at(-1),1);assert.equal(h.copies,times.length);
  assert.equal(h.canvas.height,3400);
  h.check();
});
for(const reason of ['cancelled','hidden','unmounted','draw failed'])test('no partial export when '+reason,async t=>{
  const h=recordingHarness(t),controller=new AbortController();
  const job=recordCanvas(h.canvas,()=>{if(reason==='draw failed')throw Error('paint');},{signal:controller.signal});
  if(reason==='cancelled')controller.abort();
  if(reason==='hidden'){h.doc.hidden=true;h.doc.dispatchEvent(new Event('visibilitychange'));}
  if(reason==='unmounted')h.doc.defaultView.dispatchEvent(new Event('pagehide'));
  await assert.rejects(job,reason==='draw failed'?/paint/:reason==='hidden'?/hidden/:{name:'AbortError'});
  h.check();
});

test('passport PNG takes a bounded path after click; large frames and older hosts use async fallback',async()=>{
 const payload='data:image/png;base64,iVBORw0KGgo=';
 let sync=0,asyncCalls=0;
 const frame={width:1440,height:5261,toDataURL(){sync++;return payload;},toBlob(cb){asyncCalls++;cb(new Blob(['async']));}};
 const result=await encodePng(frame);
 assert.equal(result.type,'image/png');
 assert.equal(Buffer.from(await result.arrayBuffer()).toString('hex'),'89504e470d0a1a0a');
 assert.equal(await (await encodePng({...frame,width:3840})).text(),'async');
 assert.equal(await (await encodePng({...frame,toDataURL:undefined})).text(),'async');
 assert.deepEqual([sync,asyncCalls],[1,2]);
 await assert.rejects(encodePng({...frame,toDataURL:()=> 'data:,',toBlob(cb){cb(null);}}),/PNG/);
});

test('a codec accepted by the constructor but refused at start falls back to WebM',async t=>{
 const h=recordingHarness(t),attempts=[];
 globalThis.MediaRecorder=class extends globalThis.MediaRecorder {
   static isTypeSupported(type){return type.includes('avc1')||type.includes('vp8');}
   start(){attempts.push(this.mimeType);if(this.mimeType.includes('avc1'))throw Error('No hardware encoder');super.start();}
 };
 const job=recordCanvas(h.canvas,()=>{});
 h.advance(40);h.advance(11800);h.advance(12000);
 assert.equal((await job).type,'video/webm;codecs=vp8');
 assert.equal(attempts.length,2);
 h.check();
});

test('a completely stalled viewer never exports a single still frame as a successful film',async t=>{
 const h=recordingHarness(t),job=recordCanvas(h.canvas,()=>{});
 h.advance(12000);
 await assert.rejects(job,/suspended/);
 h.check();
});
