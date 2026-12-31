import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {AquariumEditor} from '../qa/ui-test.mjs';
import {defaultPreferences,collectionView} from '../src/collection.ts';
import {readAlbum,writeAlbum,rememberTank,addPhoto,captureFirstEncounter,tankSample,albumLimit,cleared} from '../src/client/tank-album.ts';
import {rememberEncounter} from '../src/client/encounters.ts';

function fixture(t){
  const {window}=new JSDOM('<div id="root"></div>',{url:'https://local.invalid',pretendToBeVisual:true});
  const {document}=window;
  const globals={window,document,HTMLElement:window.HTMLElement,Image:window.Image,IS_REACT_ACT_ENVIRONMENT:true};
  const saved=Object.fromEntries(Object.keys(globals).map(k=>[k,globalThis[k]]));
  Object.assign(globalThis,globals);
  window.HTMLCanvasElement.prototype.getContext=()=>null;
  const root=createRoot(document.getElementById('root'));
  t.after(async()=>{
    await act(async()=>root.unmount());
    window.close();
    for(const [key,value] of Object.entries(saved))if(value===undefined)delete globalThis[key];else globalThis[key]=value;
  });
  const preferences=defaultPreferences();
  const tank=preferences.aquarium;
  Object.assign(tank,{selected:['c1-clownfish'],enabled:true,timeOfDay:'day',settled:['c1-clownfish','c1-whale'],
    presets:[{id:'reef',selected:[],equipped:[],name:'Private scene name'}]});
  const data={preferences,profileId:'p',timezone:'Asia/Shanghai',metrics:{days:99},earned:[],unearned:[],activeDates:[],
    economy:{equipped:[],balance:77},collection:collectionView([1],[1]),previewAquarium:{...tank,selected:['c9-beluga']}};
  return {window,root,tank,data};
}
const start=Date.parse('2026-12-31T15:59:30Z');

test('only confirmed enabled scenes are saved once, isolating profiles and excluding private or hidden fields',t=>{
  const {data,tank,window}=fixture(t);
  const album=()=>readAlbum('p');
  rememberTank({...data,profileId:undefined},start);
  rememberTank({...data,preferences:defaultPreferences()},start);
  rememberTank({...data,economy:undefined},start);
  window.localStorage.setItem('whale-trail.meeting.v1','on');
  rememberTank(data,start);
  window.localStorage.removeItem('whale-trail.meeting.v1');
  assert.equal(album().photos.length,0);
  const before=structuredClone(data);
  rememberTank(data,start);rememberTank(data,start+2000);
  assert.deepEqual(data,before);
  assert.equal(album().photos.length,1);
  assert.deepEqual(album().photos[0].tags,['first']);
  assert.equal(album().photos[0].day,'2026-12-31');
  assert.equal(readAlbum('other').photos.length,0);
  const raw=window.localStorage.getItem('whale-trail.tank-album.v1.p');
  assert.doesNotMatch(raw,/settled|balance|Private|c1-whale|beluga|profile|preset|metrics/);
  tank.selected.push('c1-whale');rememberTank(data,start+3000);
  tank.selected.push('c1-clownfish');rememberTank(data,start+4000);
  assert.equal(album().photos.length,2);
  tank.selected=['c1-whale','c1-clownfish'];rememberTank(data,start+6000);
  assert.equal(album().photos.length,2);
  data.activeDates=['2027-01-01'];data.metrics.days=100;
  tank.selected.push('c8-bluewhale');
  rememberTank(data,start+60000);rememberTank(data,start+70000);
  assert.deepEqual(album().photos.at(-1).tags,['year','hundred','whale']);
  assert.equal(album().photos.length,3);
  assert.deepEqual(album().photos[0].scene.selected,['c1-clownfish']);
});

test('first actual encounter is photographed exactly once. Imported journal sightings are not recreated',t=>{
  const {tank,data}=fixture(t);
  data.economy.equipped=['c2-anemone'];
  const attempt=profile=>captureFirstEncounter('home',profile,data.timezone,tank,data.economy.equipped);
  captureFirstEncounter('home','p',data.timezone,tank,[]);
  assert.equal(readAlbum('p').photos.length,0);
  attempt('p');attempt('p');rememberEncounter('home','p');attempt('p');
  assert.equal(readAlbum('p').photos.length,1);
  assert.equal(readAlbum('p').photos[0].encounter,'home');
  rememberEncounter('home','other');attempt('other');
  assert.equal(readAlbum('other').photos.length,0);
});

test('history coalesces daily edits, is bounded, survives corrupt storage and never turns itself on after clearing',t=>{
  const {tank,data,window}=fixture(t);
  const key='whale-trail.tank-album.v1.p';
  rememberTank(data,start);
  tank.selected.push('c1-whale');rememberTank(data,start+1000);
  tank.layout=[];tank.selected.pop();rememberTank(data,start+2000);
  assert.equal(readAlbum('p').photos.length,2);
  let history=readAlbum('p');
  for(let n=1;n<=albumLimit+10;n++){
    const shot=tankSample('p',data.timezone,tank,[],start+n*86400000);
    history=addPhoto(history,shot,'manual');
    assert.equal(addPhoto(history,shot,'manual'),history);
  }
  assert.equal(history.photos.length,albumLimit);
  assert.equal(history.photos[0].at,start);
  assert.equal(writeAlbum('p',history),true);
  window.localStorage.setItem(key,'{"photos":[{"name":"bad"}]}');
  assert.equal(readAlbum('p'),undefined);
  rememberTank(data);
  assert.equal(window.localStorage.getItem(key),'{"photos":[{"name":"bad"}]}');
  writeAlbum('p',cleared);rememberTank(data);
  assert.equal(readAlbum('p').photos.length,0);
  assert.equal(readAlbum('p').automatic,false);
});

