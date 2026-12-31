/** Public, offline-decodable snapshots. The only runtime dependency is the fixed wire catalog. */
import type {SceneDraft} from './client/scene-code.ts';
import type {DailyOptions} from './daily.ts';
import type {Outfit} from './partner.ts';
import type {FestivalKind} from './pixel/festivals.ts';
import * as catalog from './visit-catalog.ts';

export interface Visit {
  scene:SceneDraft;
  look?:Pick<DailyOptions,'coat'|'collar'|'toy'> & {outfit:Outfit};
  forms?:string[];
  abyss?:number;
  festival?:FestivalKind;
}

const decor=catalog.props.map(([id])=>id);
const slot=new Map<string,string>(catalog.props);
const home='https://shawnren57.github.io/dsh-whale-trail/';
const allowedHosts=[home,home+'?lang=zh',home+'?lang=en'];
function check(ok:unknown):asserts ok {if(!ok)throw Error('Invalid aquarium link');}

// Only detects copy errors. Ownership and permissions are checked separately on import.
export function sceneChecksum(body:string){
  let hash=0x811c9dc5;
  for(let i=0;i<body.length;i++)hash=Math.imul(hash^body.charCodeAt(i),0x01000193);
  return (hash>>>0).toString(36);
}
const base64url=(s:string)=>btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
function distinct<T>(values:T[],max:number){
  check(Array.isArray(values)&&values.length<=max&&values.length<=255);
  check(new Set(values).size===values.length);
}

// v1 is a stream of byte-sized catalog indices and length-prefixed lists. Keep
// the exact order of residents: it also determines schooling in the renderer.
function encode({scene,look,forms,abyss,festival}:Visit){
  const bytes:number[]=[];
  function id(keys:readonly (string|number)[],key:string|number){
    const n=keys.indexOf(key);
    check(n>=0&&n<=255);
    bytes.push(n);
  }
  function list(ids:string[],keys:readonly string[]){
    distinct(ids,keys.length);
    bytes.push(ids.length);
    for(const key of ids)id(keys,key);
  }
  // The editor works in thousandths. Reserve ffff for full precision from
  // earlier imports instead of quantizing a valid placement or swim speed.
  function number(n:number,min:number,max:number){
    check(typeof n==='number'&&n>=min&&n<=max);
    const scaled=Math.round(n*1000);
    if(scaled/1000===n){bytes.push(scaled>>8,scaled&255);return;}
    const raw=new DataView(new ArrayBuffer(8));
    raw.setFloat64(0,n);
    bytes.push(255,255,...new Uint8Array(raw.buffer));
  }
  const {selected,equipped,layout,timeOfDay,weather,density,speed}=scene;
  id(catalog.light,timeOfDay);id(catalog.sky,weather);
  check(Number.isInteger(density)&&density>=1&&density<=100);
  bytes.push(density);
  number(speed,.1,3);
  list(selected,catalog.fish);list(equipped,decor);
  distinct(equipped.map(key=>slot.get(key)),decor.length);
  check(Array.isArray(layout)&&layout.length<=equipped.length);
  distinct(layout.map(p=>p.id),equipped.length);
  bytes.push(layout.length);
  for(const p of layout){
    const kind=slot.get(p.id);
    check(kind!=='waters'&&kind!=='frame'&&equipped.includes(p.id)&&typeof p.flip==='boolean');
    id(decor,p.id);
    id(catalog.depth,p.layer);
    if(p.flip)bytes[bytes.length-1]|=128;
    number(p.x,0,1);number(p.foot,.25,1);number(p.scale,.65,1.55);
  }
  bytes.push((look?1:0)|(forms?2:0)|(abyss!==undefined?4:0)|(festival!==undefined?8:0));
  if(look){
    id(catalog.outfits,look.outfit);id(catalog.coats,look.coat);
    id(catalog.collars,look.collar);id(catalog.toys,look.toy);
  }
  if(forms){
    list(forms,catalog.forms);
    check(forms.every(kind=>selected.some(fish=>fish.endsWith('-'+kind))));
  }
  if(abyss!==undefined)id(catalog.horizons,abyss);
  if(festival!==undefined)id(catalog.festivals,festival);
  return base64url(String.fromCharCode(...bytes));
}

export function visitUrl(visit:Visit,english=false):string {
  const body=encode(visit);
  return home+'?lang='+(english?'en':'zh')+'#sea=1.'+sceneChecksum(body)+'.'+body;
}

export function parseVisit(raw:string):Visit {
  check(typeof raw==='string'&&raw.length<=2048);
  const index=raw.indexOf('#');
  check(index===0||index>0&&allowedHosts.includes(raw.slice(0,index)));
  const match=/^#sea=1\.([0-9a-z]{1,7})\.([-_a-zA-Z0-9]+)$/.exec(raw.slice(index));
  check(match&&sceneChecksum(match[2])===match[1]);
  const binary=atob(match[2].replaceAll('-','+').replaceAll('_','/'));
  let i=0;
  function byte(){check(i<binary.length);return binary.charCodeAt(i++);}
  function id<T>(keys:readonly T[],n=byte()){check(n<keys.length);return keys[n];}
  function list(keys:readonly string[]){return Array.from({length:byte()},()=>id(keys));}
  function number(){
    const n=(byte()<<8)|byte();
    if(n!==65535)return n/1000;
    return new DataView(Uint8Array.from({length:8},byte).buffer).getFloat64(0);
  }
  const timeOfDay=id(catalog.light),weather=id(catalog.sky),density=byte(),speed=number();
  const selected=list(catalog.fish),equipped=list(decor);
  const layout=Array.from({length:byte()},()=>{
    const key=id(decor),flags=byte();
    return {id:key,layer:id(catalog.depth,flags&127),flip:!!(flags&128),x:number(),foot:number(),scale:number()};
  });
  const result:Visit={scene:{selected,equipped,layout,timeOfDay,weather,density,speed}};
  const flags=byte();
  if(flags&1)result.look={outfit:id(catalog.outfits),coat:id(catalog.coats),collar:id(catalog.collars),toy:id(catalog.toys)};
  if(flags&2)result.forms=list(catalog.forms);
  if(flags&4)result.abyss=id(catalog.horizons);
  if(flags&8)result.festival=id(catalog.festivals);
  // Reuse the encoder's range, uniqueness and slot checks. Reject reserved bits,
  // trailing bytes, and non-canonical forms even when the checksum matches.
  check(i===binary.length&&encode(result)===match[2]);
  return result;
}

/** Old clients can import the scene with their existing WT4 preview. Deliberately
 * omit the guest's companion, rare forms and ambient themes from this format. */
export function guestCode(scene:SceneDraft):string {
  const {selected,equipped,layout,timeOfDay,weather,density,speed}=scene;
  const data={selected:[...selected],equipped:[...equipped],layout:layout
    .map(({id,x,foot,layer,scale,flip})=>({id,x,foot,layer,scale,flip}))
    .sort((a,b)=>a.id.localeCompare(b.id)),timeOfDay,weather,density,speed};
  encode({scene:data});
  const body=base64url(JSON.stringify(data));
  return 'WT4.'+sceneChecksum(body)+'.'+body;
}
