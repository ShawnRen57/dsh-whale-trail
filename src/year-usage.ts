import {setImmediate} from 'node:timers/promises';
import type {InputEvent} from './engine.ts';
import type {Persistence} from './history.ts';
import {tariff,equivalent,type Route,type UsageLine,type YearSpend} from './year-spend.ts';

type Obj=Record<string,unknown>;
const obj=(v:unknown):Obj=>v&&typeof v==='object'?v as Obj:{};
// Mirror the ledger's precedence: a direct settlement on the final message,
// otherwise the last complete usage chunk. A terminal empty chunk is not usage.
function settlement(raw:unknown){
 const u=obj(raw);
 const count=(value:unknown)=>Number.isSafeInteger(value)&&Number(value)>=0?Number(value):undefined;
 const input=count(u.inputTokens),output=count(u.outputTokens);
 const tokens=count(u.totalTokens)??(input!==undefined&&output!==undefined?
   input+output+(count(u.cacheReadTokens)??0)+(count(u.cacheWriteTokens)??0):undefined);
 return tokens===undefined?undefined:{usage:u,tokens};
}
function streamUsage(stream:unknown){
 if(Array.isArray(stream))for(let i=stream.length-1;i>=0;i--){
   const b=obj(stream[i]),u=obj(b.chunk).usage??b.usage??obj(b.data).usage;
   const row=settlement(u);if(row)return row;
 }
}
export function titleText(value:unknown){
 if(typeof value!=='string')return;
 const clean=value.replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim();
 if(!clean)return;
 // Restrict output to the title projection, never a prompt or tool argument.
 return Array.from(clean).slice(0,120).join('');
}
type Summary={units:number;assumedModel:number;assumedSplit:number;title?:string};
async function summarize(lines:UsageLine[],batches:AsyncIterable<readonly InputEvent[]>|[],inherited:number,needTitle:boolean){
 const charges=new Map(lines.map(line=>[line.seq,line]));
 let route:Route='unknown';
 const result:Summary={units:0,assumedModel:0,assumedSplit:0};
 const price=(line:UsageLine,model:Route,usage?:Obj)=>{
   const e=equivalent(line,model,usage);result.units+=e.units;
   result.assumedModel+=e.assumedModel;result.assumedSplit+=e.assumedSplit;
 };
 for await(const events of batches)for(const e of events){
   const d=obj(e.data);
   if(e.type==='request/context')route=tariff(d.model);
   if(e.type==='request/header'){
    const proposed=obj(obj(d.header).config).model;
    if(proposed)route=tariff(proposed);
   }
   if(e.seq<inherited)continue;
   if(needTitle&&e.type==='session/title')result.title=titleText(d.title);
   const line=charges.get(e.seq);
   if(!line||line.type!==e.type||line.time!==e.time)continue;
   const row=e.type==='assistant/attempt'?streamUsage(d.stream):
     settlement(d.usage)??(e.type==='assistant/message'?streamUsage(d.stream):undefined);
   if(!row||row.tokens!==line.tokens)continue;
   const direct=obj(obj(d.message).source).model??d.model;
   const model=direct?tariff(direct):route;
   price(line,model,row.usage);charges.delete(e.seq);
 }
 // Imported evidence can outlive a replaced history bearing the same session ID.
 // Keep the task anonymous if no local settlement agrees. A parent with usage only
 // in its subagents may still have a title and no settlements of its own.
 if(lines.length&&charges.size===lines.length)delete result.title;
 // Old ledgers and imported devices retain totals even when no source log exists.
 for(const line of charges.values())price(line,'unknown');
 return result;
}

// Read bounded chunks where the SDK supports a length argument. Older handles
// returning an entire suffix are complete after the first oversized batch.
async function* batches(handle:Awaited<ReturnType<Persistence['open']>>,stop:()=>boolean){
 const chunk=256;
 for(let offset=0;!stop();offset+=chunk){
   const {events}=await handle.read(offset,chunk);
   if(offset&&events.length&&events[0].seq<offset)break;
   yield events;
   if(events.length!==chunk)break;
   await setImmediate();
 }
}
/** Point-in-time lookup for the open annual review only. No new ledger fields,
 * no persistent cache and no titles in snapshot, automatic backups or logs. */
export class AnnualPricing {
 private readonly amounts=new Map<string,{key:string;summary:Summary}>();
 private readonly history?:Persistence;
 private readonly stopped:()=>boolean;
 constructor(history?:Persistence,stopped=()=>false){this.history=history;this.stopped=stopped;}
 async read(year:number,lines:UsageLine[]):Promise<YearSpend>{
   const tasks=new Map<string,number>(),sessions=new Map<string,UsageLine[]>();
   let tokens=0,assumedModel=0,assumedSplit=0,units=0;
   for(const line of lines){
     tokens+=line.tokens;tasks.set(line.root,(tasks.get(line.root)??0)+line.tokens);
     const list=sessions.get(line.session)??[];list.push(line);sessions.set(line.session,list);
   }
   const top=[...tasks].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,3);
   const titles=new Map<string,string>();
   for(const [id] of top)if(!sessions.has(id))sessions.set(id,[]);
   const rows=new Map<string,string>();
   if(this.history&&sessions.size){
    try{
     for(const row of await this.history.list()){
       if(row.formatStatus!=='migration-required')rows.set(row.header.id,row.revision??'');
     }
    }catch{/* A temporarily inaccessible log cannot erase recorded token totals. */}
   }
   let last=performance.now();
   for(const [id,group] of sessions){
    if(this.stopped())throw Error('Disposed');
    const needTitle=top.some(([root])=>id===root);
    const revision=rows.get(id);
    const key=revision?JSON.stringify([year,revision,group.length,group.at(-1)?.seq,group.reduce((a,x)=>a+x.tokens,0)]):'';
    const prior=this.amounts.get(id);
    let summary=!needTitle&&key&&prior?.key===key?prior.summary:undefined;
    if(!summary&&this.history&&revision!==undefined){
      try{
       const handle=await this.history.open(id,'read');
       try{
        if(handle.header.id===id){
         summary=await summarize(group,batches(handle,this.stopped),handle.inheritedEventCount??0,needTitle);
         if(key){
          if(this.amounts.size>=2048)this.amounts.delete(this.amounts.keys().next().value!);
          this.amounts.set(id,{key,summary:{...summary,title:undefined}});
         }
        }
       }finally{await handle.close();}
      }catch{/* Keep any verifiable figures. Never log title text or host errors. */}
    }
    summary??=await summarize(group,[],0,false);
    if(summary.title)titles.set(id,summary.title);
    assumedSplit+=summary.assumedSplit;assumedModel+=summary.assumedModel;units+=summary.units;
    if(performance.now()-last>12){await setImmediate();last=performance.now();}
   }
   return {year,tokens,yuan:units/1e8,assumedModel,assumedSplit,tasks:top.map(([id,tokens])=>({tokens,...(titles.has(id)?{title:titles.get(id)}:{})}))};
 }
}
