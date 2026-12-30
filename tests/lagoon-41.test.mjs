import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canPreviewLagoon,firstTank,readyToStart} from '../src/client/lagoon.ts';
import {CHAPTERS,collectionView,defaultPreferences,validatePreferences} from '../src/collection.ts';
import {getEncounters} from '../src/symbiosis.ts';

function log(days,dialogues){
  const proof=n=>Array.from({length:n},(_,i)=>i+1);
  return {preferences:defaultPreferences(),metrics:{days,dialogues},collection:collectionView(proof(days),proof(dialogues))};
}

test('zero rounds can preview but cannot start a real tank',()=>{
  for(const entry of [log(0,0),log(0,5),log(1,0)]){
    assert.equal(canPreviewLagoon(entry),true);
    assert.equal(readyToStart(entry),false);
    assert.equal(firstTank(entry),undefined);
  }
});

test('one-click selection is deterministic, fits the route and never lends shop items',()=>{
  for(const {days,dialogues} of CHAPTERS){
    const data=log(days,dialogues);
    data.preferences.aquarium.reducedMotion=true;
    const before=structuredClone(data);
    const plan=firstTank(data);
    assert.deepEqual(data,before);
    assert.deepEqual(plan,firstTank(data));
    assert.deepEqual(validatePreferences(plan,data.collection.unlockedDecor,true),plan);
    const {enabled,selected,settled,reducedMotion}=plan.aquarium;
    assert.equal(enabled,true);
    assert.deepEqual(selected,settled);
    assert.deepEqual(selected.slice(0,2),['c1-whale','c1-clownfish']);
    assert.ok(selected.length>=5&&selected.length<=14);
    assert.equal(selected.includes('c2-anemone'),false);
    assert.equal(reducedMotion,true);
    if(days>=2)assert.ok(getEncounters(selected,[]).some(e=>e.id==='sentinel'));
  }
  const deep=firstTank(log(86,362)).aquarium.selected;
  assert.ok(deep.includes('c6-orca'));
  assert.ok(deep.includes('c3-sardines'));
  assert.ok(deep.includes('c4-jellyfish'));
  assert.ok(deep.includes('c13-gardeneel'));
  assert.notDeepEqual(deep,firstTank(log(86,363)).aquarium.selected);
  assert.ok(firstTank(log(180,1000)).aquarium.selected.includes('c8-bluewhale'));
  assert.ok(firstTank(log(365,1000)).aquarium.selected.includes('c9-beluga'));
});

test('existing preferences, even a hidden or empty custom aquarium, prevent the welcome override',()=>{
  const data=log(86,362);
  for(const change of [{visibilityChosen:true},{enabled:true},{selected:['c1-whale']},{settled:['c1-whale']},{presets:[{}]},{layout:[{}]}]){
    const state={...data,preferences:{aquarium:{...data.preferences.aquarium,...change}}};
    assert.equal(canPreviewLagoon(state),false);
    assert.equal(firstTank(state),undefined);
  }
  assert.equal(firstTank({...data,economy:{equipped:['c2-anemone']}}),undefined);
});
