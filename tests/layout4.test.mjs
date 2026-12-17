import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaultPreferences,validatePreferences,preferencesSchema,storedPreferencesSchema} from '../src/collection.ts';
import {furnishings} from '../src/client/shop-rules.ts';
import {allSpecies,loadScene,saveScene,sceneMatches} from '../src/client/habitat.ts';
import {applyTemplate,boundProp,decodeScene,draftOf,importPlan,replaceProp,sameScene,sceneCode} from '../src/client/scene-code.ts';
import {tiles} from '../src/pixel/art/shop/index.ts';
import {anchorFor} from '../src/pixel/reef-layout.ts';

const equipped=['water-sunlit','frame-amber','c1-shell','c2-coral','c1-kelp'];
const tank={...defaultPreferences().aquarium,settled:allSpecies.slice(0,7),selected:allSpecies.slice(0,3)};
const sample=draftOf(tank,equipped,'aurora');
const arranged=applyTemplate(sample,'polar');

test('WT4 is deterministic, bounded, portable and whitelists only display data',()=>{
 const code=sceneCode({...arranged,profileId:'privacy-probe',work:{salary:12345},balance:321,settled:allSpecies,history:[1],name:'private'});
 const decoded=decodeScene(' '+code.slice(0,16)+'\n'+code.slice(16));
 assert.deepEqual(Object.keys(decoded).sort(),['density','equipped','layout','selected','speed','timeOfDay','weather']);
 assert.equal(sceneCode(decoded),code);
 assert.throws(()=>decodeScene(code+'x'));
 assert.throws(()=>decodeScene(code.padEnd(16385)));
 assert.throws(()=>decodeScene(code.replace('WT4','WT5')));
 assert.throws(()=>sceneCode({...arranged,equipped:[...equipped,'water-moon']}));
 assert.throws(()=>sceneCode({...arranged,equipped:['unregistered']}));
 assert.throws(()=>sceneCode({...arranged,layout:[{...arranged.layout[0],x:-1}]}));
 assert.throws(()=>sceneCode({...arranged,layout:[...arranged.layout,arranged.layout[0]]}));
 assert.throws(()=>sceneCode({...arranged,selected:['private-data']}));
 assert.throws(()=>sceneCode({...arranged,selected:[allSpecies[0],allSpecies[0]]}));
});
test('projections keep props afloat or grounded at every pane width, including all stock templates',()=>{
 const all=[...new Map(furnishings.map(i=>[i.slot,i.id])).values()];
 for(const mood of ['lagoon','polar','harbour']){
   const set=applyTemplate({...sample,selected:allSpecies,equipped:all},mood);
   assert.equal(set.layout.length,all.length-2);
   assert.equal(decodeScene(sceneCode(set)).layout.length,set.layout.length);
 }
 for(const aspect of [.61,1.78,3.8])for(const item of furnishings){
   if(['waters','frame'].includes(item.slot))continue;
   for(const layer of ['near','mid','far']){
     const p=boundProp(sample,item.id,{x:-1,foot:-1,layer,scale:2.75,flip:true},aspect);
     const a=anchorFor(item.id,item.slot,'water-sunlit',aspect,p);
     assert.ok(a.x>0&&a.foot>=a.size&&a.foot<1,item.id);
     assert.equal(a.layer,layer);
     assert.equal(a.flip,true);
     assert.equal(p.scale,1.55);
   }
 }
});
test('scene preview cannot equip unowned decor or grant fish, and preserves residents and visibility',()=>{
 const code=sceneCode(arranged);
 const known=[allSpecies[1],allSpecies[2]];
 const plan=importPlan(code,sample,known,['c1-shell']);
 assert.deepEqual(plan.draft.selected,known);
 assert.deepEqual(plan.draft.equipped,['c1-shell']);
 assert.deepEqual(plan.draft.layout.map(l=>l.id),['c1-shell']);
 assert.deepEqual(plan.fish.minus,[allSpecies[0]]);
 assert.deepEqual(plan.missingFish,[allSpecies[0]]);
 assert.equal(plan.missingGoods.length,4);
 assert.equal(sample.selected.length,3);
 assert.throws(()=>validatePreferences({aquarium:{...tank,selected:allSpecies}},known,true));
 const next=loadScene(tank,plan.draft);
 assert.deepEqual(next.settled,tank.settled);
 assert.equal(next.enabled,false);
});
test('placement and weather survive preset saves, schema validation and backups, legacy scenes reset positions',()=>{
 const moved=replaceProp(arranged,boundProp(arranged,'c1-shell',{x:.37,layer:'near',flip:true},1.7));
 const preferences={...tank,layout:moved.layout};
 const saved=saveScene(preferences,equipped,'海风','breeze','rain');
 const p=storedPreferencesSchema.parse(preferencesSchema.parse({aquarium:{...preferences,presets:[saved]}}));
 const scene=p.aquarium.presets[0];
 assert.equal(sceneMatches(p.aquarium,equipped,scene,'rain'),true);
 assert.equal(sceneMatches(p.aquarium,equipped,scene,'clear'),false);
 assert.equal(sceneMatches(tank,equipped,scene,'rain'),false);
 assert.equal(loadScene(tank,scene).layout.find(v=>v.id==='c1-shell').flip,true);
 assert.equal(loadScene(preferences,saveScene(tank,equipped,'old','old')).layout,undefined);
 assert.equal(sceneMatches(tank,equipped,saveScene(tank,equipped,'old','old'),'snow'),true);
});

test('full shelves leave the painted centre open and avoid burying smaller pieces in any template',()=>{
 const aspect=16/9;
 for(const stock of [furnishings,[...furnishings].reverse()]){
  const kit=[...new Map(stock.map(item=>[item.slot,item])).values()];
  const theme=kit.find(item=>item.slot==='waters').id;
  for(const mood of ['lagoon','polar','harbour']){
   const scene=applyTemplate({...sample,equipped:kit.map(item=>item.id)},mood);
   const rects=[];
   for(const p of scene.layout){
    const slot=kit.find(item=>item.id===p.id).slot;
    const a=anchorFor(p.id,slot,theme,aspect,p);
    const [,,,w,h]=tiles[p.id];
    const unit=a.size/Math.max(w,h),width=unit*w/aspect,height=unit*h;
    const rect={left:a.x-width/2,right:a.x+width/2,top:a.foot-height,bottom:a.foot,area:width*height};
    assert.ok(rect.bottom<=.946,'reserve the frame edge');
    for(const other of rects){
     const dx=Math.max(0,Math.min(other.right,rect.right)-Math.max(other.left,rect.left));
     const dy=Math.max(0,Math.min(other.bottom,rect.bottom)-Math.max(other.top,rect.top));
     assert.ok(dx*dy<.55*Math.min(rect.area,other.area),mood+' '+p.id);
    }
    rects.push(rect);
   }
  }
 }
});

test('WT4 diff identifies a repositioned or flipped item even when all counts match',()=>{
 const original=arranged.layout[0];
 const changed=replaceProp(arranged,{...original,flip:!original.flip});
 assert.ok(sameScene(arranged,decodeScene(sceneCode(arranged))));
 assert.ok(!sameScene(arranged,changed));
 const plan=importPlan(sceneCode(changed),arranged,allSpecies,equipped);
 assert.deepEqual(plan.items,{plus:[],minus:[]});
 assert.deepEqual(plan.adjusted,[original.id]);
 assert.deepEqual(importPlan(sceneCode(changed),arranged,allSpecies,[]).adjusted,[]);
});
