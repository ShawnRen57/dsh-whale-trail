import type {WorkSnapshot} from '../work-log.ts';
import type {readPort} from '../port.ts';

type Live=ReturnType<typeof readPort>;
export type Target={id:string;state:'approval'|'working'|'result';approval?:string};
export interface Departure {at:number;epoch?:string;sequence:number}
export function departure(work?:WorkSnapshot,at=Date.now()):Departure{
  return {at,epoch:work?.epoch,sequence:work?work.done+work.failed:0};
}

// The last poll may predate departure. Neither an unread marker nor a missing
// active row proves that a turn completed. Use the actual timestamps as well.
export function sinceDeparture(left:Departure,work:WorkSnapshot|undefined,now=Date.now()){
  if(!work||left.epoch!==work.epoch||left.at>now)return [];
  return work.results.filter(r=>r.seq>left.sequence&&r.at>=left.at&&r.at<=now);
}
export async function workKey(epoch:string,id:string){
  const bytes=new TextEncoder().encode(epoch+'\n'+id);
  const hash=await globalThis.crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
}

// Only resolve identities when a person actually opens the sheet. Bound work
// even for large archives and stop as soon as all available matches are found.
export async function resolveTasks(work:WorkSnapshot,eligible:Iterable<string>,cancelled:()=>boolean){
  const found=new Map<string,string>();
  const wanted=new Set(work.results.map(r=>r.key));
  if(!wanted.size||!globalThis.crypto?.subtle)return found;
  const ids=Array.from(eligible);
  for(let i=0;i<ids.length&&wanted.size&&!cancelled();i+=32){
    await Promise.all(ids.slice(i,i+32).map(async id=>{
      const key=await workKey(work.epoch,id);
      if(wanted.delete(key))found.set(key,id);
    }));
  }
  return found;
}
export function singleTarget(live:Live,signal:{state:string;count:number}):Target|undefined{
  if(!live||signal.count!==live.active.length)return;
  if(signal.state==='approval'&&live.waiting.length===1){
    const id=live.waiting[0];
    return {id,state:'approval',approval:live.approval(id)};
  }
  if(signal.state==='working'&&!live.waiting.length&&live.active.length===1)return {id:live.active[0],state:'working'};
}
export async function navigate(live:Live,{id,state,approval}:Target){
  try{
    if(!live?.eligible.has(id))return false;
    if(state==='approval'&&(!live.waiting.includes(id)||live.approval(id)!==approval))return false;
    if(state==='working'&&(!live.active.includes(id)||live.waiting.includes(id)))return false;
    const host=live.workspace();
    if(typeof host?.openSession!=='function')return false;
    return await host.openSession(id)!==false;
  }catch{return false;}
}
