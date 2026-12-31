import test from 'node:test';
import assert from 'node:assert/strict';
import {createLivingReef,drawFriend} from '../src/pixel/living-reef.ts';
import {reefKinds} from '../src/reef.ts';

const look=stage=>({seed:1027,flora:'fan',...Object.fromEntries(reefKinds.map(id=>[id,stage]))});

// Record draw calls at the layer boundary, leaving sprite brushes offscreen.
function fixture(){
  const cells=[],calls=[];
  let placements=0;
  const brush=()=>new Proxy({createLinearGradient:()=>({addColorStop(){}})},{
    get:(target,key)=>target[key]??(()=>{})
  });
  const doc={createElement(tag){
    assert.equal(tag,'canvas');
    const sheet={getContext:brush};
    cells.push(sheet);return sheet;
  }};
  const ctx=brush();
  for(const key of ['drawImage','translate','transform','scale','rotate','fillRect','save','restore']){
    ctx[key]=(...args)=>{
      for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v));
      calls.push([key,...args.map(a=>typeof a==='object'?[a.width,a.height]:a)]);
    };
  }
  const tank=createLivingReef(doc,'water-sunlit',()=>{placements++;return [];});
  const frame=(data,t=0,w=890,h=510,layout=undefined,low=false)=>{
    calls.length=0;
    tank.back(ctx,w,h,data,t,.9,low);tank.school(ctx);tank.roots(ctx,layout);
    assert.equal(calls.filter(c=>c[0]==='save').length,calls.filter(c=>c[0]==='restore').length);
    return calls.slice();
  };
  return {ctx,cells,calls,tank,frame,placements:()=>placements};
}

test('growth is opt-in and each zero stage completely removes that motif',()=>{
  const {frame,cells}=fixture();
  assert.deepEqual(frame(undefined),[]);
  const stages=look(0);
  assert.deepEqual(frame(stages),[]);
  assert.equal(cells.length,0);
  for(const kind of reefKinds){
    stages[kind]=1;
    const first=frame(stages);
    assert.ok(first.length>0,kind);
    stages[kind]=5;
    assert.notDeepEqual(frame(stages),first,kind);
    stages[kind]=0;
    assert.deepEqual(frame(stages),[],kind);
  }
  assert.deepEqual(frame(undefined),[]);
  assert.ok(cells.every(c=>c.width===0&&c.height===0));
});

test('history changes are immediately visible and still frames need no new sprites',()=>{
  const {cells,tank,frame,placements}=fixture();
  const grown=Object.freeze(look(5));
  const opening=frame(grown);
  const count=cells.length;
  assert.equal(opening.filter(call=>call[0]==='drawImage').length,15); // two whales, two plants and eleven swimmers
  assert.deepEqual(frame({...grown}),opening);
  assert.equal(cells.length,count);
  assert.equal(placements(),1);
  for(let i=1;i<=180;i++)frame(grown,i/3);
  assert.ok(cells.length<=18); // 14 whale strips, two school strips and two reef beds
  assert.equal(placements(),1);
  for(const [w,h] of [[375,700],[960,205],[130,65]])frame(grown,0,w,h,undefined,true);
  assert.equal(placements(),4);
  const layout=[];
  frame(grown,0,130,65,layout);
  assert.equal(placements(),5);
  frame({...grown,flora:'bell'});
  assert.equal(cells[0].width,0);
  assert.deepEqual(frame(undefined),[]);
  assert.deepEqual(frame(grown,0),opening);
  tank.dispose();
  assert.ok(cells.every(c=>c.width===0&&c.height===0));
});

test('a familiar resident responds only to a nearby recent ripple in motion mode',()=>{
  const {ctx,calls}=fixture();
  const marks=(level,age,x=.5,still=false)=>{
    calls.length=0;
    drawFriend(ctx,level,400,250,88,1,.9,800,500,{x,y:.5,age},still);
    return calls.filter(c=>c[0]==='fillRect');
  };
  for(let level=0;level<4;level++){
    const resting=marks(level,Infinity);
    assert.deepEqual(marks(level,.4,.85),resting);
    assert.deepEqual(marks(level,4),resting);
    assert.deepEqual(marks(level,.4,.5,true),marks(level,Infinity,.5,true));
    assert.ok(marks(level,.4).length>resting.length);
    if(level)assert.ok(resting.length>marks(level-1,Infinity).length);
  }
});