test('time album comparison, deletion and pause stay local. Full album preview cannot record or edit',async t=>{
  const {data,root,tank,window}=fixture(t);
  const writes=[];
  rememberTank(data,start);
  tank.selected.push('c1-whale');
  const view=async(localPreview,english=false)=>act(async()=>root.render(React.createElement(AquariumEditor,{
    data,collection:data.collection,preferences:data.preferences,profileId:'p',localPreview,english,
    onSave:async (...args)=>writes.push(args)
  })));
  const button=text=>[...document.querySelectorAll('button')].find(el=>el.textContent.trim()===text);
  const click=async text=>{assert.ok(button(text),text);await act(async()=>button(text).click());};
  await view(false);
  await click('时光相册');
  assert.ok(document.querySelector('.wt-tank-folio-water input[type=range]'));
  assert.equal(document.querySelector('.wt-aquarium-stage'),null);
  await click('留影此刻');await click('留影此刻');
  assert.equal(document.querySelectorAll('.wt-tank-folio-line button').length,2);
  await click('删除这张');await click('取消');
  assert.equal(document.querySelectorAll('.wt-tank-folio-line button').length,2);
  await click('删除这张');await click('确认删除');
  assert.equal(document.querySelectorAll('.wt-tank-folio-line button').length,1);
  await click('清空相册');await click('确认删除');
  assert.equal(document.querySelector('.wt-tank-folio input[type=checkbox]').checked,false);
  await view(true);assert.equal(document.querySelector('.wt-tank-folio'),null);
  await view(false,true);assert.ok(button('Save today'));
  assert.deepEqual(writes,[]);
  const keys=Object.keys(window.localStorage);
  assert.deepEqual(keys,['whale-trail.tank-album.v1.p']);
});

test('growth photos coalesce by day, survive reload and never store the evidence or a friendship name',async t=>{
  const {data,window}=fixture(t);
  const {initReef,setReefVisible}=await import('../src/client/reef-store.ts');
  data.profileId='growth';
  const album=()=>readAlbum(data.profileId);
  rememberTank(data,start); // Existing plate from 4.x
  const look={seed:435,flora:'bell',coral:2,fleet:0,whale:1,glow:0,garden:1,returning:0};
  data.reef={look,stats:{},timeline:[{date:'2001-01-02'}]};
  initReef(data);
  rememberTank(data,start+1);
  data.reef={...data.reef,look:{...look,fleet:1}};
  initReef(data);
  rememberTank(data,start+2);
  assert.deepEqual(album().photos.map(p=>p.tags),[['first'],['growth']]);
  assert.deepEqual(album().photos[1].reef,data.reef.look);
  assert.doesNotMatch(JSON.stringify(album()),/timeline|2001-01-02|nickname|stats|dialogues/);
  setReefVisible(data.profileId,false);
  rememberTank(data,start+3);
  setReefVisible(data.profileId,true);
  rememberTank(data,start+4);
  assert.equal(album().photos.length,2);
  const invalid=structuredClone(album());
  invalid.photos[1].reef.coral=6;
  window.localStorage.setItem('whale-trail.tank-album.v1.growth',JSON.stringify(invalid));
  assert.equal(album(),undefined);
});

test('journal only previews changes, hides during meetings, and honors profile and companion boundaries',async t=>{
  const {window,root,data}=fixture(t);
  const {getReef,initReef}=await import('../qa/ui-test.mjs');
  const {document,localStorage}=window;
  const profile=data.profileId='private-reef';
  const look={seed:777,flora:'bell',coral:1,fleet:0,whale:0,glow:0,garden:0,returning:0};
  data.reef={look,stats:{coral:{value:2}},timeline:[{date:'2026-03-01',changed:['coral'],look}]};
  data.collection.unlockedDecor=['c1-whale'];
  data.dialogueDays={'2020-01-01':2,'2020-01-02':1,'2020-01-03':1};
  localStorage.setItem('whale-trail.fish-friends.v1.'+profile,JSON.stringify([{id:'c1-whale',nickname:'Secret',since:'2020-01-01',baseline:1}]));
  initReef(data);
  let writes=0;
  await act(async()=>root.render(React.createElement(AquariumEditor,{initialPane:'reef',data,profileId:profile,
    preferences:data.preferences,collection:data.collection,onSave:async()=>{writes++;}})));
  assert.equal(getReef(profile).friends.get('c1-whale'),1);
  assert.equal(getReef('other').look,undefined);
  assert.equal(getReef(undefined).friends,undefined);
  assert.doesNotMatch(document.body.textContent,/Secret/);
  const click=async sel=>act(async()=>document.querySelector(sel).click());
  await click('.wt-reef-track button');
  assert.match(document.querySelector('.wt-reef-head').textContent,/初始海域/);
  assert.equal(getReef(profile).look.coral,1);
  await click('.wt-reef-head input');
  assert.equal(getReef(profile).look,undefined);
  assert.equal(getReef(profile).friends,undefined);
  assert.equal(getReef('other').visible,true);
  await click('.wt-reef-head input');
  localStorage.removeItem('whale-trail.fish-friends.v1.'+profile);
  await act(async()=>window.dispatchEvent(new window.Event('whale-trail:fish-friends')));
  assert.equal(getReef(profile).friends,undefined);
  localStorage.setItem('whale-trail.meeting.v1','on');
  await act(async()=>window.dispatchEvent(new window.Event('whale-trail:meeting')));
  assert.match(document.body.textContent,/会议模式/);
  assert.doesNotMatch(document.body.textContent,/2026-03-01/);
  assert.equal(writes,0);
});
