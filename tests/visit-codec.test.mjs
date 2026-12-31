import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {allSpecies} from '../src/client/habitat.ts';
import {furnishings} from '../src/client/shop-rules.ts';
import {applyTemplate,codeSchema,decodeScene,sceneCode} from '../src/client/scene-code.ts';
import {outfits} from '../src/partner.ts';
import {coats,collars,toys} from '../src/daily.ts';
import {rareTide,themeDay} from '../src/rare-tide.ts';
import {skies,festivals} from '../src/client/seasons.ts';
import * as catalog from '../src/visit-catalog.ts';
import {guestCode,visitUrl,parseVisit,sceneChecksum} from '../src/visit.ts';

const scene={selected:['c1-whale','c4-jellyfish'],equipped:['c2-coral','frame-amber','water-ice'],
  layout:[{id:'c2-coral',x:.5,foot:.991,layer:'near',scale:1,flip:true}],
  timeOfDay:'day',weather:'rain',density:39,speed:Math.PI/2};
const visit={scene,forms:['whale','jellyfish'],look:{outfit:'mbti-intp',coat:'tabby',collar:'none',toy:'box'},
  abyss:240,festival:'new-year'};
const fixture='https://shawnren57.github.io/dsh-whale-trail/?lang=zh#sea=1.1i8x3sx.AgMn__8_-SH7VEQtGAIAUgMCRBMBAoIB9APfA-gPEQEAAgIABQID';

test('v1 dictionary indices remain fixed across collection, shop and wardrobe reorders',()=>{
  const original={
    coats:[5,'9e9xe6'],collars:[4,'1c2zmir'],depth:[3,'1acjasu'],festivals:[6,'83vvd0'],
    fish:[160,'8wtfd'],forms:[12,'1ull0im'],horizons:[7,'1jkucdi'],light:[5,'1k1ltw1'],
    outfits:[32,'1bb9hnf'],props:[71,'1pe535m'],sky:[11,'i9od0i'],toys:[5,'1p171t']
  };
  for(const [key,[n,digest]] of Object.entries(original)){
    const list=catalog[key];
    assert.ok(list.length<=255);
    assert.equal(sceneChecksum(JSON.stringify(list.slice(0,n))),digest,'Only append to '+key);
    const ids=key==='props'?list.map(([id])=>id):list;
    assert.equal(new Set(ids).size,ids.length);
  }
  const parity=(a,b)=>assert.deepEqual(new Set(a),new Set(b));
  parity(catalog.fish,allSpecies);
  assert.deepEqual(new Map(catalog.props),new Map(furnishings.map(item=>[item.id,item.slot])));
  parity(catalog.forms,rareTide.map(([id])=>id.split('-')[1]));
  parity(catalog.outfits,outfits);
  parity(catalog.toys,toys);
  parity(catalog.coats,coats);
  parity(catalog.collars,collars);
  parity(catalog.sky,Object.keys(skies));
  parity(catalog.festivals,Object.keys(festivals));
  assert.ok(catalog.horizons.every(n=>n===0||themeDay(n)));
});

test('the browser invitation codec has no runtime dependencies outside its public dictionaries',async()=>{
  const result=await build({entryPoints:['src/visit.ts'],write:false,bundle:true,platform:'browser',metafile:true});
  assert.deepEqual(Object.keys(result.metafile.inputs).sort(),['src/visit-catalog.ts','src/visit.ts']);
});

test('a v1 bookmark survives a language toggle, pasted fragment, and WT4 export; extra private fields never enter the URL',()=>{
  const privateFields={account:'private',companionName:'private',days:460,settled:['c9-tuna'],salary:456,secret:'private'};
  const unexpected={...privateFields,...visit,look:{...visit.look,...privateFields},scene:{...scene,...privateFields,
    layout:[{...scene.layout[0],...privateFields}]}};
  assert.equal(visitUrl(unexpected),fixture);
  assert.equal(visitUrl(visit,true),fixture.replace('lang=zh','lang=en'));
  for(const addr of [fixture,visitUrl(visit,true),new URL(fixture).hash,fixture.replace('?lang=zh','')])
    assert.deepEqual(parseVisit(addr),visit);
  assert.equal(guestCode(unexpected.scene),sceneCode(scene));
  assert.deepEqual(decodeScene(guestCode(parseVisit(fixture).scene)),scene);
  const old='WT4.1o46wj0.eyJzZWxlY3RlZCI6WyJjMS13aGFsZSJdLCJlcXVpcHBlZCI6W10sImxheW91dCI6W10sInRpbWVPZkRheSI6ImRheSIsIndlYXRoZXIiOiJvZmYiLCJkZW5zaXR5IjoxMiwic3BlZWQiOjF9';
  assert.equal(guestCode(decodeScene(old)),old);
  assert.deepEqual(parseVisit(visitUrl({scene})),{scene});
});

