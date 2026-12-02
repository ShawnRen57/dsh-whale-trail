import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {createCompanion,advanceCompanion,sendCompanion,reactCompanion} from '../src/panorama/companion.ts';
import {embraceFrame} from '../src/panorama/kitten.ts';

const w=840,h=600;
const tick=(s,count=1)=>{for(let i=0;i<count;i++)advanceCompanion(s,1000/60,w,h);};
function until(s,phase){
  for(let i=0;i<3600;i++){if(s.kitten.phase===phase)return;tick(s);}
  assert.fail('kitten should reach '+phase);
}
test('kitten runs, plays, lands in both arms, is stroked, leaves the arms and visits again',()=>{
  const s=createCompanion(w,h,91,true),k=s.kitten;
  const states=new Set();let last='sit',visits=0;
  for(let i=0;i<3600;i++){
    const x=k.x,y=k.lift;tick(s);
    states.add(k.phase);
    assert.ok(Math.abs((k.x-x)*w)<s.height*.045,'horizontal wrist/floor continuity');
    assert.ok(Math.abs(k.lift-y)<.064,'no jump in height at catch or release');
    if(k.phase==='held'){if(last!=='held')visits++;assert.ok([1,2].includes(embraceFrame(k)));assert.ok(k.lift>.45);}
    if(k.phase==='sit'||k.phase==='follow')assert.equal(k.lift,0);
    last=k.phase;
  }
  for(const p of ['sit','play','approach','up','held','down','follow'])assert.ok(states.has(p),p);
  assert.ok(visits>=2);
});
test('a page click takes priority during a cuddle and display resizing keeps the kitten inside the window',()=>{
  const s=createCompanion(w,h,91,true),k=s.kitten;until(s,'held');const inArms=k.lift;
  sendCompanion(s,90);assert.equal(k.phase,'down');assert.equal(k.fromLift,inArms);assert.equal(s.action,'run');
  tick(s,360);assert.ok(Math.abs(s.x-90)<3);assert.notEqual(k.phase,'held');
  for(let i=0;i<120;i++)advanceCompanion(s,1000/60,240,420);
  assert.ok(k.x>0&&k.x<1&&k.lift>=0);
  const age=k.age;for(let i=0;i<360;i++)advanceCompanion(s,1000/60,240,420,true);
  assert.equal(k.age,age);assert.ok(['sit','held'].includes(k.phase));
  reactCompanion(s);assert.equal(s.action,'react');
  assert.equal(createCompanion(w,h).kitten,undefined,'the legacy illustrated scene has no pixel pet');
});
test('held and free kitten animation cells share a bounded palette and registered ground anchors',async()=>{
  const {data,info}=await sharp('src/pixel/art/keeper-kitten.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  assert.deepEqual([info.width,info.height],[1280,480]);
  const palette=new Set();
  for(let row=0;row<2;row++)for(let col=0;col<4;col++){
    let opaque=0,last=-1;const top=320*row;
    for(let y=top;y<(row?480:320);y++)for(let x=col*320;x<(col+1)*320;x++){
      const p=(y*info.width+x)*4;if(data[p+3]===0)continue;
      assert.equal(data[p+3],255);opaque++;last=y-top;palette.add(data.readUIntBE(p,3));
    }
    assert.ok(opaque>(row?4100:20000));assert.ok(Math.abs(last-(row?141:301))<=2);
  }
  assert.ok(palette.size<=57);
});
