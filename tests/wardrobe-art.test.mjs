import {test} from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {wearGift} from '../src/pixel/keeper-gifts.ts';
import {outfits} from '../src/partner.ts';
import {personaOutfits} from '../src/partner-catalog.ts';
import {christmasCoat,dressKitten,suitIds} from '../src/pixel/wardrobe-art.ts';

const suits=suitIds;
function surface(width,height){
  const stamp=new Uint8Array(width*height);
  const pigments=new Set();
  return {
    fillRect(x,y,w,h){
      assert.ok([x,y,w,h].every(Number.isInteger),'wardrobe paint aligns to the physical pixel grid');
      assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=width&&y+h<=height,'costume should fit the sprite surface');
      if(y/width>0.65&&y/width<0.74)pigments.add(this.fillStyle);
      for(let i=y;i<y+h;i++)stamp.fill(1,i*width+x,i*width+x+w);
    },
    covers(x,y){ return stamp[Math.floor(y*width/320)*width+Math.floor(x*width/320)]===1; },
    painted(){return stamp.includes(1);},
    area(x,y,w,h){
      let count=0;
      for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)count+=stamp[j*width+i];
      return count;
    },
    palette(){return [...pigments].sort();}
  };
}

test('every selectable suit has independent tailoring beyond its headpiece',()=>{
  assert.deepEqual([...suits,...personaOutfits].sort(),outfits.filter(o=>o!=='base'&&o!=='auto').sort());
  assert.ok(suits.length+1>=10,'do not count automatic weather as an outfit');
  const palettes=new Set();
  for(const suit of suits){
    const c=surface(320,320);
    wearGift(c,suit,320,0,0,false);
    assert.ok(c.area(105,205,132,30)>1650,suit+' has a full skirt');
    assert.ok(c.palette().length>=4,suit+' has both pleats and trim');
    palettes.add(c.palette().join('/'));
  }
  assert.equal(palettes.size,suits.length);
});
test('a custom kitten collar suppresses the matched accessory, including in both embrace poses',()=>{
  for(const suit of suits)for(const f of [1,2]){
    const bare=surface(320,320),dressed=surface(320,320);
    wearGift(bare,suit,320,0,f,true,false);
    wearGift(dressed,suit,320,0,f,true,true);
    const area=c=>c.area(175,105,54,73);
    assert.ok(area(dressed)>area(bare),suit+' pose '+f);
    assert.equal(dressed.area(76,183,170,128),bare.area(76,183,170,128));
  }
});

test('all wardrobe sets fit all twenty keeper poses and keep both faces clear',()=>{
  for(const suit of suits)for(const size of [128,320,467]){
    for(let r=0;r<=4;r++)for(let f=0;f<4;f++){
      const c=surface(size,size);
      wearGift(c,suit,size,r===4?0:r,f,r===4);
      assert.ok(c.painted());
      const [x,y]=[[184,90],[194,99],[214,98],[180,88],f===3?[202,107]:[198,91]][r];
      assert.equal(c.covers(x,y),false,[suit,size,r,f,'keeper eyes'].join(' '));
      if(r===4&&f===1)assert.equal(c.covers(206,142),false,'kitten looking out of the keeper’s arms');
      if(r===4&&f===2)assert.equal(c.covers(199,131),false,'kitten getting a head rub');
    }
  }
});
test('kitten accessories follow all four independent poses without hiding the eyes',()=>{
  for(const suit of suits)for(const size of [64,190,320])for(let frame=0;frame<4;frame++){
    const c=surface(size,size/2);
    dressKitten(c,suit,size,frame);
    assert.ok(c.painted());
    assert.equal(c.covers([191,202,204,203][frame],[77,79,79,76][frame]),false);
  }
});

test('dressing and undressing an idle keeper repaints both sprites once and mirrors the moving pair',async()=>{
  const bundle=await build({entryPoints:['src/pixel/companion-art.ts'],bundle:true,platform:'node',format:'esm',loader:{'.webp':'empty'},write:false});
  const {pixelCompanionPainter}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
  const canvas=()=>{
    const ctx={paint:0,flip:false,clearRect(){},fillRect(){},save(){},restore(){},translate(){},scale(x){this.flip=x<0;},drawImage(){this.paint++;}};
    return {ctx,getContext:()=>ctx,style:{},dataset:{}};
  };
  const keeper=canvas(),kitten=canvas(),sheet={},catSheet={};
  const button={style:{},dataset:{},ownerDocument:{defaultView:{devicePixelRatio:2}},firstElementChild:keeper,nextElementSibling:{style:{},nextElementSibling:kitten}};
  const state={width:520,x:281,footY:264,height:172,action:'idle',actionMs:0,facing:1,kitten:{phase:'sit',elapsed:0,x:.3,lift:0,facing:1}};
  const paint=pixelCompanionPainter(button,()=>sheet,()=>catSheet);
  let count=0;
  for(const outfit of [undefined,...suits,undefined]){
    paint(state,outfit);
    paint({...state,x:284},outfit);
    count++;
    assert.equal(keeper.ctx.paint,count);
    assert.equal(kitten.ctx.paint,count);
  }
  paint({...state,action:'run',facing:-1,kitten:{...state.kitten,phase:'follow',facing:-1}},'star');
  assert.ok(keeper.ctx.flip&&kitten.ctx.flip);
  paint({...state,kitten:{...state.kitten,phase:'held',side:1,elapsed:1100}},'star');
  assert.equal(kitten.hidden,true);
  assert.equal(button.dataset.keeperPose,'stroke');
});

test('the spring lion cap follows four kitten poses, and the Christmas coat preserves the face',()=>{
  for(let f=0;f<4;f++){
    const c=surface(320,160);
    dressKitten(c,'spring',320,f);
    assert.ok(c.area(150,40,80,25)>100);
  }
  const c=surface(320,320);
  christmasCoat(c,320,0,0,false);
  assert.ok(c.area(105,205,132,30)>1650);
  assert.equal(c.covers(184,90),false);
});
