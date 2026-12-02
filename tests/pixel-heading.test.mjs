import test from 'node:test';
import assert from 'node:assert/strict';
import {turnToCourse} from '../src/pixel/motion.ts';
import {createEcosystem} from '../src/pixel/ecosystem.ts';
import {CHAPTERS} from '../src/collection.ts';

test('station keeping and slow vertical drift retain a profile until a complete course reversal',()=>{
  const fish={facing:1,heading:{side:0,progress:1,backtrack:0,hold:0}};
  for(let i=0;i<120;i++)turnToCourse(fish,i%2===0?.0007:-.0007,1/60,1/60,.06);
  assert.equal(fish.facing,1);
  const turning=[];
  for(let i=0;i<42;i++){
    // Once the turn begins, a momentary stop cannot freeze a half-turned fish.
    turnToCourse(fish,i<5?-.051:0,1/60,1/60,.06);
    turning.push(fish.facing);
  }
  assert.ok(turning.some(n=>Math.abs(n)<.2));
  assert.ok(turning.every((n,i)=>!i||n<=turning[i-1]));
  assert.equal(turning.at(-1),-1);
});

test('all residents show the front only during a brief left/right turn, including slow water, baitballs and feeding',()=>{
  const ids=CHAPTERS.flatMap(c=>c.rewards);
  for(const [speed,hz,aspect] of [[.1,60,.68],[1,60,1.65],[3,30,1.45]]){
    const tank=createEcosystem(ids,50), delta=1/hz;
    tank.reframe(aspect);
    const tracks=tank.residents.map(f=>({side:Math.sign(f.facing),seen:0,frames:0,settled:false}));
    let complete=0,frontSamples=0;
    for(let i=0;i<hz*36;i++){
      if(i%(11*hz)===hz)tank.feed(i%2===0?.31:.61,.48,aspect);
      tank.advance(delta*speed,aspect,delta);
      for(const [index,fish] of tank.residents.entries()){
        const t=tracks[index];
        if(Math.abs(fish.facing)<.999999){
          t.frames++;
          if(Math.abs(fish.facing)<.32){frontSamples++;t.seen++;}
          assert.ok(t.frames*delta<=.35,fish.kind+' lingered in its turn');
          assert.ok(t.seen*delta<=.101,fish.kind+' lingered facing the glass');
        } else {
          if(t.frames && t.settled){
            assert.notEqual(Math.sign(fish.facing),t.side,fish.kind+' flashed its face without turning');
            complete++;
          }
          t.side=Math.sign(fish.facing);t.frames=0;t.seen=0;t.settled=true;
        }
      }
    }
    assert.ok(complete>20 && frontSamples>20,'real turns are visible at speed '+speed);
  }
});
