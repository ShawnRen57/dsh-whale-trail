/** Observation IDs and first-seen instants only. Nothing here counts towards coins or badges. */
import {validObservation} from './client/journal.ts';
import {SYMBIOSIS} from './symbiosis.ts';

export type Sightings=Record<string,number|null>;
export const sightingLimit=128;
const undatedIds=new Set(SYMBIOSIS.map(e=>e.id));
export function isSighting(id:string,at:unknown,now:number){
  if(!validObservation(id))return false;
  if(id.startsWith('festival:')){
    const year=Number(id.slice(-4));
    if(year<2026||year>new Date(now).getUTCFullYear()+1)return false;
  }
  return at===null?undatedIds.has(id):typeof at==='number'&&Number.isSafeInteger(at)&&at>0&&at<=now+60000;
}
export function verifiedSightings(input:unknown,now:number):Sightings {
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error('invalid journal');
  const entries=Object.entries(input);
  if(entries.length>sightingLimit||entries.some(([id,at])=>!isSighting(id,at,now)))throw Error('invalid journal');
  return Object.fromEntries(entries);
}
export function joinSightings(a:Sightings,b:Sightings):Sightings{
  const out={...a};
  for(const [id,at] of Object.entries(b)){
    const prior=out[id];
    // An undated pre-v3.2 sighting cannot be assigned the later date of a replay.
    out[id]=prior===null||at===null?null:prior===undefined?at:Math.min(prior,at);
  }
  if(Object.keys(out).length>sightingLimit)throw Error('journal over limit');
  return out;
}
export function sightingCounts(log:Sightings){
  const ids=Object.keys(log);
  return {total:ids.length,symbiosis:ids.filter(id=>undatedIds.has(id)).length,
    wonders:ids.filter(id=>id.startsWith('weather:')).length};
}
