import type {Snapshot} from './BadgeDialog.tsx';
import type {Checkpoint} from '../backup-store.ts';
import type {MergePreview} from '../engine.ts';
import type {Sightings} from '../observations.ts';
import type {Request} from '../remote.ts';
import {localJournal,mergeLocalJournal,onJournalChange} from './encounters.ts';

export interface BackupInfo {journal:Sightings;failed:boolean;incomplete?:boolean}
export interface BackupApi {
  backup():Promise<string>;
  inspect(text:string):Promise<MergePreview>;
  restore(text:string,stamp?:string):Promise<Snapshot>;
  listBackups?(profile:string):Promise<{entries:Checkpoint[];failed:boolean}>;
  inspectLocal?(profile:string,id:string):Promise<MergePreview>;
  restoreLocal?(profile:string,id:string,stamp:string):Promise<Snapshot>;
  disposeBackups?():void;
}

/** Only use the v3.4 endpoints after a snapshot advertises support. */
export function createBackupApi(
 send:(request:Request)=>Promise<unknown>,
 enqueue:<T>(operation:()=>Promise<T>)=>Promise<T>,
 view:(request:Request)=>Promise<Snapshot>
){
 let profile:string|undefined,mirrored:Sightings={},disposed=false;
 let remove:(()=>void)|undefined,queued=false;
 const flush=async()=>{
  const target=profile;
  if(disposed||!target)return;
  const observations=localJournal(target);
  if(Object.keys(observations).every(id=>mirrored[id]===observations[id]))return;
  const response=await send({type:'sync-journal',profile:target,observations}) as {journal:Sightings};
  if(!disposed&&profile===target){
   mirrored=response.journal;
   mergeLocalJournal(target,mirrored);
  }
 };
 // A transient disconnection leaves the browser copy intact. Explicit export retries synchronously.
 const schedule=()=>{
  if(disposed||queued)return;
  queued=true;
  void enqueue(async()=>{queued=false;await flush();}).catch(()=>{});
 };
 function syncObservations(data:Snapshot){
  if(disposed||typeof window==='undefined')return;
  profile=data.backupInfo?data.profileId:undefined;
  if(!profile||!data.backupInfo)return;
  mirrored=data.backupInfo.journal;
  const combined=mergeLocalJournal(profile,mirrored);
  remove??=onJournalChange(schedule);
  if(Object.keys(combined).some(id=>combined[id]!==mirrored[id]))schedule();
 }
 const api:BackupApi={
  disposeBackups(){disposed=true;remove?.();},
  backup:()=>enqueue(async()=>{
    await flush();
    return (await send({type:'backup'}) as {text:string}).text;
  }),
  inspect:text=>enqueue(async()=>{
    await flush();
    return (await send({type:'inspect',text}) as {preview:MergePreview}).preview;
  }),
  restore:(text,stamp)=>enqueue(async()=>{
    await flush();
    return view({type:'restore',text,...(stamp?{stamp}:{})});
  }),
  listBackups:async profile=>await send({type:'list-backups',profile}) as {entries:Checkpoint[];failed:boolean},
  inspectLocal:(profile,id)=>enqueue(async()=>{
    await flush();
    return (await send({type:'inspect-local',profile,id}) as {preview:MergePreview}).preview;
  }),
  restoreLocal:(profile,id,stamp)=>enqueue(async()=>{
    await flush();
    return view({type:'restore-local',profile,id,stamp});
  })
 };
 return {syncObservations,api};
}
