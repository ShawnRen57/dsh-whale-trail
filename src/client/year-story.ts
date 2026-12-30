import type {Snapshot} from './BadgeDialog.tsx';
import type {VoyageYear} from '../voyage-year.ts';
import {tideStory} from '../year-tide.ts';
import {makeInsight,dayLabel} from '../year-insights.ts';
import {SYMBIOSIS} from '../symbiosis.ts';
import {wonders,journalDay} from './journal.ts';
import {badgeName} from './badge-names.ts';
import {yearCollection} from './year-collection.ts';
import {readWatch} from './year-watch.ts';
import {fieldGuide} from './field-guide.ts';
import {DECOR} from '../aquarium.ts';
import {artUrl} from './art-url.ts';
import sky from './art/sky.webp';
import abyss from './art/abyss.webp';
import workshop from './art/workshop.webp';
import harbour from './art/harbour.webp';

// Decode each offline illustration on first display, never on Harness startup.
export const themes=[
 {get url(){return artUrl(sky);},name:['鲸跃霞湾','Sunset'],gold:'#ffda91',ink:'#0c193e',sea:'#387bba',aqua:'#85e2fa'},
 {get url(){return artUrl(harbour);},name:['极光灯塔','Aurora'],gold:'#ffdb9b',ink:'#051f32',sea:'#167c85',aqua:'#70f3c5'},
 {get url(){return artUrl(abyss);},name:['深海来信','Abyss'],gold:'#ffb8bc',ink:'#171739',sea:'#645cbb',aqua:'#c8c4ff'},
 {get url(){return artUrl(workshop);},name:['灯下工坊','Workshop'],gold:'#ffd495',ink:'#161932',sea:'#90555c',aqua:'#80e8ed'}
];
// Symbolic companions describe the passport only. No ownership implied.
const totems={
 '00':'clownfish',
 INTJ:'spermwhale',INTP:'nautilus',ENTJ:'orca',ENTP:'octopus',
 INFJ:'manta',INFP:'humpback',ENFJ:'dolphin',ENFP:'flyingfish',
 ISTJ:'turtle',ISFJ:'seahorse',ESTJ:'whaleshark',ESFJ:'beluga',
 ISTP:'hammerhead',ISFP:'mandarinfish',ESTP:'sawfish',ESFP:'lionfish'
} as const;
const top=(items:Record<string,number>)=>Object.entries(items).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0];
export function yearStory(data:Snapshot,y:VoyageYear,en:boolean){
 const t=(cn:string,us:string)=>en?us:cn;
 const titles=makeInsight(y,en);
 const emblem={kind:totems[titles.code]};
 const stamps=y.badgeIds.map(id=>data.earned.find(b=>b.id===id)).filter(b=>!!b?.achievedAt);
 const watch=readWatch(data.profileId??'personal',y.year);
 const viewing=top(watch.fish),best=top(watch.scenes),repeat=top(watch.replays);
 const fish=viewing&&DECOR.find(d=>d.id===viewing[0]);
 const together=repeat&&SYMBIOSIS.find(d=>d.id===repeat[0]);
 const scene=best&&data.preferences.aquarium.presets?.find(p=>p.id===best[0]);
 const weather=Object.entries(data.backupInfo?.journal??{}).flatMap(([id,at])=>{
  const w=wonders.find(a=>a.id===id);
  if(!w||!at)return [];
  const date=journalDay(at,data.timezone);
  return +date.slice(0,4)===y.year?[{date,title:w.title[+en],at}]:[];
 }).sort((a,b)=>a.at-b.at);
 const date=(at:number)=>journalDay(at,data.timezone);
 const milestones=[
  ...(y.firstDay?[{date:y.firstDay,text:t('这一年第一次出航','First active day')}]:[]),
  ...(stamps[0]?[{date:date(stamps[0].achievedAt!),text:t('首枚印章 · ','First stamp · ')+badgeName(stamps[0],en)}]:[]),
  ...(y.log?.topDate?[{date:y.log.topDate,text:t('一天聊了 '+y.log.topDayRounds+' 轮',y.log.topDayRounds+' rounds in one day')}]:[]),
  ...(weather[0]?[{date:weather[0].date,text:t('初见 · ','First sighting · ')+weather[0].title}]:[]),
  ...(stamps.length>1?[{date:date(stamps.at(-1)!.achievedAt!),text:t('最新印章 · ','Last stamp · ')+badgeName(stamps.at(-1)!,en)}]:[])
 ].sort((a,b)=>a.date.localeCompare(b.date));
 const span=(s:number)=>s<60?s+t(' 秒',' s'):s<3600?Math.floor(s/60)+t(' 分钟',' min'):(s/3600).toFixed(1)+t(' 小时',' h');
 return {y,en,t,emblem,tide:tideStory(y,en),collection:yearCollection(data,y.year),hasInventory:!!data.economy,watch,...titles,stamps,weather,milestones,
   fish:fish?.id,friend:fish&&viewing?(en?fieldGuide(fish.id)?.[0]:fish.name)+' · '+span(viewing[1]):undefined,
   repeated:together&&repeat?(en?together.enName:together.name)+' × '+repeat[1]:undefined,
   favourite:scene&&best?scene.name+' · '+span(best[1]):undefined,
   sighting:weather[0]?weather[0].title+' · '+dayLabel(weather[0].date):undefined,
   tie:!!viewing&&Object.values(watch.fish).filter(s=>s===viewing[1]).length>1,
   duration:span(watch.total)
 };
}
export type Story=ReturnType<typeof yearStory>;
