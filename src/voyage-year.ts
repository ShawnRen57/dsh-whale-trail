import type {BadgeView} from './engine.ts';
import type {CollectionView} from './collection.ts';

export interface VoyageYear {
 year:number;
 days:number;
 dialogues:number;
 tokens:number;
 bestStreak:number;
 badges:number;
 badgeIds:string[];
 chapters:number;
 fish:number;
 firstDay?:string;
 lastDay?:string;
 monthly:number[];
 log?:YearLog;
}
// Only public categories, counts and dates are handed to the client. Never expose
// a tool / MCP server name, raw event time, session key or an input in a recap.
export type ToolGroup='find'|'build'|'run'|'team'|'other';
export interface YearLog {
 sessions:number; repeated:number; crossDays:number; maxRounds:number;
 tools:number; toolKinds:number; toolRounds:number; longestChain:number;
 groups: Record<ToolGroup,number>; hours:number[]; weekdays:number[];
 missingUsage:number; monthlyRounds:number[]; monthTools:number[];
 topDate?:string; topDayRounds:number; firstRound?:string; busiestMonth:number;
}
function emptyLog():YearLog {
 return {sessions:0,repeated:0,crossDays:0,maxRounds:0,tools:0,toolKinds:0,toolRounds:0,longestChain:0,
  groups:{find:0,build:0,run:0,team:0,other:0},hours:Array(24).fill(0),weekdays:Array(7).fill(0),
  missingUsage:0,monthlyRounds:Array(12).fill(0),monthTools:Array(12).fill(0),topDayRounds:0,busiestMonth:0};
}
export function groupTool(raw:string):ToolGroup{
 const s=raw.toLowerCase().replace(/[^a-z0-9]+/g,' ');
 if(/\b(agent|agents|spawn|delegate|subagent|dispatch|handoff|teammate)\b/.test(s))return 'team';
 if(/\b(edit|apply|write|patch|create|update|replace|multiupdate|multiedit|save|insert|notebookedit)\b/.test(s))return 'build';
 if(/\b(shell|execute|run|exec|test|bash|powershell|terminal|command|python|compile|build)\b/.test(s))return 'run';
 if(/\b(grep|glob|lookup|read|find|list|web|search|fetch|websearch|webfetch|ls|view|open|cat|browse|get|inspect)\b/.test(s))return 'find';
 return 'other';
}
type Round={time:number;session?:string;inputs?:readonly {time:number}[];tools?:string[]};
export function voyageYears(
 today:string, date:(t:number)=>string,days:readonly string[],
 facts:readonly {time:number;feature:{usage?:number;missing?:boolean}}[],
 rounds:readonly Round[],earned:readonly BadgeView[],collection:CollectionView,
 zone='Asia/Shanghai',now=Date.now()
):VoyageYear[] {
 const years=new Map<number,VoyageYear>();
 function of(day:string):VoyageYear {
  const year=Number(day.slice(0,4));
  let data=years.get(year);
  if(!data){
   data={year,days:0,dialogues:0,tokens:0,bestStreak:0,badges:0,badgeIds:[],chapters:0,fish:0,monthly:Array(12).fill(0),log:emptyLog()};
   years.set(year,data);
  }
  return data;
 }
 of(today);
 let last=-Infinity,streak=0;
 for(const day of days){
  const item=of(day);
  const index=Date.parse(day+'T00:00:00Z')/86400000;
  streak=item.days && index===last+1 ? streak+1 : 1;
  item.bestStreak=Math.max(streak,item.bestStreak);
  last=index;
  item.days++;
  item.monthly[Number(day.slice(5,7))-1]++;
  item.firstDay??=day;
  item.lastDay=day;
 }
 const yearSessions=new Map<number,Map<string,Set<string>>>(),tools=new Map<number,Set<string>>();
 const perThread=new Map<number,Map<string,number>>(),daily=new Map<string,number>();
 const clock=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:zone});
 // Active dates follow user inputs. Assign each dialogue to exactly one completion date.
 for(const r of rounds){
   if(r.time>now+300000)continue;
   const d=date(r.time),y=of(d),m=Number(d.slice(5,7))-1,l=y.log!;
   y.dialogues++;l.monthlyRounds[m]++;if(!l.firstRound||d<l.firstRound)l.firstRound=d;
   l.hours[Number(clock.format(r.time))]++;l.weekdays[new Date(d+'T00:00:00Z').getUTCDay()]++;
   const perDay=(daily.get(d)??0)+1;daily.set(d,perDay);
   if(perDay>l.topDayRounds||perDay===l.topDayRounds&&d<l.topDate!){l.topDayRounds=perDay;l.topDate=d;}
   if(r.session){
    const sessions=yearSessions.get(y.year)??new Map<string,Set<string>>();yearSessions.set(y.year,sessions);
    const dates=sessions.get(r.session)??new Set<string>();dates.add(d);sessions.set(r.session,dates);
    l.sessions=sessions.size;l.crossDays=Math.max(l.crossDays,dates.size);
    const counts=perThread.get(y.year)??new Map<string,number>();perThread.set(y.year,counts);
    const n=(counts.get(r.session)??0)+1;counts.set(r.session,n);if(n===2)l.repeated++;
    l.maxRounds=Math.max(l.maxRounds,n);
   }
   if(r.tools?.length){
    const names=tools.get(y.year)??new Set<string>();tools.set(y.year,names);
    l.toolRounds++;l.tools+=r.tools.length;l.monthTools[m]+=r.tools.length;
    l.longestChain=Math.max(l.longestChain,r.tools.length);
    for(const name of r.tools){names.add(name);l.groups[groupTool(name)]++;}
    l.toolKinds=names.size;
   }
 }
 for(const fact of facts){
   if(fact.time>now+300000)continue;
   if(fact.feature.usage)of(date(fact.time)).tokens+=fact.feature.usage;
   if(fact.feature.missing)of(date(fact.time)).log!.missingUsage++;
 }
 for(const badge of [...earned].reverse()){
  const item=of(date(badge.achievedAt!));
  item.badges++;
  item.badgeIds.push(badge.id);
 }
 for(const chapter of collection.chapters)if(chapter.unlocked && chapter.completedAt!==undefined){
  const item=of(date(chapter.completedAt));
  item.chapters++;
  item.fish+=chapter.rewards.length;
 }
 for(const y of years.values()){
  const l=y.log!,weights=y.dialogues?l.monthlyRounds:y.monthly;
  l.busiestMonth=weights.indexOf(Math.max(...weights));
 }
 return [...years.values()].sort((a,b)=>b.year-a.year);
}
