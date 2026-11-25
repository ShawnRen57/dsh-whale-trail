import test from 'node:test';import assert from 'node:assert/strict';import{existsSync}from'node:fs';import{build}from'esbuild';import{JSDOM}from'jsdom';
async function load(path){if(!existsSync(path))return{};const r=await build({entryPoints:[path],bundle:true,platform:'node',format:'esm',write:false});return import('data:text/javascript;base64,'+Buffer.from(r.outputFiles[0].text).toString('base64'));}
const pet=await load('src/panorama/companion.ts'),ocean=await load('src/panorama/model.ts'),input=await load('src/panorama/interaction.ts');
test('companion starts at approved size and feet baseline and reaches a click without teleporting',()=>{
 assert.equal(typeof pet.createCompanion,'function','companion state is not implemented');const s=pet.createCompanion(1000,800,9);assert.equal(s.height,240);assert.equal(s.footY,772);assert.ok(s.x>750);pet.sendCompanion(s,100);let maxStep=0;
 for(let i=0;i<360;i++){const old=s.x;pet.advanceCompanion(s,1000/60,1000,800);maxStep=Math.max(maxStep,Math.abs(s.x-old));}
 assert.ok(Math.abs(s.x-100)<5);assert.ok(maxStep<10);assert.equal(s.footY,772);assert.equal(s.action,'idle');
});
test('pet clicks react, idle autonomously acts, and resize/reduced motion keep feet and bounds',()=>{
 assert.equal(typeof pet.createCompanion,'function');const s=pet.createCompanion(1000,800,4);pet.reactCompanion(s);assert.equal(s.action,'react');pet.advanceCompanion(s,500,1000,800,true);assert.equal(s.action,'react');assert.equal(s.frame,0);
 for(let i=0;i<120;i++)pet.advanceCompanion(s,16.67,1000,800);assert.notEqual(s.action,'react');let active=false;for(let i=0;i<1600;i++){pet.advanceCompanion(s,16.67,1000,800);active||=s.action!=='idle';}assert.ok(active);
 pet.sendCompanion(s,-999);for(let i=0;i<300;i++)pet.advanceCompanion(s,16.67,320,500);assert.ok(s.x>=s.halfWidth&&s.x<=320-s.halfWidth);assert.equal(s.footY,482.5);assert.ok(s.frame>=0&&s.frame<6);
});
test('only empty in-bounds scene clicks pass through; controls and composer remain native',()=>{
 assert.equal(typeof input.mapSceneClick,'function');const d=new JSDOM('<div id="empty"></div><button id="b">button</button><textarea id="t"></textarea><div role="dialog"><span id="dialogChild"></span></div><button data-whale-companion id="pet"></button>');const region={left:200,top:0,width:1000,height:800,exclude:{left:400,top:300,width:600,height:180}};
 for(const id of ['b','t','dialogChild','pet'])assert.equal(input.mapSceneClick(d.window.document.getElementById(id),300,600,region),undefined);
 const target=d.window.document.getElementById('empty');assert.equal(input.mapSceneClick(target,600,400,region),undefined);assert.equal(input.mapSceneClick(target,100,600,region),undefined);assert.deepEqual(input.mapSceneClick(target,700,650,region),{x:.5,y:.8125});d.window.close();
});
test('all36 authored pieces have size/depth contrast, bounded selection and immutable fixed anchors',()=>{
 assert.equal(typeof ocean.createOcean,'function');const ids=ocean.PLACEMENTS.map(i=>i.id);assert.equal(new Set(ids).size,36);const state=ocean.createOcean([...ids,'unknown',ids[0]],100);assert.ok(state.entities.length>=36&&state.entities.length<=52);
 const sizes=ocean.PLACEMENTS.filter(i=>!i.fixed).map(i=>i.width);assert.ok(Math.max(...sizes)/Math.min(...sizes)>=5);assert.ok(new Set(ocean.PLACEMENTS.map(i=>i.depth)).size>=3);
 const fixed=state.entities.filter(e=>e.fixed).map(e=>[e.key,e.x,e.y]);for(let i=0;i<7200;i++)ocean.advanceOcean(state,1000/30);for(const[key,x,y]of fixed){const e=state.entities.find(e=>e.key===key);assert.equal(e.x,x);assert.equal(e.y,y);}assert.ok(state.entities.every(e=>[e.x,e.y,e.vx,e.vy].every(Number.isFinite)));
});
test('a click attracts only agile selected fish and they smoothly return; rapid retarget never jumps',()=>{
 assert.equal(typeof ocean.createOcean,'function');const state=ocean.createOcean(['c1-clownfish','c2-tang','c3-sardines','c6-lanternfish','c7-flyingfish','c8-bluewhale','c2-coral'],24);for(let i=0;i<60;i++)ocean.advanceOcean(state,16.67);ocean.attractFish(state,.5,.5);assert.ok(state.target.keys.length>0);assert.ok(state.target.keys.every(k=>state.entities.find(e=>e.key===k).agile));
 const dist=()=>state.entities.filter(e=>state.target.keys.includes(e.key)).reduce((n,e)=>n+Math.hypot(e.x-state.target.x,e.y-state.target.y),0)/state.target.keys.length;const before=dist();for(let i=0;i<240;i++)ocean.advanceOcean(state,16.67);assert.ok(dist()<before*.7);
 const prior=state.entities.map(e=>[e.x,e.y]);ocean.attractFish(state,.75,.3);ocean.advanceOcean(state,16.67);assert.ok(state.entities.every((e,i)=>Math.hypot(e.x-prior[i][0],e.y-prior[i][1])<8));for(let i=0;i<1000;i++)ocean.advanceOcean(state,16.67);assert.equal(state.target,undefined);
});

test('the left reef boundary stays continuous as swimmers change depth', () => {
 const step = .001;
 for (let y = .13; y <= .81; y += step) {
  const horizontalDisplacement = Math.abs(ocean.waterLeft(y) - ocean.waterLeft(y - step)) * 1600;
  assert.ok(horizontalDisplacement < 2.5, 'one vertical pixel must not teleport a fish across the reef');
 }
});
