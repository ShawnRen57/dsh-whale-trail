import test from 'node:test';
import assert from 'node:assert/strict';
import {createEcosystem} from '../src/pixel/ecosystem.ts';
import {habitats} from '../src/pixel/habitat.ts';
import {CHAPTERS} from '../src/collection.ts';
import {DECOR} from '../src/aquarium.ts';

const ids=Object.keys(habitats);
const rewardIds=DECOR.map(exhibit=>exhibit.id);
const advance=(tank,seconds,aspect=1.5)=>{
  for(let n=0;n<Math.round(seconds*60);n++)tank.advance(1/60,aspect);
};
const inhabitant=(tank,kind)=>tank.residents.find(r=>r.kind===kind);

test('every reward can live in the pixel tank; each choice creates only its own inhabitants',()=>{
  const rewards=rewardIds;
  assert.deepEqual(new Set(rewards.map(id=>id.split('-')[1])),new Set(ids));
  const full=createEcosystem(rewards,100);
  assert.deepEqual(new Set(full.residents.map(a=>a.kind)),new Set(ids));
  assert.ok(full.residents.filter(a=>a.kind==='sardines').length>10);
  for(const id of rewards){
    const solo=createEcosystem([id,id],20);
    assert.deepEqual([...new Set(solo.residents.map(a=>a.kind))],[id.split('-')[1]]);
  }
  assert.equal(createEcosystem(['c999-unknown','c999-goby','c1-bluewhale','goby'],80).residents.length,0);
});

test('sand exhibits keep their roots, grazers travel locally, and open-water residents change direction and depth',()=>{
  const tank=createEcosystem(rewardIds,72);
  const start=structuredClone(tank.residents);
  const sx=inhabitant(tank,'gardeneel').x, sy=inhabitant(tank,'gardeneel').y;
  const turtle=inhabitant(tank,'turtle'), jet=inhabitant(tank,'squid'), hermit=inhabitant(tank,'hermitcrab');
  const limits={left:1,right:0,deep:0,shallow:1};
  let turn=false, jetLift=false,hermitWalk=false;
  for(let i=0;i<3600;i++){
    tank.advance(1/60,.92);
    limits.left=Math.min(limits.left,turtle.x);limits.right=Math.max(limits.right,turtle.x);
    limits.shallow=Math.min(limits.shallow,turtle.y);limits.deep=Math.max(limits.deep,turtle.y);
    turn ||= turtle.facing<-.8;
    jetLift ||= Math.abs(jet.y-start.find(r=>r.kind==='squid').y)>.06;
    hermitWalk ||= Math.abs(hermit.x-start.find(r=>r.kind==='hermitcrab').x)>.035;
    assert.equal(inhabitant(tank,'gardeneel').x,sx);
    assert.equal(inhabitant(tank,'gardeneel').y,sy);
    if(i%120===0)assert.ok(tank.residents.every(p=>(p.x>=0 && p.x<=1) && p.y>=0 && p.y<.93 && Number.isFinite(p.phase+p.tilt+p.facing)));
  }
  assert.ok(limits.right-limits.left>.42 && limits.deep-limits.shallow>.075 && turn && jetLift && hermitWalk);
  assert.equal(inhabitant(tank,'amphora').phase,start.find(r=>r.kind==='amphora').phase);
});

test('nearby reef fish intercept falling feed and release; adjacent garden eels retreat without uprooting',()=>{
  const tank=createEcosystem(['c1-clownfish','c13-gardeneel','c3-sardines','c13-amphora'],25);
  const clown=inhabitant(tank,'clownfish'), eel=inhabitant(tank,'gardeneel');
  const x=.45,y=.77;
  const dist=()=>Math.hypot((clown.x-x)*1.45,clown.y-y);
  const before=dist();
  tank.feed(x,y,1.45);
  advance(tank,1.9,1.45);
  assert.ok(dist()<before*.32);
  assert.ok(eel.exposed<.78);
  advance(tank,8,1.45);
  assert.ok(dist()>.12);
  assert.equal(eel.exposed,1);
});


