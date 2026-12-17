import type {InputEvent} from './engine.ts';
import {createHash} from 'node:crypto';
import {setImmediate} from 'node:timers/promises';
import type {DatabaseSync} from 'node:sqlite';

export interface HistoryHeader {id:string;origin?:string;parentSession?:string;createdAt?:number;}
export interface HistoryHandle {header:HistoryHeader;inheritedEventCount:number;read(offset?:number,length?:number):Promise<{events:readonly InputEvent[]}>;close():Promise<void>;}
interface HistoryRow {header:HistoryHeader;formatStatus?:string;revision?:string;eventCount?:number;}
export interface Persistence {list():Promise<readonly HistoryRow[]>;open(id:string,access:'read'):Promise<HistoryHandle>;}

// These pointers are local to one DSH database. Never export them or derive them from
// the fact ledger: live delivery and backups can both leave gaps in that ledger.
export class HistoryCursors {
 private readonly get;
 private readonly put;
 constructor(db:DatabaseSync){
  db.exec('CREATE TABLE IF NOT EXISTS history_cursor(session TEXT PRIMARY KEY, revision TEXT NOT NULL, nextSeq INTEGER NOT NULL)');
  this.get=db.prepare('SELECT revision,nextSeq FROM history_cursor WHERE session=?');
  this.put=db.prepare('INSERT OR REPLACE INTO history_cursor VALUES (?,?,?)');
 }
 plan(row:HistoryRow) {
  // A revision is opaque and may include local file identifiers. Keep a digest only.
  const revision=typeof row.revision==='string'&&row.revision?createHash('sha256').update(row.revision).digest('hex'):'';
  const prior=this.get.get(row.header.id);
  const next=Number(prior?.nextSeq??0);
  if(row.eventCount!==undefined&&row.eventCount<next)return {revision,offset:0,skip:false};
  return {revision,offset:next,skip:!!revision && prior?.revision===revision && (row.eventCount===undefined || row.eventCount===next)};
 }
 save(id:string,revision:string,next:number){this.put.run(id,revision,next);}
}

/** Only advance an append-only cursor after the ledger transaction and read handle both succeeded. */
export async function scanHistory(
 persistence:Persistence,
 ingest:(id:string,events:readonly InputEvent[],meta:HistoryHeader&{inheritedEventCount:number})=>void,
 stopped:()=>boolean,cursors?:HistoryCursors,
):Promise<{failures:number}>{
 let failures=0;let rows:Awaited<ReturnType<Persistence['list']>>;
 try{rows=await persistence.list();}catch{return {failures:1};}
 let yieldedAt=performance.now();
 for(const row of rows){
  if(performance.now()-yieldedAt>12){await setImmediate();yieldedAt=performance.now();}
  if(stopped())break;
  if(row.formatStatus==='migration-required'){failures++;continue;}
  let handle:HistoryHandle|undefined;
  try{
   const plan=cursors?.plan(row);
   if(plan?.skip)continue;
   handle=await persistence.open(row.header.id,'read');
   const offset=Math.max(plan?.offset??0,handle.inheritedEventCount??0);
   const {events}=await handle.read(offset);
   if(stopped())break;
   ingest(row.header.id,events,{...handle.header,inheritedEventCount:handle.inheritedEventCount});
   const reader=handle;handle=undefined;await reader.close();
   if(!stopped()&&cursors&&plan){
    // The DSH seam guarantees logical, contiguous seq offsets. No unproven jumps for other backends.
    const contiguous=events.every((event,index)=>event.seq===offset+index);
    if(contiguous)cursors.save(row.header.id,plan.revision,offset+events.length);
   }
  }catch{failures++;}
  finally{if(handle)try{await handle.close();}catch{failures++;}}
 }return {failures};
}
