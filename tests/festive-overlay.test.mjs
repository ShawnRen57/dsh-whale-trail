import test from 'node:test';
import assert from 'node:assert/strict';
import {drawFestival} from '../src/pixel/festivals.ts';

const phases=['winter-solstice','christmas','countdown','new-year','new-year-eve','spring'];
const reference=new Date(2026,11,31,23,59,42);
function frame(kind,time,reduced=false,now=reference,width=900,height=535) {
  const calls=[];
  let depth=0;
  const ctx={
    save(){depth++;},restore(){depth--;},
    createRadialGradient(...geometry){
      const stops=[];
      return {geometry,stops,addColorStop(t,c){stops.push([t,c]);}};
    },
    fillRect(x,y,w,h){const paint=this.fillStyle;calls.push([x,y,w,h,this.globalAlpha,typeof paint==='string'?paint:[paint.geometry,paint.stops]]);},
  };
  drawFestival(ctx,kind,width,height,time,now,reduced);
  assert.equal(depth,0,'the tank retains its canvas state');
  return calls;
}

test('six holiday scenes draw different motifs, animate on the tank clock, and have a still pose',()=>{
  const seen=new Set();
  for(const name of phases){
    const first=frame(name,0);
    seen.add(JSON.stringify(first));
    assert.notDeepEqual(first,frame(name,3.4),name);
    const still=frame(name,0,true);
    assert.deepEqual(still,frame(name,7.2,true),name);
    assert.ok(still.length>50,name);
  }
  assert.equal(seen.size,6);
});

test('real countdown uses the supplied civil date and changes seconds only in the last minute',()=>{
  const draw=(d,h,m,s)=>frame('countdown',10,true,new Date(2026,11,d,h,m,s));
  assert.deepEqual(draw(31,23,58,43),draw(31,23,58,44));
  assert.deepEqual(draw(30,23,59,43),draw(30,23,59,44));
  assert.notDeepEqual(draw(31,23,59,43),draw(31,23,59,44));
  assert.notDeepEqual(draw(31,23,59,59),draw(31,23,59,0));
});

test('ornaments clear the composer, HUD and walkway on wide, narrow and journal views',()=>{
  for(const [w,h] of [[900,535],[1260,480],[390,695],[320,164]])for(const kind of phases){
    assert.equal(frame(kind,1,false,reference,0,h).length,0);
    for(const t of [0,1.26,4.8,9.1,13,18.3,21]){
      const calls=frame(kind,t,false,reference,w,h);
      assert.ok(calls.length<4500,'bounded draw calls: '+kind+' '+calls.length);
      for(const [x,y,a,b,alpha,color] of calls){
        assert.ok([x,y,a,b,alpha].every(Number.isFinite)&&a>0&&b>0&&alpha>=0&&alpha<=1);
        if(typeof color!=='string')continue; // Diffuse light is not an opaque ornament.
        assert.ok([x,y,a,b].every(Number.isInteger));
        const label=kind+' '+w+'×'+h+' '+[x,y,a,b].join(',');
        assert.ok(y+b<=.93*h,label);
        assert.ok(y+b<=.378*h||x+a<=.16*w||x>=.84*w,label);
        assert.ok(x+a<=.69*w||y>=.24*h,label);
      }
    }
  }
});
