import test from'node:test';import assert from'node:assert/strict';import{build}from'esbuild';import{mkdtemp,rm}from'node:fs/promises';import{pathToFileURL}from'node:url';import React,{act}from'react';import{createRoot}from'react-dom/client';import{JSDOM}from'jsdom';
const dir=await mkdtemp('.superpowers/panorama-ui-');
await build({entryPoints:['src/client/Aquarium.tsx'],outfile:dir+'/ui.mjs',bundle:true,platform:'node',format:'esm',packages:'external',plugins:[{name:'fixture-art',setup(b){b.onLoad({filter:/panorama-art\.ts$/},()=>({loader:'js',contents:`const a={cell:384,bounds:[.1,.1,.8,.8],anchor:[.5,.5],curves:Array.from({length:6},()=>Array(20).fill(.5))};export const HABITAT_ART='habitat';export const MARINE_ATLASES={'c1-clownfish':{...a,src:'fish'},'c8-bluewhale':{...a,src:'whale'}};export const PET_ATLASES=Object.fromEntries(['idle','walk','run','react'].map(id=>[id,{...a,src:id}]));` }));}}]});
const{Aquarium}=await import(pathToFileURL(process.cwd()+'/'+dir+'/ui.mjs'));test.after(()=>rm(dir,{recursive:true,force:true}));
test('scene loads only selected art, links empty clicks, excludes input, pauses and releases all listeners',async()=>{
 const dom=new JSDOM('<div id="root" style="width:1000px;height:800px"></div><textarea id="input"></textarea>',{pretendToBeVisual:true,url:'http://localhost'});const view=dom.window,doc=view.document;Object.assign(globalThis,{window:view,document:doc,HTMLElement:view.HTMLElement,IS_REACT_ACT_ENVIRONMENT:true});
 const loaded=[],raf=new Map();let sequence=0,now=0,disconnected=0,mediaListener;view.matchMedia=()=>({matches:false,addEventListener:(_,fn)=>mediaListener=fn,removeEventListener:()=>mediaListener=undefined});
 view.Image=class{set src(s){loaded.push(s);queueMicrotask(()=>this.onload?.());}};
 view.ResizeObserver=class{observe(){}disconnect(){disconnected++;}};
 view.requestAnimationFrame=fn=>{raf.set(++sequence,fn);return sequence;};view.cancelAnimationFrame=id=>raf.delete(id);
 const context={clearRect(){},setTransform(){},drawImage(){},fillRect(){},save(){},restore(){},translate(){},rotate(){},scale(){}};view.HTMLCanvasElement.prototype.getContext=()=>context;view.HTMLCanvasElement.prototype.getBoundingClientRect=()=>({left:100,top:0,width:1000,height:800});
 const root=createRoot(doc.getElementById('root')),prefs={enabled:true,selected:['c1-clownfish'],density:24,speed:1,color:'#3366aa',reducedMotion:false};
 await act(async()=>{root.render(React.createElement(Aquarium,{preferences:prefs,mode:'full'}));await new Promise(r=>setImmediate(r));});
 assert.deepEqual(loaded.sort(),['fish','habitat','idle','react','run','walk']);assert.equal(raf.size,1);
 const tick=(dt=50)=>{now+=dt;const callbacks=[...raf.values()];raf.clear();callbacks.forEach(fn=>fn(now));};tick();
 const pet=doc.querySelector('[data-whale-companion]'),before=Number.parseFloat(pet.style.left);
 function click(el,x,y){for(const name of['pointerdown','pointerup'])el.dispatchEvent(new view.MouseEvent(name,{bubbles:true,button:0,clientX:x,clientY:y}));}
 click(doc.body,180,200);for(let i=0;i<100;i++)tick();assert.ok(Number.parseFloat(pet.style.left)<before-200,'empty click runs toward X');
 click(doc.getElementById('input'),950,200);tick();assert.equal(pet.dataset.action,'idle','input must not start a run');
 doc.getElementById('input').focus();const mouse=new view.MouseEvent('mousedown',{bubbles:true,cancelable:true,button:0});pet.dispatchEvent(mouse);assert.equal(mouse.defaultPrevented,true);assert.equal(doc.activeElement.id,'input');await act(async()=>pet.click());tick();assert.equal(pet.dataset.action,'react');
 Object.defineProperty(doc,'hidden',{configurable:true,value:true});doc.dispatchEvent(new view.Event('visibilitychange'));assert.equal(raf.size,0);
 Object.defineProperty(doc,'hidden',{configurable:true,value:false});doc.dispatchEvent(new view.Event('visibilitychange'));assert.equal(raf.size,1);
 mediaListener({matches:true});assert.equal(raf.size,0);mediaListener({matches:false});assert.equal(raf.size,1);
 await act(async()=>root.render(React.createElement(Aquarium,{preferences:prefs,mode:'composer'})));assert.equal(doc.querySelector('[data-panorama-scene]'),null);assert.equal(raf.size,0);assert.equal(disconnected,1);assert.equal(mediaListener,undefined);
 click(doc.body,300,200);assert.equal(raf.size,0);await act(async()=>root.unmount());dom.window.close();
});
