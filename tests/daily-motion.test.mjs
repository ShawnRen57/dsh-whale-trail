import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceCompanion,createCompanion,setDaily,cueDaily,sendCompanion,reactCompanion} from '../src/panorama/companion.ts';
import {daytimeActivities} from '../src/panorama/daily-motion.ts';
import {dailyDefault,motions,coats,collars,toys} from '../src/daily.ts';
import {keeperPose,behindKeeper,beforeKeeper} from '../src/pixel/keeper-scenes.ts';
import {catAdornment,kittenCoat} from '../src/pixel/cat-coat.ts';
import {catFurniture,kittenMotion} from '../src/pixel/cat-scenes.ts';
import sharp from 'sharp';

function pair(days=365){
 const s=createCompanion(400,560,47,true);
 setDaily(s,{...dailyDefault,days});
 return s;
}
const tick=(s,n=1,reduced=false)=>{for(let i=0;i<n;i++)advanceCompanion(s,20,400,560,reduced);};

test('daily pool follows local hour, gates watercolours and never starves kitten routines',()=>{
 for(const [hour,m] of [[6,'stretch'],[9,'note'],[12,'tea'],[15,'paint'],[18,'sunset'],[20,'snuggle'],[23,'nap']])
   assert.ok(daytimeActivities(hour,365).includes(m));
 assert.equal(daytimeActivities(16,29).includes('paint'),false);
 assert.equal(daytimeActivities(16,30).includes('paint'),true);
 const s=pair(1),activities=new Set();
 for(let i=0;i<18000;i++){
   tick(s);
   if(s.daily.motion)activities.add(s.daily.motion);
 }
 assert.ok(activities.size>=5);
 assert.ok(!activities.has('paint')&&!activities.has('together')&&!activities.has('signal'));
 assert.equal(s.daily.days,1);
});
test('all daily cues resolve inside the pane without changing profile options or leaving a stuck pet',()=>{
 for(const [i,m] of motions.entries()){
   const s=pair();
   const options={days:365,coat:coats[i%coats.length],collar:collars[i%collars.length],toy:toys[i%toys.length]};
   setDaily(s,options);cueDaily(s,m);
   const observed=new Set();
   let reversal=0,last=s.facing;
   for(let t=0;t<s.daily.length+180;t+=20){
     const x=s.kitten.x,y=s.kitten.lift;
     tick(s);
     if(t===600){setDaily(s,{...options});assert.equal(s.daily.elapsed,620);}
     assert.ok(Number.isFinite(s.x)&&s.x>=s.halfWidth&&s.x<=s.width-s.halfWidth,m);
     assert.ok(s.kitten.x>=0&&s.kitten.x<=1&&s.kitten.lift>=0,m);
     assert.ok(Math.abs(x-s.kitten.x)<.04&&Math.abs(y-s.kitten.lift)<.08,m);
     if(s.facing!==last)reversal++;last=s.facing;
     observed.add(s.kitten.phase);
   }
   if(['nap','snuggle','together'].includes(m))assert.ok(observed.has('held'),m);
   if(m==='chase')assert.ok(reversal>=2);
   assert.equal(s.daily.motion,undefined,m);
   for(const key of Object.keys(options))assert.equal(s.daily[key],options[key]);
 }
});
test('click priority, flag dismissal, reduced motion and smooth interrupted cat arrivals',()=>{
 const s=pair();
 cueDaily(s,'snuggle');tick(s,100);assert.equal(s.kitten.phase,'held');
 cueDaily(s,'note');tick(s,5);assert.equal(s.kitten.phase,'down');
 cueDaily(s,'together');tick(s,160);assert.equal(s.kitten.phase,'held');
 sendCompanion(s,80);assert.equal(s.daily.motion,undefined);assert.equal(s.action,'run');
 cueDaily(s,'signal');tick(s);assert.equal(s.daily.motion,'signal');
 cueDaily(s,undefined);assert.equal(s.daily.motion,undefined);
 cueDaily(s,'whale',0);reactCompanion(s);assert.equal(s.daily.motion,undefined);
 cueDaily(s,'read');tick(s,500,true);
 assert.equal(s.daily.elapsed,0);assert.equal(s.daily.still,true);
 const pose=keeperPose(s.daily,0);
 assert.equal(pose.show,1);
 tick(s,20);assert.equal(s.daily.elapsed,400);
});
test('all companion and kitten art layers render finite pixel runs on mobile and retina scales',()=>{
 let paints=0;
 const ctx={fillRect(...coords){assert.ok(coords.every(Number.isInteger));paints++;}};
 const s=pair();
 for(const size of [115,320,463])for(const m of motions){
   cueDaily(s,m);
   for(const ratio of [.23,.48,.79]){
     s.daily.elapsed=s.daily.length*ratio;
     const pose=keeperPose(s.daily,0);
     behindKeeper(ctx,s.daily,size,pose);
     beforeKeeper(ctx,s.daily,size,pose);
     kittenMotion(ctx,s.daily,size,true);
   }
   for(const toy of toys){
     s.daily.toy=toy;catFurniture(ctx,s.daily,size,true,false);catFurniture(ctx,s.daily,size,true,true);
   }
   for(const collar of collars)for(const frame of [0,1,2,3]){
      catAdornment(ctx,collar,size,frame,false);
      if(frame===1||frame===2)catAdornment(ctx,collar,size,frame,true);
   }
 }
 assert.ok(paints>1000);
});
test('coat palettes are distinct and cached, retain source alpha, and do not repaint the keeper outside the two cradle masks',async()=>{
 const {info,data}=await sharp('src/pixel/art/keeper-kitten.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const sheet={naturalWidth:info.width,naturalHeight:info.height,data};
 let reads=0;
 const owner={createElement(){
   const canvas={getContext(){return {
     drawImage(){},getImageData(){reads++;return {data:Buffer.from(data)};},
     putImageData(img){canvas.data=img.data;}
   };}};
   return canvas;
 }};
 const output=[];
 for(const coat of coats){
   const atlas=kittenCoat(sheet,coat,owner);
   assert.equal(atlas,kittenCoat(sheet,coat,owner));
   for(const previous of output)assert.ok(!previous.equals(atlas.data));
   output.push(atlas.data);
   let coatPixels=0,cuddlePixels=0;
   for(let i=0;i<data.length;i+=4){
     assert.equal(data[i+3],atlas.data[i+3]);
     if(data[i]===atlas.data[i])continue;
     const x=i/4%1280,y=Math.floor(i/4/1280);
     if(y>=320)coatPixels++;
     else{
       assert.ok(x>=490&&x<=860&&y>=111&&y<170);
       cuddlePixels++;
     }
   }
   if(coat!=='ginger')assert.ok(coatPixels>1000&&cuddlePixels>120,coat);
 }
 assert.equal(reads,4);
});
