import test from 'node:test';
import assert from 'node:assert/strict';
import {CHAPTERS} from '../src/collection.ts';
import {SHOP_ITEMS} from '../src/shop-catalog.ts';
import {getEncounters, SYMBIOSIS} from '../src/symbiosis.ts';
import {createEcosystem} from '../src/pixel/ecosystem.ts';
import {createEncounters} from '../src/pixel/encounters.ts';
import {anchorFor} from '../src/pixel/reef-layout.ts';
import {tankLight} from '../src/pixel/tides.ts';
import {reefInk} from '../src/pixel/inks.ts';

const all=CHAPTERS.flatMap(c=>c.rewards);
const items=SHOP_ITEMS.map(g=>g.id);
const context={save(){},restore(){},fillRect(){},createRadialGradient(){return {addColorStop(){}}}};

test('all twenty observations require their displayed fish, installed decor and applicable badge',()=>{
  assert.equal(all.length,160);
  assert.equal(SYMBIOSIS.length,20);
  assert.equal(new Set(SYMBIOSIS.map(r=>r.id)).size,20);
  assert.deepEqual(getEncounters(all,items,true),SYMBIOSIS);
  assert.deepEqual(getEncounters([],items,true),[]);
  assert.deepEqual(getEncounters(['c1-whale'],[],false),[]);
  for(const r of SYMBIOSIS){
    assert.deepEqual(getEncounters(r.fish,r.equipped,r.revisit),[r],r.id);
    for(const id of r.fish)assert.equal(getEncounters(r.fish.filter(x=>x!==id),r.equipped,r.revisit).length,0);
    if(r.equipped.length)assert.equal(getEncounters(r.fish,[],r.revisit).length,0);
  }
});

test('a replay uses only live residents, a bounded close camera and one observation after the pair meets',()=>{
  for(const rule of SYMBIOSIS) {
    const seen=[], aspect=1.64;
    const motion=createEcosystem(rule.fish,40);
    const e=createEncounters(motion.residents,rule.fish,rule.equipped,{
      replay:rule.id,revisit:rule.revisit,onEncounter:id=>seen.push(id),
    });
    motion.reframe(aspect);
    e.update(0,0,0,aspect,Infinity);
    e.draw(context,820,500,0);
    assert.deepEqual(seen,[]);
    assert.equal(e.residents.length,motion.residents.length);
    let visit=false, approach=0;
    const slot=e.residents.findIndex(a=>rule.fish[0].endsWith('-'+a.kind));
    const actor=e.residents[slot];
    for(let frame=0;frame<500;frame++){
      const dt=1/30, x=actor.x, y=actor.y;
      motion.advance(dt,aspect,dt);e.update(motion.time,dt,dt,aspect,Infinity);
      e.draw(context,820,500,motion.time);
      const {camera:c}=e;
      assert.ok(c.scale>1.6&&c.x>=0&&c.y>=0&&c.x+1/c.scale<=1.0001&&c.y+1/c.scale<.94);
      assert.ok(e.residents.every(p=>Number.isFinite(p.x+p.y+p.tilt+p.phase+p.facing+p.z)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<.93),rule.id);
      if(frame>0)assert.ok(Math.hypot((actor.x-x)*aspect,actor.y-y)<.022,rule.id+' teleported');
      if(motion.time>3.95&&motion.time<6) {
        const cx=(actor.x-c.x)*c.scale,cy=(actor.y-c.y)*c.scale;
        if(cx>.06&&cx<.94&&cy>.04&&cy<.96)visit=true;
        approach=Math.max(approach,Math.hypot(actor.x-motion.residents[slot].x,actor.y-motion.residents[slot].y));
      }
    }
    assert.ok(visit,rule.id+' outside its replay camera');
    assert.ok(approach>.001,rule.id+' never left its route');
    assert.deepEqual(seen,[rule.id]);
  }
});

test('still water shows an observation pose without advancing time or closing over the clownfish',()=>{
  const rule=SYMBIOSIS.find(r=>r.id==='home');
  const motion=createEcosystem(rule.fish,20);
  const e=createEncounters(motion.residents,rule.fish,rule.equipped,{replay:rule.id,reducedMotion:true});
  e.update(0,0,0,1.6,Infinity);
  const fish=e.residents[0];
  const before=[fish.x,fish.y,fish.z,fish.tilt];
  assert.ok(fish.z>.58 && Math.abs(fish.x-.316)<.055);
  e.update(0,0,0,1.6,Infinity);
  assert.deepEqual([fish.x,fish.y,fish.z,fish.tilt],before);
  assert.equal(motion.time,0);
});

test('all water themes and viewport crops give the 64 props physical sizes, varied heights and depth',()=>{
  for(const theme of ['base',...items.filter(id=>id.startsWith('water-'))]) {
    for(const ratio of [.46,1.48,1.78,3.51]){
      const sites=SHOP_ITEMS.filter(p=>p.slot!=='waters').map(p=>anchorFor(p.id,p.slot,theme,ratio));
      assert.equal(sites.length,64);
      assert.deepEqual(new Set(sites.map(p=>p.layer)),new Set(['far','mid','near']));
      assert.ok(sites.every(p=>p.x>0&&p.x<1&&p.foot>=p.size&&p.foot<=1),theme+' '+ratio);
      assert.ok(Math.max(...sites.map(p=>p.size))>7*Math.min(...sites.map(p=>p.size)));
      assert.ok(Math.min(...sites.map(p=>p.foot))<.68);
    }
  }
  const lamp=anchorFor('c4-lighthouse','west-tower');
  const dial=anchorFor('astrolabe','west-tower');
  assert.ok(lamp.size>1.8*dial.size);
});

test('local daylight, fixed palettes and directional sprite inks retain transparency and outline contrast',()=>{
  const at=(hour,minute=0)=>tankLight('auto',new Date(2026,11,20,hour,minute));
  assert.deepEqual([at(6).period,at(12).period,at(18).period,at(23).period],['dawn','day','dusk','night']);
  assert.equal(at(5).dawn,.5);
  assert.equal(at(5).night,.5);
  assert.equal(at(19).dusk,.5);
  assert.equal(at(19).night,.5);
  assert.deepEqual(tankLight('day',new Date(2026,0,1,23)),at(12));
  assert.equal(reefInk(0),0);
  const luminance=n=>(n&255)+((n>>>8)&255)+((n>>>16)&255);
  const pigment=0x80998877;
  assert.equal(reefInk(pigment)>>>24,128);
  assert.ok(luminance(reefInk(pigment,1))>luminance(reefInk(pigment)));
  assert.ok(luminance(reefInk(pigment))>luminance(reefInk(pigment,2)));
});
