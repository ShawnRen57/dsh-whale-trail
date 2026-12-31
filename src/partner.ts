import type {DailyOptions,Motion} from './daily.ts';
import type {PortSignal} from './port.ts';
import {partnerProduct,personaOutfits,isPersonaOutfit,type PersonaOutfit} from './partner-catalog.ts';
import type {FestivalKind} from './pixel/festivals.ts';

/** Both windows render the same wardrobe. The ledger is the only source of purchases. */
export const dailyOutfits=['auto','base','rain','researcher','captain','coffee','beach','polar','astro','spring','winter','star','surf','sakura','pearl','navigator'] as const;
export const outfits=[...dailyOutfits,...personaOutfits] as const;
export type Outfit=typeof outfits[number];
export type Accessory=Exclude<Outfit,'auto'|'base'>|FestivalKind|'snow';
export interface Progress { days:number; chapters:number; dates:readonly string[] }
export interface Closet extends Partial<Record<Exclude<Outfit,'auto'|'base'|'rain'|PersonaOutfit>,boolean>> {
 days?:number;owned?:readonly string[];
}
export function wardrobe(earned:readonly {id:string}[],owned:readonly string[]=[],progress?:Progress):Closet{
  const old={
    winter:owned.includes('c4-lighthouse')||earned.some(b=>b.id.startsWith('festival.winter-solstice.')),
    star:owned.includes('astrolabe')||earned.some(b=>b.id.startsWith('festival.new-year.')),
  };
  const has=(id:string)=>earned.some(b=>b.id===id);
  const active=(months:string[])=>progress?.dates.some(d=>months.includes(d.slice(5,7)))??false;
  return {...old,owned,days:progress?.days??0,
    researcher:(progress?.chapters??0)>=3,captain:has('dialogues.100'),pearl:(progress?.days??0)>=100,navigator:(progress?.days??0)>=270,
    beach:active(['06','07','08']),polar:active(['12','01','02']),
    spring:earned.some(b=>b.id.startsWith('festival.spring.')),
    coffee:owned.includes(partnerProduct('coffee')),surf:owned.includes(partnerProduct('surf')),sakura:owned.includes(partnerProduct('sakura')),
  };
}
export function canWear(style:Outfit,closet:Closet,rare=false){
  // A reveal permits one purchase, never a free outfit. Only a paid receipt unlocks wear.
  if(isPersonaOutfit(style))return !!closet.owned?.includes(partnerProduct(style));
  return style==='auto'||style==='base'||style==='rain'||(style==='astro'?rare:!!closet[style]);
}
export const isWonder=(id:string)=>['weather:aurora','weather:meteor','weather:plankton','weather:bloom','weather:whales'].includes(id);
export function accessory(style:Outfit,sky?:string,festival?:FestivalKind):Accessory|undefined {
  if(style==='base')return;
  if(style!=='auto')return style;
  if(festival==='countdown'||festival==='new-year')return 'star';
  if(festival==='winter-solstice')return 'winter';
  if(festival)return festival;
  if(sky==='rain'||sky==='snow')return sky;
}
export const partnerActions=['motion','status','prepare','take','invite','configure','back','water','hide','show','wave','cuddle','play','test','mute','unmute','snooze'] as const;
export type PartnerAction=typeof partnerActions[number];
export interface PartnerPreferences extends Omit<DailyOptions,'days'>{
  port:boolean;
  size:1|2|3;
  locked:boolean;
  passthrough:boolean;
  topmost:boolean;
  outfit:Outfit;
  offwork:boolean;
  agent:boolean;
  quiet:boolean;
  quietStart:string;
  quietEnd:string;
}
export const initialPartner:PartnerPreferences={coat:'ginger',collar:'none',toy:'none',port:false,size:2,locked:false,passthrough:false,topmost:true,outfit:'auto',
  offwork:false,agent:false,quiet:false,quietStart:'22:00',quietEnd:'08:00'};
export type PartnerOptions=PartnerPreferences & {
  rare?:boolean; motion?:Motion; english:boolean; reduced:boolean; offworkAt:number[]; sky:import('./pixel/weather.ts').WeatherMode; lighting:import('./collection.ts').TimeOfDay; seasonal:boolean;
};
export interface PartnerStatus{
  setup?:'ready'|'building'|'tools'|'package'|'build'|'integrity';
  work?:import('./work-log.ts').WorkSnapshot;
  port?:PortSignal;
  event?:{kind:'fish'|'badge';at:number};
  days?:number;
  profile:string;
  available:boolean;
  state:'home'|'starting'|'desktop'|'hidden'|'failed';
  reason?:'missing'|'platform'|'launch'|'disconnected'|'wardrobe';
  settings?:PartnerPreferences;
  focusAt?:number;
  mutedUntil?:number;
  /** Only four known journal IDs and their earliest local instants. */
  visits:Partial<Record<'react'|'held'|'play'|'follow',number>>;
  returned?:'water'|'back';
  sequence:number;
}
export type PartnerCall=(action:PartnerAction,profile:string,options?:PartnerOptions,focusMinutes?:number)=>Promise<PartnerStatus>;
export function preferencesOf(c:PartnerPreferences):PartnerPreferences{
  const {size,locked,passthrough,topmost,outfit,coat,collar,toy,port,offwork,agent,quiet,quietStart,quietEnd}=c;
  return {size,locked,passthrough,topmost,outfit,coat,collar,toy,port,offwork,agent,quiet,quietStart,quietEnd};
}
