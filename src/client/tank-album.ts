import {getReef} from './reef-store.ts';
import {reefKinds,type ReefLook} from '../reef.ts';
import {z} from 'zod';
import {getEncounters,SYMBIOSIS} from '../symbiosis.ts';
import {rareTide,themeDay} from '../rare-tide.ts';
import {tankLight} from '../pixel/tides.ts';
import {resolveWeather} from '../pixel/weather.ts';
import {codeSchema,draftOf,sceneCode} from './scene-code.ts';
import {getAbyss,getRarities} from './voyage-store.ts';
import {getSea} from './sea-settings.ts';
import {festivalToday,festivals} from './seasons.ts';
import {localJournal} from './encounters.ts';
import {journalDay} from './journal.ts';
import {meetingActive} from './meeting.ts';
import type {Snapshot} from './BadgeDialog.tsx';
import type {Settings} from './habitat.ts';

// Each plate keeps a validated, water-only composition, not a screenshot or a copy
// of preferences. Titles, presets, balances, companion names and conversations never enter it.
export const albumLimit=36;
const change='whale-trail:tank-album';
const key=(profile:string)=>'whale-trail.tank-album.v1.'+encodeURIComponent(profile);
const date=z.string().regex(/^\d{4}-\d\d-\d\d$/);
const kinds=z.enum(['first','year','hundred','whale','encounter','fish','scene','manual','growth']);
const level=z.number().int().min(0).max(5);
const stages=z.strictObject({
  coral:level,fleet:level,whale:level,glow:level,garden:level,returning:level,
  seed:z.number().int().min(0).max(0xffffffff),flora:z.enum(['bell','ribbon','fan'])
});
const print=(look?:ReefLook)=>look&&reefKinds.map(k=>look[k]).join('');
const plate=z.strictObject({
  at:z.number().int().positive().max(8640000000000000),day:date, tags:z.array(kinds).min(1).max(6),
  reef:stages.optional(),scene:codeSchema, abyss:z.number().refine(n=>!n||themeDay(n)),
  forms:z.array(z.string().refine(v=>rareTide.some(r=>r[0].endsWith('-'+v)))).max(rareTide.length),
  festival:z.enum(Object.keys(festivals) as (keyof typeof festivals)[]).optional(),
  encounter:z.string().refine(id=>SYMBIOSIS.some(r=>r.id===id)).optional(),
});
export type TankPhoto=z.infer<typeof plate>;
export type PhotoKind=z.infer<typeof kinds>;
const shelf=z.strictObject({
  automatic:z.boolean(),
  // Retain enough information to avoid regenerating a photo immediately after deletion.
  last:z.strictObject({day:date,signature:z.string().max(14),whale:z.boolean(),hundred:z.boolean(),growth:z.string().regex(/^[0-5]{6}$/).optional()}).optional(),
  photos:z.array(plate).max(albumLimit),
});
export type Album=z.infer<typeof shelf>;
const bigWhales=new Set(['c5-humpback','c6-orca','c7-spermwhale','c8-bluewhale','c9-beluga']);
const daily=(p:TankPhoto)=>p.tags[0]==='fish'||p.tags[0]==='scene';
const empty:Album={automatic:true,photos:[]};
export const cleared:Album={automatic:false,photos:[]};
export function subscribeAlbum(onChange:()=>void){
  window.addEventListener(change,onChange);window.addEventListener('storage',onChange);
  return ()=>{window.removeEventListener(change,onChange);window.removeEventListener('storage',onChange);};
}
// Do not overwrite damaged storage. Only explicit reset may clear an unreadable history.
let cache:{raw:string;album:Album}|undefined;
export function readAlbum(profile:string):Album|undefined{
  try{
    const raw=window.localStorage.getItem(key(profile));
    if(raw===null)return empty;
    if(raw.length>512000)return;
    if(cache?.raw===raw)return cache.album;
    const album=shelf.parse(JSON.parse(raw));
    cache={raw,album};return album;
  }catch{return;}
}
export function writeAlbum(profile:string,album:Album):boolean{
  try{
    const raw=JSON.stringify(album);
    if(raw.length>512000)return false;
    window.localStorage.setItem(key(profile),raw);
    cache={raw,album};
    window.dispatchEvent(new window.Event(change));
    return true;
  }catch{return false;}
}
type Sample=Omit<TankPhoto,'tags'|'encounter'> & {signature:string};
export function tankSample(profile:string,zone:string,tank:Settings,items:readonly string[],at=Date.now()):Sample {
  const sea=getSea(profile),date=new Date(at);
  const plain={...draftOf(tank,items,sea.weather),speed:1};
  const forms=[...getRarities(profile)].filter(f=>plain.selected.some(id=>id.endsWith('-'+f))).sort();
  const abyss=getAbyss(profile);
  // Exclude clock-driven changes and settled-only fish from the composition fingerprint.
  const signature=sceneCode({...plain,selected:[...plain.selected].sort(),equipped:[...items].sort()}).split('.')[1];
  const light=tankLight(plain.timeOfDay,date).period;
  return {at,day:journalDay(at,zone),signature,abyss,forms,reef:getReef(profile).look,
    festival:sea.seasonal?festivalToday(zone,date):undefined,
    scene:{...plain,timeOfDay:light,weather:resolveWeather(sea.weather,date,light)}};
}

