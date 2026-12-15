import calendar26 from '../../assets/calendar-2026.json' with { type:'json' };
import calendar27 from '../../assets/calendar-2027.json' with { type:'json' };
import type {FestivalKind} from '../pixel/festivals.ts';
import type {WeatherMode} from '../pixel/weather.ts';

export const skies:Record<WeatherMode,[string,string]>={
  auto:['自动天气','Automatic'],clear:['晴朗','Sunlight'],overcast:['阴天','Overcast'],
  rain:['海面降雨','Rain'],snow:['海上落雪','Snow'],aurora:['紫色极光','Aurora'],
  meteor:['流星雨','Meteor shower'],plankton:['蓝眼泪','Blue tears'],bloom:['浮游生物潮','Plankton bloom'],
  whales:['月光鲸群','Moonlit whales'],off:['关闭天气','Off']
};
export const festivals:Record<FestivalKind,[string,string]>={
  'winter-solstice':['冬至暖航','Winter solstice'],christmas:['鲸铃叮当','Christmas'],
  countdown:['跨年夜','Midnight crossing'],'new-year':['初灯照海','New year'],
  'new-year-eve':['除夕灯火','Lunar New Year’s Eve'],spring:['醒狮踏浪','Spring Festival']
};
const dates = new Map<string,FestivalKind>();
for(const calendar of [calendar26,calendar27]){
  for(const key of Object.keys(festivals) as FestivalKind[]){
    const date=key==='countdown'?calendar.dates['new-year'].slice(0,4)+'-12-31':calendar.dates[key];
    dates.set(date,key);
  }
}
const clocks=new Map<string,Intl.DateTimeFormat>();
/** The seasonal calendar follows the badge profile; daylight follows the computer. */
export function wallClock(timezone='Asia/Shanghai',now=new Date()){
  let clock=clocks.get(timezone);
  if(!clock){
    try {clock=new Intl.DateTimeFormat('sv-SE',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});}
    catch {return new Date(now);}
    clocks.set(timezone,clock);
  }
  const p=Object.fromEntries(clock.formatToParts(now).map(v=>[v.type,Number(v.value)]));
  return new Date(p.year,p.month-1,p.day,p.hour,p.minute,p.second,now.getMilliseconds());
}
export function festivalToday(timezone?:string,now=new Date()){
  const d=wallClock(timezone,now);
  const key=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  return dates.get(key);
}
export function festivalClock(kind:FestivalKind,seconds:number,zone?:string,preview=false){
  if(!preview)return wallClock(zone);
  // A replay should show the midnight sequence without waiting for the actual date.
  return kind==='countdown'?new Date(2026,11,31,23,59,50+Math.floor(seconds%26)):new Date(2027,0,1,7);
}
export interface SeaSettings {weather:WeatherMode;pure:boolean;seasonal:boolean}
export function readSea(raw:string):SeaSettings {
  const [weather,pure,festivals]=raw.split('|');
  return {weather:Object.hasOwn(skies,weather)?weather as WeatherMode:'auto',pure:pure==='1',seasonal:festivals!=='0'};
}
export function encodeSea({weather,pure,seasonal}:SeaSettings){
  return [weather,Number(pure),Number(seasonal)].join('|');
}