// Acceptance list is independent of habitat configuration so a swapped depth or missing
// resident fails even when both the simulation and renderer use that same configuration.
const nearKinds=['beluga','dolphin','bluewhale','whaleshark','orca','humpback','eagleray'];
const farKinds=['whale','manta','hammerhead','sawfish','sunfish','oarfish','spermwhale','ray','barracuda','tuna'];
const expectedLayers=new Map([...nearKinds.map(k=>[k,'near']),...farKinds.map(k=>[k,'far'])]);
const rewardFor=kind=>rewardIds.find(id=>id.endsWith('-'+kind));

function assertPresence(tank,w,h,expected) {
  const classified=tank.residents.filter(a=>expectedLayers.has(a.kind) || a.pelagicLayer);
  assert.deepEqual(classified.map(a=>a.kind).sort(),[...expected].sort());
  for(const a of classified) {
    assert.equal(a.pelagicLayer,expectedLayers.get(a.kind),a.kind);
    assert.equal(a.visible,true,a.kind);
    assert.ok(a.z>=0 && a.z<=1 && (a.pelagicLayer==='near' ? a.z>.58 : a.z<.58),a.kind);
    const span=tank.projectedWidth(a,w,h);
    assert.ok(Number.isFinite(span+a.phase+a.facing+a.tilt) && span>0,a.kind);
    assert.ok(a.x>0 && a.x<1 && a.y>0 && a.y<.92,a.kind);
  }
  return classified;
}

test('each open-water species swims alone on its assigned plane, including after a pane resize',()=>{
  for(const kind of expectedLayers.keys()) {
    const id=rewardFor(kind);
    assert.ok(id,kind);
    const tank=createEcosystem([id,id],100);
    let lastPhase=tank.residents[0].phase;
    for(const [w,h] of [[1240,780],[390,800],[1000,780]]) {
      tank.reframe(w/h);
      for(let i=0;i<72;i++) {
        tank.advance(.25,w/h);
        const [a]=assertPresence(tank,w,h,[kind]);
        assert.ok(a.phase>lastPhase,kind);
        lastPhase=a.phase;
      }
    }
  }
});

test('mixed, reordered and duplicate selections preserve large residents and their routes, even during feeding',()=>{
  const chosen=['orca','manta','eagleray','whale','tuna'];
  const mixed=[...chosen.map(rewardFor),'c1-kelp','c3-sardines',rewardFor('orca'),'c2-coral'];
  for(const density of [1,100]) {
    const tanks=[createEcosystem(mixed,density),createEcosystem([...mixed].reverse(),density)];
    for(const tank of tanks) tank.reframe(1.5);
    for(let i=0;i<45;i++) {
      if(i===5 || i===30) tanks[0].feed(.63,.28,1.5);
      for(const tank of tanks) {
        tank.advance(.4,1.5);
        assertPresence(tank,1200,800,chosen);
        assert.ok(tank.residents.every(a=>expectedLayers.has(a.kind) || ['kelp','sardines','coral'].includes(a.kind)));
      }
      for(const kind of chosen) {
        const a=inhabitant(tanks[0],kind),b=inhabitant(tanks[1],kind);
        assert.deepEqual([a.x,a.y,a.z],[b.x,b.y,b.z],kind);
      }
    }
  }
});