type View=Pick<TankPhoto,'scene'|'abyss'|'forms'|'festival'|'reef'>;
export function sameWater(a:View,b:View){
  return JSON.stringify(a.scene)===JSON.stringify(b.scene)&&a.abyss===b.abyss&&
    String(a.forms)===String(b.forms)&&a.festival===b.festival&&print(a.reef)===print(b.reef)&&
    a.reef?.flora===b.reef?.flora&&a.reef?.seed===b.reef?.seed;
}

export function addPhoto(album:Album,sample:Sample,kind:'auto'|'manual'|'encounter',atHundred=false,encounter?:string):Album{
  if(kind!=='manual'&&!album.automatic)return album;
  const {signature,...water}=sample;
  const {day,scene}=water;
  const prev=album.last,latest=album.photos.at(-1);
  const large=scene.selected.some(id=>bigWhales.has(id));
  const tags:PhotoKind[]=[];
  if(kind==='manual'){
    if(latest?.day===day&&sameWater(latest,water))return album;
    tags.push('manual');
  }else{
    if(kind==='encounter'){
      if(!encounter||album.photos.some(p=>p.encounter))return album;
      tags.push('encounter');
    }
    if(!prev)tags.push('first');
    else if(water.reef&&print(water.reef)!==prev.growth)tags.push('growth');
    if(prev&&day.slice(0,4)>prev.day.slice(0,4))tags.push('year');
    if(atHundred&&!prev?.hundred)tags.push('hundred');
    if(large&&!prev?.whale&&prev)tags.push('whale');
    if(!tags.length){
      if(prev?.signature===signature)return album;
      tags.push(scene.selected.some(id=>!latest?.scene.selected.includes(id))?'fish':'scene');
    }
  }
  const photo:TankPhoto={...water,tags,at:Math.max(water.at,(latest?.at??0)+1),encounter};
  // Coalesce routine edits on one calendar day. Keep milestones and user photos.
  const photos=album.photos.filter(p=>p.day!==day||!(
    (daily(p)&&daily(photo))||
    (p.tags.length===1&&p.tags[0]==='growth'&&photo.tags.includes('growth'))
  ));
  photos.push(photo);
  if(photos.length>albumLimit){
    const i=photos.findIndex((p,index)=>index<albumLimit&&daily(p));
    photos.splice(i>=0?i:(photos[0].tags.includes('first')?1:0),1);
  }
  const last=kind==='manual'?prev:{day,signature,growth:print(water.reef)??prev?.growth,whale:!!prev?.whale||large,hundred:!!prev?.hundred||atHundred};
  return {automatic:album.automatic,last,photos};
}

// Called only with host-confirmed preferences. Preview, studio drafts and replays never pass here.
export function rememberTank(data:Snapshot,at=Date.now()){
  const profile=data.profileId,tank=data.preferences?.aquarium;
  if(!profile||!tank?.enabled||!tank.selected.length||!data.economy||meetingActive())return;
  const album=readAlbum(profile);
  if(!album?.automatic)return;
  try{
    const water=tankSample(profile,data.timezone,tank,data.economy.equipped,at);
    const hundred=data.metrics.days===100&&data.activeDates.includes(water.day);
    const next=addPhoto(album,water,'auto',hundred);
    if(next!==album)writeAlbum(profile,next);
  }catch{/* Ignore an unrecognised composition during a host upgrade. */}
}

// Called before the first sighting enters the journal. Imported or replayed
// sightings must never be projected onto today's scene.
export function captureFirstEncounter(id:string,profile:string|undefined,zone:string|undefined,tank:Settings,items:readonly string[]=[]) {
  if(!profile||!tank.enabled||meetingActive()||!getEncounters(tank.selected,items,true).some(r=>r.id===id))return;
  const album=readAlbum(profile);
  if(!album?.automatic||album.photos.some(p=>p.encounter))return;
  const journal=localJournal(profile);
  if(SYMBIOSIS.some(rule=>Object.hasOwn(journal,rule.id)))return;
  try{
    const water=tankSample(profile,zone??'Asia/Shanghai',tank,items);
    const next=addPhoto(album,water,'encounter',false,id);
    if(next!==album)writeAlbum(profile,next);
  }catch{/* An album problem cannot prevent observing a real encounter. */}
}
