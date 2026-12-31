import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import sharp from 'sharp';
import {PERSONA_CODES} from '../src/year-personas.ts';
import {personaOutfits,outfitPersona} from '../src/partner-catalog.ts';
import {paintPersona} from '../src/pixel/persona-art.ts';

function surface(){
 const draws=[],fills=[],transforms=[],paths=[];
 let path=[];
 let depth=0;
 const ctx={
   draws,fills,transforms,paths,
   save(){depth++;},restore(){assert.ok(--depth>=0);},
   drawImage(...args){draws.push(args);},fillRect(...args){fills.push(args);},
   clearRect(){},beginPath(){path=[];},lineTo(...p){path.push(p);},moveTo(...p){path.push(p);},closePath(){},
   rect(...p){path.push(p);},clip(){paths.push(path);},
   translate(x,y){transforms.push(['translate',x,y]);},rotate(a){transforms.push(['rotate',a]);},
   scale(x,y){transforms.push(['scale',x,y]);},
   check(){
     assert.equal(depth,0);
     assert.ok(fills.every(rect=>rect.every(Number.isFinite)));
     assert.ok(draws.every(rect=>rect.slice(1).every(Number.isFinite)));
     assert.ok(transforms.every(op=>op.slice(1).every(Number.isFinite)));
     assert.ok(paths.flat(2).every(Number.isFinite));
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
    const stepping=r===1||r===2;
    const body=ctx.draws.filter(a=>a[0]===atlas);
    assert.equal(body.length,stepping?3:1);
    for(const draw of body)assert.deepEqual(draw.slice(1),[slot%4*320,Math.floor(slot/4)*320,320,320,0,0,320,320]);
    if(stepping){
      gait.add(JSON.stringify(ctx.transforms));
      const [left,right,hem]=ctx.paths;
      assert.equal(ctx.paths.length,3);
      assert.ok(left[0][1]>250&&right[0][1]>250);
      assert.equal(left[0][0]+left[0][2],right[0][0]);
      assert.deepEqual(hem.slice(0,2),[[0,0],[320,0]]);
      assert.ok(hem.slice(2).every(([,y])=>y>250));
      assert.equal(ctx.fills.length,0);
    }else assert.equal(ctx.paths.length,0);
    const kitten=ctx.draws.filter(a=>a[0]===guest);
    if(r===4&&(f===1||f===2))assert.deepEqual(kitten.map(a=>a.slice(1,5)),[[0,320,320,160]]);
    else assert.equal(kitten.length,0);
  }
  assert.equal(gait.size,8);
 }
});

test('reading, grooming, sitting, badge hops and steering keep each costume intact',()=>{
 const atlas={},guest={};
 for(const suit of personaOutfits){
   const poses=new Set();
   for(const motion of ['read','brush','sit','badge',undefined]){
     const ctx=surface();
     const hold=motion==='read'?0:motion==='brush'?3:undefined;
     const pose=motion?{show:1,step:640,offset:motion==='badge'?-18:0,seated:motion==='sit'}:undefined;
     paintPersona(ctx,128,atlas,suit,0,0,hold,guest,{motion},pose,!motion);
     ctx.check();
     assert.equal(ctx.draws.length,1);
     assert.equal(ctx.draws[0][0],atlas);
     assert.deepEqual(ctx.draws[0].slice(3,5),[320,320]);
     assert.equal(ctx.paths.length,0);
     assert.equal(ctx.fills.length,0);
     if(motion==='badge')assert.ok(ctx.transforms.some(([op,,y])=>op==='translate'&&y===-18));
     poses.add(JSON.stringify(ctx.transforms));
   }
   assert.equal(poses.size,5);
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