test('all 17 selected large animals remain active across the former 302-second rotation, on wide and tall panes',()=>{
  for(const [w,h] of [[1196,820],[430,800]]) {
    const tank=createEcosystem(rewardIds,36),aspect=w/h;
    tank.reframe(aspect);
    const first=assertPresence(tank,w,h,expectedLayers.keys());
    const observations=new Map(first.map(a=>[a.kind,{xMin:a.x,xMax:a.x,yMin:a.y,yMax:a.y,phase:a.phase,stepMax:0}]));
    const previous=new Map(first.map(a=>[a.kind,a]));
    for(let tick=0;tick<312*4;tick++) {
      // Snapshot numeric positions before the next mutation. Also require the same persistent actors.
      const positions=new Map([...previous].map(([kind,a])=>[kind,[a.x,a.y]]));
      tank.advance(.25,aspect);
      const animals=assertPresence(tank,w,h,expectedLayers.keys());
      const near=animals.filter(a=>a.pelagicLayer==='near'),far=animals.filter(a=>a.pelagicLayer==='far');
      assert.ok(Math.min(...near.map(a=>a.z))>Math.max(...far.map(a=>a.z)));
      for(const a of animals) {
        assert.equal(a,previous.get(a.kind),a.kind);
        const observation=observations.get(a.kind),[px,py]=positions.get(a.kind);
        observation.xMin=Math.min(observation.xMin,a.x); observation.xMax=Math.max(observation.xMax,a.x);
        observation.yMin=Math.min(observation.yMin,a.y); observation.yMax=Math.max(observation.yMax,a.y);
        assert.ok(a.phase>observation.phase,a.kind+' pose stopped');
        observation.phase=a.phase;
        observation.stepMax=Math.max(observation.stepMax,Math.hypot((a.x-px)*aspect,a.y-py));
      }
    }
    for(const [kind,d] of observations) {
      assert.ok(d.xMax-d.xMin>.025 && d.yMax-d.yMin>.015,kind+' inactive route');
      assert.ok(d.stepMax<.08,kind+' jumped between swims');
    }
  }
});

test('small tropical fish show identifiable groups, perch breaks and reform after a local feed',()=>{
  const tank=createEcosystem(rewardIds,45);
  const shoal=tank.residents.filter(a=>a.kind==='chromis');
  assert.ok(shoal.length>=4);
  assert.equal(tank.residents.filter(a=>a.kind==='mandarinfish').length,1);
  const hawk=inhabitant(tank,'longnosehawk');
  let standing=0, moving=0,previousX=hawk.x;
  const target={x:shoal[0].x+.09,y:shoal[0].y-.06};
  const distance=()=>Math.hypot((shoal[0].x-target.x)*1.3,shoal[0].y-target.y);
  const before=distance();
  tank.feed(target.x,target.y,1.3);
  advance(tank,2.3,1.3);
  assert.ok(distance()<before*.58);
  for(let i=0;i<1500;i++) {
    tank.advance(1/60,1.3);
    const step=Math.abs(hawk.x-previousX);previousX=hawk.x;
    if(step<1e-6) standing++;
    if(step>.00005) moving++;
  }
  assert.ok(standing>500 && moving>180);
  assert.ok(distance()>.07);
  assert.ok(new Set(shoal.map(a=>Math.round(a.x*1000))).size>=3);
});

test('storm fish circulate in depth around a moving centre and the freshwater guest unfurls on a separate path',()=>{
  const tank=createEcosystem(['c9-baitball','c9-galaxybetta','c8-rayschool'],60);
  const shoal=tank.residents.filter(a=>a.kind==='baitball');
  assert.ok(shoal.length>=24);
  assert.ok(tank.residents.filter(a=>a.kind==='rayschool').length>=5);
  const centre=()=>shoal.reduce((n,f)=>n+f.x,0)/shoal.length;
  const x=centre(), before=shoal.map(f=>f.x);
  for(let i=0;i<360;i++)tank.advance(1/60,1.6);
  assert.ok(Math.abs(centre()-x)>.035,'orbit moves through its lane');
  assert.ok(shoal.filter((f,i)=>f.x>before[i]).length>2);
  assert.ok(shoal.every(f=>f.z>.55&&f.z<.8));
  assert.ok(Math.max(...shoal.map(f=>f.z))-Math.min(...shoal.map(f=>f.z))>.10);
  assert.ok(inhabitant(tank,'galaxybetta').width>shoal[0].width*3);
});
