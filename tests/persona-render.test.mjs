import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import sharp from 'sharp';
import {PERSONA_CODES} from '../src/year-personas.ts';
import {personaOutfits,outfitPersona} from '../src/partner-catalog.ts';
import {paintPersona} from '../src/pixel/persona-art.ts';

function surface(){
 const draws=[],fills=[];
 let depth=0;
 const ctx={
   draws,fills,
   save(){depth++;},restore(){assert.ok(--depth>=0);},
   drawImage(...args){draws.push(args);},fillRect(...args){fills.push(args);},
   clearRect(){},beginPath(){},lineTo(){},moveTo(){},closePath(){},translate(){},clip(){},scale(){},
   check(){
     assert.equal(depth,0);
     assert.ok(fills.every(rect=>rect.every(Number.isFinite)));
     assert.ok(draws.every(rect=>rect.slice(1).every(Number.isFinite)));
   }
 };
 return ctx;
}

test('annual wardrobe assets share the sixteen complete 320px portraits in passport order',async()=>{
 const source=await sharp('src/client/art/keepers.webp').raw().toBuffer({resolveWithObject:true});
 const {width,height,channels}=source.info;
 assert.deepEqual([width,height,channels],[1280,1280,4]);
 assert.deepEqual(personaOutfits.map(outfitPersona),PERSONA_CODES);
 assert.equal(personaOutfits.length,16);
 const fingerprints=new Set();
 for(let i=0;i<16;i++){
   const ox=i%4*320,oy=Math.floor(i/4)*320;
   let area=0,minY=320,maxY=0;
   for(let y=0;y<320;y++)for(let x=0;x<320;x++){
     const offset=((y+oy)*width+x+ox)*4;
     if(source.data[offset+3]<100)continue;
     minY=Math.min(minY,y);maxY=Math.max(maxY,y);area++;
   }
   const hash=createHash('sha256');
   for(let y=oy;y<oy+320;y++)hash.update(source.data.subarray((y*width+ox)*4,(y*width+ox+320)*4));
   fingerprints.add(hash.digest('hex'));
   assert.ok(area>22_000&&minY>0&&minY<24&&maxY>290&&maxY<318,PERSONA_CODES[i]);
 }
 assert.equal(fingerprints.size,16);
});

test('all 16 persona suits register twenty poses, correctly distinguish a greeting from carrying a kitten and animate steps',()=>{
 const atlas={},guest={};
 for(const [slot,suit] of personaOutfits.entries()){
  const gait=new Set();
  for(let r=0;r<5;r++)for(let f=0;f<4;f++){
    const ctx=surface();
    paintPersona(ctx,320,atlas,suit,r===4?0:r,f,r===4?f:undefined,guest);
    ctx.check();
    const [src,x,y,w,h]=ctx.draws[0];
    assert.equal(src,atlas);assert.equal(x,slot%4*320);assert.equal(y,Math.floor(slot/4)*320);
    assert.equal(w,320);assert.ok(h>245&&h<=320);
    if(r===0)assert.equal(h,320);
    if(r===1||r===2)gait.add(JSON.stringify([ctx.fills,ctx.draws]));
    const arms=ctx.draws.find(a=>a[0]===guest);
    if(r>=3)assert.deepEqual(arms.slice(1,5),[f*320,r===4?0:960,320,320]);
    else assert.equal(arms,undefined);
  }
  assert.equal(gait.size,8);
 }
});

test('late decode and an idle / cradle frame with the same tile index still update when motion is reduced',async()=>{
 const bundle=await build({entryPoints:['src/pixel/companion-art.ts'],bundle:true,platform:'node',format:'esm',loader:{'.webp':'empty'},write:false});
 const {pixelCompanionPainter}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
 const ctx=surface(),sheet={},cat={},persona={};
 const firstElementChild={style:{},getContext:()=>ctx};
 const button={style:{},ownerDocument:{defaultView:{devicePixelRatio:1}},firstElementChild,dataset:{}};
 const state={x:100,footY:160,height:120,facing:1,action:'idle',actionMs:3220,kitten:{phase:'sit',side:1,elapsed:0}};
 let decoded,requests=0;
 const paint=pixelCompanionPainter(button,()=>sheet,()=>cat,()=>{requests++;return decoded;});
 paint(state,'star');assert.equal(requests,0);
 paint(state,'mbti-intj');assert.equal(ctx.draws.at(-1)[0],sheet);
 decoded=persona;
 paint(state,'mbti-intj');assert.equal(ctx.draws.at(-1)[0],persona);
 const count=ctx.draws.length;
 paint({...state,x:110},'mbti-intj');assert.equal(ctx.draws.length,count);
 state.kitten.phase='held';
 paint(state,'mbti-intj');
 assert.equal(button.dataset.keeperPose,'cradle');
 assert.equal(ctx.draws.at(-1)[0],cat);
 state.kitten.phase='sit';paint(state,'mbti-intj');
 assert.equal(button.dataset.keeperPose,'idle');
 assert.equal(ctx.draws.at(-1)[0],persona);
 ctx.check();
});
