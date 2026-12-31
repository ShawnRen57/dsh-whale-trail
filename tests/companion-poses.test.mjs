import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {advanceCompanion,createCompanion,cueDaily,sendCompanion,setDaily} from '../src/panorama/companion.ts';
import {embraceFrame} from '../src/panorama/kitten.ts';
import {catRestPose} from '../src/pixel/cat-scenes.ts';
import {dailyDefault,coats} from '../src/daily.ts';

async function renderer(){
  const bundle=await build({entryPoints:['src/pixel/companion-art.ts'],bundle:true,platform:'node',format:'esm',loader:{'.webp':'empty'},write:false});
  const {pixelCompanionPainter}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
  const images=[],posture=[],sheet={},gestures={};
  const ctx={
    clearRect(){},fillRect(){},save(){},restore(){},scale(){},translate(){},
    rotate(a){posture.push(a);},
    clip(){assert.fail('A regular outfit should never clip the body')},
    drawImage(...args){images.push(args)}
  };
  const button={style:{},dataset:{},firstElementChild:{style:{},getContext:()=>ctx},ownerDocument:{defaultView:{devicePixelRatio:1}}};
  return {button,images,posture,sheet,gestures,paint:pixelCompanionPainter(button,()=>sheet,()=>gestures)};
}
function pair(){
  const s=createCompanion(1280,900,42,true);
  setDaily(s,{...dailyDefault,days:365});
  return s;
}

test('whole registered poses retain wrists and shoes throughout props, bench and costume changes',async()=>{
  const {images,posture,gestures,sheet,paint}=await renderer();
  const s=pair();
  for(const suit of [undefined,'winter','captain','sakura']){
    for(const [motion,atlas,column,row] of [
      ['read',gestures,0,0],['note',gestures,0,0],['tea',gestures,0,0],['paint',gestures,0,0],
      ['brush',gestures,3,0],['fish',gestures,3,0],['tease',gestures,0,0],
      ['stretch',sheet,2,3],['hair',sheet,1,3],['watch',sheet,2,3],
      ['sit',sheet,2,0],['sunset',sheet,2,0],['signal',sheet,2,3]
    ]){
      cueDaily(s,motion);
      s.daily.elapsed=s.daily.length*.5;
      const count=images.length;
      paint(s,suit);
      assert.equal(images.length,count+1,motion);
      assert.equal(images.at(-1)[0],atlas,motion);
      assert.deepEqual(images.at(-1).slice(1),[column*320,row*320,320,320,0,0,320,320],motion);
      paint(s,suit);
      assert.equal(images.length,count+1,'unchanged poses should reuse the last drawing');
    }
  }
  assert.ok(posture.length>0&&posture.every(a=>Math.abs(a)<.04));
});

test('a waiting task keeps a held kitten visible and an asleep pose stays still',async()=>{
  const {images,gestures,button,paint}=await renderer();
  const s=pair();
  Object.assign(s.kitten,{phase:'held',elapsed:1700});
  assert.equal(embraceFrame(s.kitten),1);
  assert.equal(embraceFrame(s.kitten,true),2);
  const signal={state:'approval',count:2,since:Date.now()-9000};
  paint(s,'captain',undefined,signal,true);
  assert.equal(button.dataset.keeperPose,'signal');
  assert.equal(images[0][0],gestures);
  assert.deepEqual(images[0].slice(1,5),[320,0,320,320]);
  s.clock+=500;
  paint(s,'captain',undefined,signal,true);
  assert.equal(images.length,1);
});

test('a stride follows distance and keeps the planted foot when slowing down',()=>{
  const s=pair();
  sendCompanion(s,240);
  const initial=s.x;
  for(let i=0;i<10;i++)advanceCompanion(s,16,1280,900);
  assert.ok(Math.abs(s.stride-(initial-s.x)/(s.height*.145))<1e-6);
  const phase=s.stride;
  advanceCompanion(s,0,1280,900);
  assert.equal(s.stride,phase);
  for(let i=0;i<300&&s.action==='run';i++)advanceCompanion(s,16,1280,900);
  assert.equal(s.action,'idle');assert.equal(s.stride,0);
});

test('resting kitten scenes paint a connected pose without cropping a head from the walking atlas',()=>{
  const s=pair();
  for(const motion of ['sleep','catstretch','paw','groom','tease']){
    cueDaily(s,motion);
    for(const ratio of [.05,.5,.95])for(const coat of coats){
      s.daily.elapsed=s.daily.length*ratio;
      s.daily.coat=coat;
      const rows=new Set();
      const ctx={fillRect(x,y,w,h){
        assert.ok([x,y,w,h].every(Number.isInteger));
        assert.ok(x>=0&&x+w<=320&&y>=0&&y+h<=160&&h>0&&w>0);
        for(let j=y;j<y+h;j++)rows.add(j);
      }};
      const anchor=catRestPose(ctx,s.daily,320);
      assert.ok(anchor.every(Number.isFinite));
      assert.equal(rows.size,Math.max(...rows)-Math.min(...rows)+1,motion);
      assert.ok(rows.has(140),motion);
    }
  }
});
