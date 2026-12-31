import {reefKinds,type ReefHistory,type ReefKind,type ReefLook} from './reef.ts';
import {groupTool} from './voyage-year.ts';

// All thresholds are counts of distinct local dates, never usage or spend.
const levels:Record<ReefKind,readonly number[]>={
  coral:[2,4,8,20,60],
  fleet:[1,3,7,15,30],
  whale:[1,3,7,15,30],
  glow:[3,6,12,24,48],
  garden:[2,5,12,30,90],
  returning:[1,2,4,8,16]
};
type Stat=ReefHistory['stats'][ReefKind];
type Visit={time:number;session:string;inputs:readonly {time:number}[];tools?:readonly string[]};
type Occurrence='fleet'|'whale'|'glow'|'returning';

function include(span:Stat,day:string){
  if(!span.first||day<span.first)span.first=day;
  if(!span.last||day>span.last)span.last=day;
}

/** Consume the same ordered, completed parent rounds as the voyage. This
 * projection is rebuilt on restore. No events or identifiers are persisted. */
export function createReefHistory(localDate:(at:number)=>string,zone:string){
  const hour=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',hourCycle:'h23'});
  const look:ReefLook={seed:0,flora:'bell',coral:0,fleet:0,whale:0,glow:0,garden:0,returning:0};
  const stats=Object.fromEntries(reefKinds.map(kind=>[kind,{value:0,next:levels[kind][0]}])) as ReefHistory['stats'];
  const spans=new Map<string,Stat>();
  const tools=new Map<string,Stat>();
  const seen:Record<Occurrence,Set<string>>={fleet:new Set(),whale:new Set(),glow:new Set(),returning:new Set()};
  const steps=new Map<string,Partial<Record<ReefKind,number>>>();
  let firstCompletion:string|undefined;

  function advance(kind:ReefKind,proof:string){
    const stat=stats[kind];
    if(stat.next===undefined||stat.value<stat.next)return;
    const stage=levels[kind].filter(n=>n<=stat.value).length;
    look[kind]=stage;
    const next=levels[kind][stage];
    if(next===undefined)delete stat.next;
    else stat.next=next;
    const changes=steps.get(proof)??{};
    changes[kind]=stage;
    steps.set(proof,changes);
  }
  function once(kind:Occurrence,day:string,proof:string){
    if(seen[kind].has(day))return;
    seen[kind].add(day);
    const stat=stats[kind];
    include(stat,day);
    stat.value++;
    advance(kind,proof);
  }
  // The dates must describe one actual record-holder, not the combined
  // activity of several unrelated sessions or tools.
  function best(kind:'coral'|'garden',span:Stat,proof:string){
    const stat=stats[kind];
    if(span.value<stat.value)return;
    if(span.value===stat.value&&span.last!<=stat.last!)return;
    Object.assign(stat,span);
    advance(kind,proof);
  }
  function record(r:Visit,sessionDays:number,crew:boolean,complex:boolean,arrivals:ReadonlyMap<string,unknown>){
    const proof=localDate(r.time);
    if(!firstCompletion){
      firstCompletion=proof;
      look.seed=Math.imul(Date.parse(proof+'T00:00:00Z')/86400000,0x9e3779b1)>>>0;
    }
    const span=spans.get(r.session)??{value:0};
    for(const input of r.inputs){
      if(input.time>r.time)continue;
      const day=localDate(input.time);
      // An unfinished turn can interrupt an absence, but cannot count as a return.
      if(firstCompletion<day&&arrivals.has(day))once('returning',day,proof);
      include(span,day);
      const h=Number(hour.format(input.time));
      if(h>=22||h<5)once('glow',day,proof);
    }
    span.value=sessionDays;
    spans.set(r.session,span);
    best('coral',span,proof);
    if(crew)once('fleet',proof,proof);
    if(complex)once('whale',proof,proof);
    for(const tool of r.tools??[]){
      if(!tool)continue;
      // Proofs arrive in chronological order, so only the last date is needed.
      const usage=tools.get(tool)??{value:0,first:proof};
      if(usage.last===proof)continue;
      usage.last=proof;
      usage.value++;
      tools.set(tool,usage);
      // The first tool to take root determines the plant's permanent shape.
      if(!look.garden&&usage.value===levels.garden[0]){
        const group=groupTool(tool);
        look.flora=group==='find'?'fan':group==='build'?'ribbon':'bell';
      }
      best('garden',usage,proof);
    }
  }
  function history():ReefHistory{
    const timeline:ReefHistory['timeline']=[];
    const then:ReefLook={seed:look.seed,flora:'bell',coral:0,fleet:0,whale:0,glow:0,garden:0,returning:0};
    // Record only visible changes, coalesced per proof day. At most 6 × 5
    // frames, even after years of use. Earlier frames contain no future traits.
    for(const date of [...steps.keys()].sort()){
      const step=steps.get(date)!;
      const changed=reefKinds.filter(k=>step[k]!==undefined);
      Object.assign(then,step);
      if(then.garden)then.flora=look.flora;
      timeline.push({date,look:{...then},changed});
    }
    return {look,stats,timeline};
  }
  return {record,history};
}