test('every decoration, weather, light, outfit and precision mode round trips; full editor remains QR-sized',()=>{
  const roundTrip=v=>{
    const url=visitUrl(v);
    assert.deepEqual(parseVisit(url),v);
    assert.ok(codeSchema.safeParse(v.scene).success);
    return url.length;
  };
  const equipped=[...new Map(furnishings.map(i=>[i.slot,i.id])).values()];
  const full=applyTemplate({...scene,equipped,selected:allSpecies,layout:[],speed:3,density:100},'polar');
  assert.ok(roundTrip({...visit,scene:full,forms:catalog.forms})<650);
  const fine={...full,speed:Math.E,layout:full.layout.map(p=>({...p,x:Math.PI/4,foot:Math.E/3,scale:Math.PI/3}))};
  assert.ok(roundTrip({...visit,scene:fine,forms:catalog.forms})<1500);
  for(const [i,{id}] of furnishings.entries()){
    roundTrip({scene:{...scene,selected:[],layout:[],equipped:[id],speed:.1,density:1,
      timeOfDay:catalog.light[i%catalog.light.length],weather:catalog.sky[i%catalog.sky.length]},
      look:{outfit:outfits[i%outfits.length],coat:coats[i%coats.length],collar:collars[i%collars.length],toy:toys[i%toys.length]},
      abyss:catalog.horizons[i%catalog.horizons.length],festival:catalog.festivals[i%catalog.festivals.length]});
  }
});

test('unrecognized origins, unsupported data and corrupt or noncanonical streams fail closed',()=>{
  for(const addr of [fixture+'-',fixture+'?test',fixture+'#',fixture.slice(0,-2),fixture.repeat(30),
    fixture.replace('https:','http:'),fixture.replace('github.io','github.io.example.org'),
    fixture.replace('shawnren57','impostor'),fixture.replace('?lang=zh','?lang=zh&u=private'),
    fixture.replace('sea=1.','sea=2.'),fixture.replace('1i8x3sx','invalid'),'',null,'#sea=1.0.A'])
    assert.throws(()=>parseVisit(addr));
  for(const changes of [{density:0},{density:3.5},{speed:NaN},{speed:.09},{weather:'storm'},{timeOfDay:'noon'},
    {selected:['unknown']},{selected:['c1-whale','c1-whale']},{equipped:[...scene.equipped,'frame-laurel']},
    {equipped:[...scene.equipped,'water-moon']},{equipped:[]},{layout:[...scene.layout,...scene.layout]}])
    assert.throws(()=>visitUrl({scene:{...scene,...changes}}));
  for(const changes of [{id:'frame-amber'},{id:'water-ice'},{scale:1.56},{flip:0},{layer:'sun'},{foot:.2},{x:Infinity}])
    assert.throws(()=>visitUrl({scene:{...scene,layout:[{...scene.layout[0],...changes}]}}));
  for(const changes of [{forms:['whale','whale']},{forms:['turtle']},{forms:['private']},{abyss:42},{festival:'private'},
    {look:{...visit.look,outfit:'secret'}},{look:{...visit.look,toy:'private'}}])
    assert.throws(()=>visitUrl({...visit,...changes}));
  // Even a valid copy checksum cannot authorize invalid indices, overlapping slots, or tail data.
  const pack=bytes=>{
    const data=Buffer.from(bytes).toString('base64url');
    return '#sea=1.'+sceneChecksum(data)+'.'+data;
  };
  const b=[...Buffer.from(visitUrl({scene:{...scene,speed:1}}).split('.').at(-1),'base64url')];
  for(const altered of [b.slice(0,-1),b.concat(0),b.with(0,9),b.with(2,0),b.with(5,255),b.with(6,255),
    b.with(7,b[6]),b.with(11,b[10]),b.with(13,b[10]),b.with(14,4),b.with(-1,128)])
    assert.throws(()=>parseVisit(pack(altered)));
});
