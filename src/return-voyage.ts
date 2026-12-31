import type {createReefHistory} from './reef-history.ts';

/** Portable stories are deterministic projections of the filtered ledger.
 * Session and tool names never leave the host, including in chart coordinates. */
export const crossings=['shell','trail','migration','harbour','fleet','welcome','fanfare','stars'] as const;
export type Crossing=typeof crossings[number];
export type Passage={id:Crossing;at:number;value:number;day?:string};
export interface ReturnVoyage {
 days:number;
 events:Passage[];
 // Days of the single most revisited session, measured from its first visit.
 chart:number[];
 sky?:number[];
}
interface Evidence {
 localDate:(at:number)=>string;
 dates:readonly string[];
 active?:ReadonlyMap<string,number>;
 sessions:ReadonlyMap<string,readonly {type:string;time:number;feature:{turn?:number;completed?:boolean}}[]>;
 rounds:readonly {time:number;session:string;tools?:readonly string[];inputs:readonly {time:number}[]}[];
 metas:ReadonlyMap<string,{origin?:string;parentSession?:string}>;
 earned:readonly {achievedAt?:number}[];
 now:number;
}
const dayNumber=(date:string)=>Date.parse(date+'T00:00:00Z')/86400000;

export function returnVoyage({localDate,dates,sessions,rounds,metas,earned,now,active}:Evidence,
  reef?:ReturnType<typeof createReefHistory>):ReturnVoyage{
 const proofs=new Map<Crossing,Passage>(),tools=new Set<string>();
 function note(id:Crossing,at:number,value:number){
   const old=proofs.get(id);
   if(!old||at<old.at)proofs.set(id,{id,at,value,day:localDate(at)});
   else if(value>old.value)old.value=value;
 }
 const childIntervals=new Map<string,{from:number;to:number;child:string}[]>();
 for(const [child,meta] of metas){
   const parent=meta.parentSession;
   if(!parent||meta.origin!=='subagent')continue;
   let start:{at:number;turn:number}|undefined;
   for(const e of sessions.get(child)??[]){
     if(e.type==='turn/start')start=e.feature.turn===undefined?undefined:{at:e.time,turn:e.feature.turn};
     if(e.type!=='turn/end')continue;
     if(start&&e.feature.turn===start.turn&&e.feature.completed===true&&e.time>=start.at&&e.time<=now){
       const list=childIntervals.get(parent)??[];
       list.push({from:start.at,to:e.time,child});childIntervals.set(parent,list);
     }
     start=undefined;
   }
 }
 for(const list of childIntervals.values())list.sort((a,b)=>a.to-b.to);
 const today=localDate(now),days=dates.filter(d=>d<=today);
 const arrivals=new Map<string,{at:number;gap:number}>();
 for(let i=1;i<days.length;i++){
   const gap=dayNumber(days[i]!)-dayNumber(days[i-1]!)-1;
   const at=active?.get(days[i]!);
   if(gap>=7&&at!==undefined&&at<=now)arrivals.set(days[i]!,{at,gap});
 }
 const offset=new Map<string,number>(),seen=new Map<string,Set<number>>();
 let longest=new Set<number>();
 for(const r of rounds){
   const meta=metas.get(r.session);
   if(meta?.origin==='subagent'||meta?.parentSession||!r.inputs.length||r.time>now)continue;
   const first=r.inputs[0]!.time;
   if(first>r.time)continue;
   const days=seen.get(r.session)??new Set<number>();
   // Match exploration.revisit for multi-input rounds that cross midnight.
   for(const input of r.inputs)if(input.time<=r.time)days.add(dayNumber(localDate(input.time)));
   seen.set(r.session,days);
   if(days.size>longest.size)longest=days;
   if(days.size>=3)note('trail',r.time,days.size);
   if(days.size>=30)note('migration',r.time,days.size);
   for(const tool of r.tools??[])if(tool&&!tools.has(tool)){
     tools.add(tool);note('shell',r.time,tools.size);
   }
   const duration=Math.floor((r.time-first)/60000);
   const complex=duration>=30&&!!r.tools?.length;
   if(complex)note('harbour',r.time,duration);
   let fleet=false;
   const list=childIntervals.get(r.session);
   if(list){
     // Two distinct child sessions must each finish a full turn within this same round.
     const crew=new Set<string>();
     let i=offset.get(r.session)??0;
     while(i<list.length&&list[i]!.to<=r.time){
       const e=list[i++]!;
       if(e.from>=first)crew.add(e.child);
     }
     offset.set(r.session,i);
     fleet=crew.size>=2;
     if(fleet)note('fleet',r.time,crew.size);
   }
   reef?.record(r,days.size,fleet,complex,arrivals);
 }
 for(const {at,gap} of arrivals.values())note('welcome',at,gap);
 const collected=earned.flatMap(b=>b.achievedAt&&b.achievedAt<=now?[b.achievedAt]:[]).sort((a,b)=>a-b);
 if(collected.length>=10)note('fanfare',collected[9]!,collected.length);
 const anniversary=active&&days.length>=365?days.map(d=>active.get(d)??Infinity).sort((a,b)=>a-b)[364]:undefined;
 if(anniversary!==undefined&&anniversary<=now)note('stars',anniversary,days.length);
 const points=[...longest].sort((a,b)=>a-b);
 const project=(values:number[])=>(values.length<=64?values:Array.from({length:64},(_,i)=>values[Math.round((values.length-1)*i/63)]!)).map(day=>day-values[0]!);
 const chart=project(points),sky=days.length>=365?project(days.map(dayNumber)):undefined;
 return {days:days.length,sky,events:[...proofs.values()].sort((a,b)=>b.at-a.at),chart};
}
