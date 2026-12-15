import {SYMBIOSIS} from '../symbiosis.ts';
import {festivals,skies} from './seasons.ts';
import type {BadgeView,LedgerView} from '../engine.ts';
import type {TimeOfDay} from '../collection.ts';

export type Observations = ReadonlyMap<string,number|null>;
type BiText = readonly [zh:string,en:string];
export interface Memory {
  id:string;
  title:BiText;
  note:BiText;
  light?:TimeOfDay;
  day?:string;
  available?:boolean;
}
export const wonders:Memory[]=[
  {id:'weather:rain',title:skies['rain'],note:['水面泛起细密的雨纹，礁石下挤满了躲雨的小鱼。','Ripples freckle the surface. Tiny fish shelter under the reef.'],light:'day'},
  {id:'weather:snow',title:skies['snow'],note:['天光凉下来，雪花在水面上方打着旋。','The light turns pale as snow swirls above the water.'],light:'dawn'},
  {id:'weather:aurora',title:skies['aurora'],note:['海面接住一缕青紫色的光，像一匹缓缓舒展的绸缎。','A ribbon of green and violet unfolds over the water.'],light:'night'},
  {id:'weather:meteor',title:skies['meteor'],note:['第一颗星划过后，远处又亮起了几道细细的光。','A first bright streak cuts across the dark, then a few more.'],light:'night'},
  {id:'weather:plankton',title:skies['plankton'],note:['鱼尾一摆，水里就亮起一串细碎的蓝光。','Little blue sparks follow each turn of a tail.'],light:'night'},
  {id:'weather:bloom',title:skies['bloom'],note:['微小的光点聚成一片，沿着洋流慢慢漂走。','A cloud of tiny lights drifts away with the current.'],light:'dusk'},
  {id:'weather:whales',title:skies['whales'],note:['遥远的蓝色剪影相继浮现，游过一片月光。','Distant blue silhouettes pass one by one through the moonlight.'],light:'night'}
];
export const dailyLife:Memory[]=[
  {id:'life:react',title:['隔窗招手','A little wave'],note:['点一下鲸鱼娘，看看她怎样向你打招呼。','Click the keeper to say hello.']},
  {id:'life:follow',title:['小步快跟','Tiny footsteps'],note:['点一下远处的水面，小猫会追着鲸鱼娘跑。','Tap the water across the tank and watch the kitten follow.']},
  {id:'life:play',title:['猫咪起跳','The pounce'],note:['留意脚边的小猫，看看它什么时候忽然跳起来。','Watch the kitten at her feet for a playful leap.']},
  {id:'life:held',title:['怀里的暖意','A quiet cuddle'],note:['停下来陪它们一会儿，等小猫跳回怀里。','Stay a little while and watch the kitten curl up in her arms.']}
];
const holidays:Record<string,Memory>={
  'winter-solstice':{id:'winter-solstice',title:festivals['winter-solstice'],note:['一盏暖灯、一只小猫，陪你度过漫长的冬夜。','A warm light and a kitten for the long winter night.'],light:'night'},
  christmas:{id:'christmas',title:festivals['christmas'],note:['海杉上挂满了星星，灯火映进海里。','Starlight fills the sea fir and spills into the water.'],light:'night'},
  countdown:{id:'countdown',title:festivals['countdown'],note:['烟花照亮了旧年的最后一段航程。','Fireworks light the last voyage of the year.'],light:'night'},
  'new-year':{id:'new-year',title:festivals['new-year'],note:['新年的第一束光照进了海湾。','The first light of the year reaches the bay.'],light:'dawn'},
  'new-year-eve':{id:'new-year-eve',title:festivals['new-year-eve'],note:['窗边亮起团圆的灯火，一起等候新春。','Lanterns glow by the glass as the new lunar year approaches.'],light:'night'},
  spring:{id:'spring',title:festivals['spring'],note:['一抹朱红穿过海面，给鱼群捎来新春的祝福。','A thread of red carries New Year wishes across the sea.'],light:'day'}
};
const known=new Set([...SYMBIOSIS,...wonders,...dailyLife].map(e=>e.id));
export function validObservation(id:string) {
  const festival=/^festival:([a-z-]+):\d{4}$/.exec(id);
  return known.has(id)||!!(festival && Object.hasOwn(holidays,festival[1]));
}

/** The old comma list had no first-seen time. Retain it as an undated sighting, even on a later replay. */
export function readJournal(legacy:string,log:string):Map<string,number|null> {
  const entries=new Map<string,number|null>();
  const legacyIds=new Set(legacy.split(','));
  for(const encounter of SYMBIOSIS)if(legacyIds.has(encounter.id))entries.set(encounter.id,null);
  try {
    const saved=JSON.parse(log||'{}');
    if(saved && typeof saved==='object' && !Array.isArray(saved)){
      for(const [id,time] of Object.entries(saved)){
        if(!entries.has(id)&&validObservation(id)&&typeof time==='number'&&Number.isSafeInteger(time)&&time>0&&time<=8640000000000000)entries.set(id,time);
      }
    }
  }catch{/* Leave undated sightings intact if this device's new log was damaged. */}
  return entries;
}

const clocks=new Map<string,Intl.DateTimeFormat>();
export function journalDay(at:number,zone:string):string {
  let clock=clocks.get(zone);
  if(!clock){
    clock=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
    clocks.set(zone,clock);
  }
  const parts=clock.formatToParts(at);
  return ['year','month','day'].map(unit=>parts.find(p=>p.type===unit)?.value).join('-');
}
export type FestivalGroup = 'today'|'upcoming'|'earned'|'missed'|'archive';
export function festivalGroup(b:BadgeView,day:string):FestivalGroup {
  if(b.achievedAt!==undefined)return 'earned';
  if(b.festivalDate===day)return 'today';
  if(b.festivalDate&&b.festivalDate>day)return 'upcoming';
  return b.threshold < Number(day.slice(0,4)) ? 'archive' : 'missed';
}

/** A local observation is not proof of eligibility. Use the ledger to unlock holiday replays. */
export function festivalMemories(data:Pick<LedgerView,'earned'|'unearned'|'activeDates'>|undefined,day:string):Memory[]{
  if(!data)return [];
  const entries:Memory[]=[];
  const years=new Set<number>();
  const earned=new Set(data.earned.map(b=>b.id));
  for(const b of [...data.earned,...data.unearned]){
    if(b.family!=='festival'||!b.festivalDate)continue;
    const kind=b.id.split('.')[1];
    if(!Object.hasOwn(holidays,kind)||kind==='countdown')continue;
    years.add(b.threshold);
    entries.push({...holidays[kind],id:'festival:'+kind+':'+b.threshold,day:b.festivalDate,available:earned.has(b.id)});
  }
  for(const date of data.activeDates)if(date.endsWith('-12-31'))years.add(Number(date.slice(0,4)));
  years.add(Number(day.slice(0,4)));
  for(const year of years) {
    const stamp=year+'-12-31';
    entries.push({...holidays.countdown,id:'festival:countdown:'+year,day:stamp,available:data.activeDates.includes(stamp)});
  }
  const priority=(m:Memory)=>m.available?0:m.day!>=day?1:2;
  return entries.sort((a,b)=>priority(a)-priority(b)||(priority(a)===1?1:-1)*a.day!.localeCompare(b.day!));
}
