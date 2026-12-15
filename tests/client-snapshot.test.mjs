import test from 'node:test';
import assert from 'node:assert/strict';
import {CHAPTERS, defaultPreferences} from '../src/collection.ts';
import {createClientApi} from '../src/client/api.ts';

test('a newly loaded client presents its current collection for every view from an older running host', async () => {
  const legacy=['c15-anglerfish','c15-vampiresquid','c15-tubeworm','c15-blackcoral'];
  const live=CHAPTERS.find(c=>c.id==='c15').rewards[0];
  const chapters=CHAPTERS.map(chapter=>({...chapter,unlocked:true,completedAt:13000,progress:{days:140,dialogues:750}}));
  chapters.find(c=>c.id==='c15').rewards=[...legacy,live];
  const items=chapters.flatMap(c=>c.rewards);
  const preferences=defaultPreferences();
  preferences.aquarium.selected=['c15-anglerfish','c1-whale',live];
  const legacyPreferences={...preferences,card:{signature:'旧版签名',badgeIds:[]}};
  const incoming={collection:{chapters,unlockedDecor:items},preferences:legacyPreferences,previewAquarium:{...preferences.aquarium,selected:items},metrics:{dialogues:1000}};
  const updates=[];
  const api=createClientApi(async()=>({ok:true,value:{data:incoming}}),v=>updates.push(v));
  for (const result of [await api.snapshot(),await api.savePreferences(preferences),await api.savePreviewAquarium(incoming.previewAquarium),await api.restore('legacy')]) {
    assert.equal(result.collection.chapters.length,20);
    assert.deepEqual(result.collection.chapters.find(c=>c.id==='c15'),{
      ...chapters.find(c=>c.id==='c15'),rewards:[live],
    });
    assert.equal(result.collection.chapters.flatMap(c=>c.rewards).length,items.length-legacy.length);
    assert.deepEqual(result.collection.unlockedDecor,items.filter(id=>!legacy.includes(id)));
    assert.deepEqual(result.previewAquarium.selected,result.collection.unlockedDecor);
    assert.deepEqual(result.preferences.aquarium.selected,['c1-whale',live]);
    assert.ok(!('card' in result.preferences));
    assert.deepEqual(result.metrics,incoming.metrics);
  }
  assert.equal(updates.length,3);
  assert.ok(updates.every(v=>v.previewAquarium.selected.length===items.length-legacy.length));
  assert.equal(incoming.collection.unlockedDecor.length,items.length,'the RPC response is not mutated');
  // A release with a smaller catalogue or no aquarium members must not gain chapter rewards.
  const partial={collection:{chapters:[{id:'c15',rewards:[legacy[0],live]}],unlockedDecor:[]}};
  const older=createClientApi(async()=>({ok:true,value:{data:partial}}),()=>{});
  assert.deepEqual(await older.snapshot(),{collection:{chapters:[{id:'c15',rewards:[live]}],unlockedDecor:[]}});
  const minimal=createClientApi(async()=>({ok:true,value:{data:{metrics:{days:1}}}}),()=>{});
  assert.deepEqual(await minimal.snapshot(),{metrics:{days:1}});
});

test('a failed resident change does not block or reorder queued tank edits',async t=>{
  const preferences=defaultPreferences();
  const changes=[], requests=[];
  const failed=Promise.withResolvers(), added=Promise.withResolvers(), started=Promise.withResolvers();
  const original=structuredClone(preferences);
  t.mock.method(console,'error',()=>{});
  const api=createClientApi(async request=>{
    if(request.type==='snapshot') return {ok:true,value:{data:{preferences:structuredClone(preferences)}}};
    requests.push(request);
    if(requests.length===1) return failed.promise;
    if(requests.length===2){started.resolve();await added.promise;}
    if(request.type==='set-aquarium') preferences.aquarium=structuredClone(request.aquarium);
    else assert.fail('Unexpected write: '+request.type);
    return {ok:true,value:{preferences:structuredClone(preferences),economy:{coins:5}}};
  },s=>changes.push(structuredClone(s.preferences)));

  await api.snapshot();
  const rejected=assert.rejects(api.saveAquarium({...original.aquarium,selected:['c2-ray']}),/lost connection/);
  const first={...original.aquarium,enabled:true,selected:['c1-whale']};
  const last={...first,selected:['c1-whale','c1-clownfish']};
  const firstClick=api.saveAquarium(first);
  const secondClick=api.saveAquarium(last);
  await Promise.resolve();
  assert.deepEqual(requests.map(r=>r.type),['set-aquarium'],'later writes wait while the first RPC is in flight');
  failed.resolve({ok:false,error:new Error('lost connection')});
  await rejected;
  await started.promise;
  assert.equal(requests.length,2);
  assert.deepEqual(changes,[],'a failed write never publishes an optimistic result');
  added.resolve();
  const [firstResult,finalResult]=await Promise.all([firstClick,secondClick]);
  assert.deepEqual(requests.map(r=>r.type),['set-aquarium','set-aquarium','set-aquarium']);
  assert.deepEqual(firstResult.preferences,{...original,aquarium:first});
  assert.deepEqual(finalResult.preferences,{...original,aquarium:last});
  assert.deepEqual(changes,[firstResult.preferences,finalResult.preferences]);
  assert.deepEqual(preferences,finalResult.preferences);
});

test('saving a fish selection cannot replay the last cached desktop location', async () => {
  for(const state of ['home','desktop']) {
    const preferences=defaultPreferences();
    const updates=[];
    const api=createClientApi(async r=>({ok:true,value:r.type==='snapshot'
      ?{data:{preferences,profileId:'qa',partner:{state,profile:'qa'}}}
      :r.type==='partner'?{profile:'qa',state:state==='home'?'desktop':'home'}:{preferences}}),d=>updates.push(d));
    assert.equal((await api.snapshot()).partner.state,state);
    await api.partner(state==='home'?'invite':'back','qa');
    const saved=await api.saveAquarium(preferences.aquarium);
    assert.equal(saved.partner,undefined);
    assert.equal(updates[0].partner,undefined);
    assert.equal(updates[0].profileId,'qa');
  }
});
