/** Local event-derived badge ledger. Raw prompts and tool output are never stored. */
import { DatabaseSync } from 'node:sqlite';
import { createHash, randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, chmodSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import {tmpdir} from 'node:os';
import {isDeepStrictEqual} from 'node:util';
import { dirname, join } from 'node:path';
import {z} from 'zod';
import {joinSightings,sightingCounts,verifiedSightings,type Sightings} from './observations.ts';
import {OceanLedger, oceanBackupSchema} from './ocean-ledger.ts';
import {createReefHistory} from './reef-history.ts';
import {reefStamp,type ReefHistory} from './reef.ts';
import {returnVoyage,type ReturnVoyage} from './return-voyage.ts';
import {voyageYears,type VoyageYear} from './voyage-year.ts';
import {makeInsight} from './year-insights.ts';
import {collectionView,settledFish,defaultPreferences,preferencesSchema,storedPreferencesSchema,validatePreferences} from './collection.ts';
import type {CollectionView,Preferences} from './collection.ts';
const catalog = JSON.parse(readFileSync(new URL('../assets/catalog.json', import.meta.url),'utf8')) as Badge[];
export interface Badge { id:string; name:string; family:string; threshold:number; value:string; label:string; asset:string; }
export interface BadgeView extends Badge { achievedAt?:number; how?:string; festivalDate?:string; }
export interface MergePreview {balanceBefore:number;balanceAfter:number;ownedBefore:number;ownedAfter:number;settledBefore:number;settledAfter:number;newFacts:number;duplicateFacts:number;enrichedFacts:number;legacy:boolean;earnedBefore:number;earnedAfter:number;
 daysBefore:number;daysAfter:number;dialoguesBefore:number;dialoguesAfter:number;
 observationsBefore:ReturnType<typeof sightingCounts>;observationsAfter:ReturnType<typeof sightingCounts>;earlierDates:number;
 addedBadges:string[];addedItems:string[];addedSpecies:string[];addedObservations:string[];
 retainedLayout:boolean;stamp:string;
}
export interface LedgerView { reef?:ReefHistory; dialogueDays?:Record<string,number>; voyage?:ReturnVoyage; years:VoyageYear[]; collection:CollectionView; earned:BadgeView[]; unearned:BadgeView[]; activeDates:string[]; metrics:{days:number;streak:number;bestStreak:number;tokens:number;dialogues:number;missingUsage:number}; timezone:string; warnings:string[]; }
export interface InputEvent {seq:number;time:number;type:string;data:unknown;}
interface Meta {origin?:string;inheritedEventCount?:number;parentSession?:string;createdAt?:number;}
interface Feature {webImport?:true;human?:boolean;visible?:boolean;usage?:number;missing?:boolean;success?:boolean;tools?:number;name?:string;compactionId?:string;turn?:number;completed?:boolean;callId?:string;step?:number;verifiedSuccess?:boolean;owner?:string;}
interface Fact {id:string;session:string;seq:number;time:number;type:string;feature:Feature;}
interface Round {id:string;session:string;startSeq:number;turn:number;endSeq:number;time:number;inputs:Fact[];tools?:string[];toolIds?:string[];}
interface Options {profileId:string;timezone:string;now?:()=>number;}
function obj(x:unknown):Record<string,unknown>{return x!==null&&typeof x==='object'&&!Array.isArray(x)?x as Record<string,unknown>:{};}
function nonempty(content:unknown):boolean {return typeof content==='string'?content.trim().length>0:Array.isArray(content)&&content.some(v=>{const b=obj(v);return b.type==='text'?typeof b.text==='string'&&b.text.trim().length>0:['image','audio','file','video'].includes(String(b.type));});}
function count(x:unknown):number|undefined {return Number.isSafeInteger(x)&&Number(x)>=0?Number(x):undefined;}
function usage(x:unknown):number|undefined {const u=obj(x);if(count(u.totalTokens)!==undefined)return count(u.totalTokens);if(count(u.inputTokens)===undefined||count(u.outputTokens)===undefined)return;
 // Harness TokenUsage fields are disjoint; absent optional cache counters mean no reported cached tokens.
 return Number(u.inputTokens)+Number(u.outputTokens)+(count(u.cacheReadTokens)??0)+(count(u.cacheWriteTokens)??0);}
function streamUsage(x:unknown):number|undefined {if(!Array.isArray(x))return;let n:number|undefined;for(const v of x){const b=obj(v);const candidate=usage(obj(b.chunk).usage??b.usage??obj(b.data).usage);if(candidate!==undefined)n=candidate;}return n;}
function feature(e:InputEvent):Feature|undefined {const d=obj(e.data);switch(e.type){
 case 'turn/start':return {turn:count(d.turn)};
 case 'turn/end':{
  const reason=obj(d.reason);
  const webImport=reason.kind==='error' && String(obj(reason.error).code??'').startsWith('DEEPSEEK_EXPORT_');
  return {turn:count(d.turn),...(webImport?{webImport:true}:{}),...(typeof reason.kind==='string'?{completed:reason.kind==='completed'}:{})};
 }
 case 'user/message':return {human:obj(d.source).kind==='user'&&nonempty(d.content)};
 case 'assistant/message':{
  const n=usage(d.usage)??streamUsage(d.stream),source=obj(obj(d.message).source);
  // DSH's web-conversation importer uses ordinary user events. Only the synthetic
  // model source identifies the imported turns. Do not infer from message contents.
  const webImport=source.kind==='model' && source.provider==='deepseek-chat-export';
  return {...(webImport?{webImport:true}:{}),turn:count(d.turn),visible:nonempty(obj(d.message).content),...(n===undefined?{missing:true}:{usage:n})};}
 case 'assistant/attempt':{const n=streamUsage(d.stream);return n===undefined?{missing:true}:{usage:n};}
 case 'compaction/summary':{const n=usage(d.usage);return {...(n===undefined?{missing:true}:{usage:n}),compactionId:typeof d.compactionId==='string'?d.compactionId:undefined,turn:count(d.turn)};}
 case 'tool/call':return {name:typeof d.name==='string'?d.name:String(obj(d.call).name??'unknown'),callId:typeof d.callId==='string'?d.callId:undefined,turn:count(d.turn),step:count(d.step)};
 case 'tool/result':{
  const message=obj(d.message),source=obj(message.source);const blocks=Array.isArray(message.content)?message.content.map(obj):[];
  // rc.2 embeds a tool-result block in a user message; rc.3 has a native tool role.
  const block=(message.role===undefined||message.role==='user')&&blocks.length===1&&blocks[0]?.type==='tool-result'?blocks[0]:undefined;
  const native=message.role==='tool'&&message.toolCallId===source.callId&&typeof message.isError==='boolean';
  const paired=source.kind==='tool'&&typeof source.callId==='string'&&(native||block?.toolCallId===source.callId);
  return {success:message.isError!==true,turn:count(d.turn),step:count(d.step),callId:paired?String(source.callId):undefined,verifiedSuccess:paired&&(native?message.isError===false:block?.isError===false)&&d.error===undefined};
 }
 case 'request/header':{const h=obj(d.header);return Array.isArray(h.tools)?{tools:h.tools.length}:{};}
 case 'compaction/start':return {owner:d.turn===null?'standalone':count(d.turn)!==undefined?'turn:'+d.turn:undefined,turn:count(d.turn),compactionId:typeof d.compactionId==='string'?d.compactionId:undefined};
 case 'compaction/end':return {owner:d.turn===null?'standalone':count(d.turn)!==undefined?'turn:'+d.turn:undefined,turn:count(d.turn),success:d.error===undefined,compactionId:typeof d.compactionId==='string'?d.compactionId:undefined};
 default:return;
}}
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
const canonical=(f:Feature)=>JSON.stringify(Object.fromEntries(Object.entries(f).filter(([,v])=>v!==undefined).sort(([a],[b])=>a.localeCompare(b))));
const dayMs=86400000;
const serial=(d:string)=>Date.parse(d+'T00:00:00Z')/dayMs;
const dateFromSerial=(n:number)=>new Date(n*dayMs).toISOString().slice(0,10);
// Legacy identities are frozen independently of the active catalog/calendar.
const legacyCatalog=JSON.parse(readFileSync(new URL('../assets/legacy-catalog-v2.json',import.meta.url),'utf8')) as Badge[];
const v3Catalog=JSON.parse(readFileSync(new URL('../assets/legacy-catalog-v3.json',import.meta.url),'utf8')) as Badge[];
const v4Catalog=JSON.parse(readFileSync(new URL('../assets/legacy-catalog-v4.json',import.meta.url),'utf8')) as Badge[];
const removedBadgeIds=new Set(['tokens.10000','tokens.100000']);
const legacyFestivalDates:Record<string,string>={'new-year':'01-01','spring':'02-17','dragon-boat':'06-19','mid-autumn':'09-25','national-day-cn':'10-01','programmer-day':'10-24'};
interface FestivalCalendar {version:string;timezone:string;dates:Record<string,string>;names:Record<string,string>;}
function readCalendar(file:URL):FestivalCalendar {
 const {version,timezone,dates,names}=JSON.parse(readFileSync(file,'utf8')) as FestivalCalendar;
 return {version,timezone,dates,names};
}
const calendar2026=readCalendar(new URL('../assets/calendar-2026.json',import.meta.url));
const calendar2027=readCalendar(new URL('../assets/calendar-2027.json',import.meta.url));
const currentCalendar:FestivalCalendar={version:'CN-GLOBAL-2026-2027-v3',timezone:calendar2026.timezone,dates:{},names:{}};
for(const season of [calendar2026,calendar2027]){
 for(const [key,date] of Object.entries(season.dates)){
  const id='festival.'+key+'.'+date.slice(0,4);
  currentCalendar.dates[id]=date;
  currentCalendar.names[id]=season.names[key]!;
 }
}
const metaSchema=z.strictObject({origin:z.literal('subagent').optional(),inheritedEventCount:z.number().int().nonnegative().safe().optional(),parentSession:z.string().min(1).max(256).optional(),createdAt:z.number().int().nonnegative().safe().optional()});
const minimalMeta=(meta:unknown)=>{const value=z.record(z.string(),z.unknown()).parse(meta);return metaSchema.parse(Object.fromEntries(Object.entries(value).filter(([key])=>['origin','inheritedEventCount','parentSession','createdAt'].includes(key))));};
const idSchema=z.string().min(1).max(512);const integer=z.number().int().nonnegative().safe();
const featureSchema=z.strictObject({webImport:z.literal(true).optional(),human:z.boolean().optional(),visible:z.boolean().optional(),usage:integer.optional(),missing:z.boolean().optional(),success:z.boolean().optional(),tools:integer.optional(),name:z.string().max(512).optional(),compactionId:z.string().max(512).optional(),turn:integer.optional(),completed:z.boolean().optional(),callId:z.string().max(512).optional(),step:integer.optional(),verifiedSuccess:z.boolean().optional(),owner:z.string().regex(/^(standalone|turn:\d+)$/).optional()});
const factTypes=['turn/start','turn/end','user/message','assistant/message','assistant/attempt','compaction/summary','tool/call','tool/result','request/header','compaction/start','compaction/end'] as const;
const calendarSchema=z.union([
 z.strictObject({version:z.literal('CN-2026-v1'),dates:z.record(z.string(),z.string())}),
 z.strictObject({version:z.enum(['CN-GLOBAL-2026-v2','CN-GLOBAL-2026-2027-v3']),timezone:z.literal('Asia/Shanghai'),dates:z.record(z.string(),z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),names:z.record(z.string(),z.string())})
]);
// A receipt references exact completed rounds and successful tools. Store stable
// fact IDs locally and compact, file-local indices in a portable backup.
const passportSchema=z.strictObject({
 id:idSchema,time:integer.max(253402300799999),year:integer.min(1970).max(9999),
 refs:z.array(integer).min(3).max(200000)
});
type Passport=z.infer<typeof passportSchema>;
type StoredPassport=Omit<Passport,'refs'>&{refs:string};
const backupFields={rulesVersion:z.union([z.literal(1),z.literal(2),z.literal(3),z.literal(4),z.literal(5),z.literal(6)]),calendar:calendarSchema,artworkCatalogHash:z.string().regex(/^[a-f0-9]{64}$/),profile:idSchema,timezone:z.string().min(1).max(100),facts:z.array(z.strictObject({id:idSchema,session:idSchema,seq:integer,time:integer,type:z.enum(factTypes),feature:featureSchema})).max(200000),sessions:z.array(z.strictObject({id:idSchema,meta:z.string().max(2048)})).max(50000),operations:z.array(z.strictObject({id:idSchema,session:idSchema,done:z.boolean(),time:integer,clock:integer,device:idSchema,refs:z.array(idSchema).max(10000)})).max(100000),awards:z.array(z.strictObject({id:idSchema,time:integer})).max(1000),ocean:oceanBackupSchema.optional()};
const backupSchema=z.discriminatedUnion('schema',[
 z.strictObject({...backupFields,schema:z.literal(8),preferences:preferencesSchema,ocean:oceanBackupSchema,observations:z.unknown(),personas:z.array(passportSchema).min(1).max(16)}),
 z.strictObject({...backupFields,schema:z.literal(7),preferences:preferencesSchema,ocean:oceanBackupSchema,observations:z.unknown()}),
 z.strictObject({...backupFields,schema:z.union([z.literal(1),z.literal(2),z.literal(3),z.literal(4)]),preferences:storedPreferencesSchema.optional()}),
 z.strictObject({...backupFields,schema:z.union([z.literal(5),z.literal(6)]),preferences:preferencesSchema,ocean:oceanBackupSchema}),
]);
type PassportBackup=Extract<z.infer<typeof backupSchema>,{schema:8}>;
const identity=(badges:Badge[])=>hash(JSON.stringify(badges.map(({id,family,threshold})=>({id,family,threshold}))));
const v5Catalog=catalog.filter(b=>b.family!=='mbti');
const v1Catalog=legacyCatalog.map(b=>({...b,id:b.family==='dialogues'?b.id.replace('dialogues.','tasks.'):b.id,family:b.family==='dialogues'?'tasks':b.family}));
const initialCalendar={version:'CN-2026-v1',dates:legacyFestivalDates};
const backupRevisions={
 1:{catalog:v1Catalog,hash:identity(v1Catalog),calendar:initialCalendar},
 2:{catalog:legacyCatalog,hash:identity(legacyCatalog),calendar:initialCalendar},
 3:{catalog:v3Catalog,hash:identity(v3Catalog),calendar:calendar2026},
 4:{catalog:v4Catalog,hash:identity(v4Catalog),calendar:calendar2026},
 5:{catalog:v5Catalog,hash:identity(v5Catalog),calendar:currentCalendar},
 6:{catalog,hash:identity(catalog),calendar:currentCalendar}
};
const equalMetadata=(a:unknown,b:unknown):boolean=>{
 if(a===b)return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)||Array.isArray(b))return false;
 const left=a as Record<string,unknown>,right=b as Record<string,unknown>,keys=Object.keys(left);
 return keys.length===Object.keys(right).length&&keys.every(k=>Object.hasOwn(right,k)&&equalMetadata(left[k],right[k]));
};
/** New normalized coordinates may enrich older facts, while existing evidence stays immutable. */
function mergeFeature(type:string,a:Feature,b:Feature):Feature {
 // A replay from a newer host may recover a missing stream counter. A known
 // total stays authoritative and two different known totals still conflict.
 if(type==='assistant/message'){
   if(a.missing===true&&a.usage===undefined&&b.usage!==undefined&&!b.missing){a={...a,usage:b.usage};delete a.missing;}
   if(b.missing===true&&b.usage===undefined&&a.usage!==undefined&&!a.missing){b={...b,usage:a.usage};delete b.missing;}
 }
 const enrichable: (keyof Feature)[]=['completed','callId','step','verifiedSuccess'];
 if(type==='assistant/message'||type==='turn/end')enrichable.push('webImport');
 else if(a.webImport||b.webImport)throw new Error('unexpected source marker');
 if(type==='tool/call'||type.startsWith('compaction/'))enrichable.push('turn');
 if(type==='compaction/summary')enrichable.push('compactionId');
 if(type==='compaction/start'||type==='compaction/end')enrichable.push('owner');
 const baseA={...a},baseB={...b};for(const key of enrichable){delete baseA[key];delete baseB[key];if(a[key]!==undefined&&b[key]!==undefined&&a[key]!==b[key])throw new Error('canonical fact conflict');}
 if(canonical(baseA)!==canonical(baseB)||(type!=='turn/end'&&(a.completed!==undefined||b.completed!==undefined)))throw new Error('canonical fact conflict');
 return {...a,...b,...Object.fromEntries(enrichable.filter(k=>a[k]!==undefined||b[k]!==undefined).map(k=>[k,a[k]??b[k]]))};
}

// Drop only the synthetic turn, including imported tool usage, not the entire session.
// Source-less legacy facts can be enriched on replay, in either backup merge order.
function withoutImportedTurns(facts:Fact[]):Fact[] {
 const imported=new Map<string,Fact[]>();
 for(const f of facts)if(f.feature.webImport)imported.set(f.session,[]);
 if(!imported.size)return facts;
 for(const f of facts)imported.get(f.session)?.push(f);
 const skip=new Set<string>();
 for(const list of imported.values()){
  list.sort((a,b)=>a.seq-b.seq);
  let start=0,web=false;
  for(let i=0;i<list.length;i++){
   const f=list[i]!;
   if(f.type==='turn/start'){start=i;web=false;}
   if(f.feature.webImport&&!web){
    web=true;
    for(let j=start;j<i;j++)skip.add(list[j]!.id);
   }
   if(web)skip.add(f.id);
   if(f.type==='turn/end'){start=i+1;web=false;}
  }
 }
 return facts.filter(f=>!skip.has(f.id));
}

/** The SQLite file owns normalized evidence; every achievement is derived automatically. */
export class Engine {
 /** Host-only, on demand. Use exactly the same eligibility as the annual totals.
  * A subagent belongs to its parent task, but an independent fork does not. */
 annualUsage(year:number):import('./year-spend.ts').UsageLine[]{
  const metas=new Map((this.db.prepare('SELECT * FROM sessions').all() as unknown as {id:string;meta:string}[]).map(s=>[s.id,JSON.parse(s.meta) as Meta]));
  const rootOf=(id:string)=>{
   const seen=new Set<string>();
   let current=id;
   while(!seen.has(current)){
    seen.add(current);
    const m=metas.get(current);
    if(m?.origin!=='subagent'||!m.parentSession)return current;
    current=m.parentSession;
   }
   return id;
  };
  const roots=new Map<string,string>(),end=this.now()+300000;
  const rows=withoutImportedTurns(this.facts().filter(f=>f.seq>=(metas.get(f.session)?.inheritedEventCount??0)));
  return rows.flatMap(({session,seq,time,type,feature})=>{
   if(!feature.usage||time>end||Number(this.date(time).slice(0,4))!==year)return [];
   const root=roots.get(session)??rootOf(session);roots.set(session,root);
   return [{session,root,seq,time,type,tokens:feature.usage}];
  });
 }
 readonly db:DatabaseSync;readonly deviceId:string;private readonly ocean:OceanLedger;private readonly now:()=>number;
 readonly file:string;readonly options:Options;
 private cache?: {revision:string; view:LedgerView; from:number; until:number};
 private readonly calendar:Intl.DateTimeFormat;
 private readonly findFact;
 private readonly saveFact;
 constructor(file:string,options:Options){
  this.file=file;this.options=options;
  this.calendar=new Intl.DateTimeFormat('en-CA',{timeZone:options.timezone,year:'numeric',month:'2-digit',day:'2-digit'});this.now=options.now??Date.now;
  const existed=existsSync(file);mkdirSync(dirname(file),{recursive:true,mode:0o700});this.db=new DatabaseSync(file);chmodSync(file,0o600);
  this.db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS config(key TEXT PRIMARY KEY,value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS facts(id TEXT PRIMARY KEY,session TEXT NOT NULL,seq INTEGER NOT NULL,time INTEGER NOT NULL,type TEXT NOT NULL,feature TEXT NOT NULL); CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,meta TEXT NOT NULL); CREATE TABLE IF NOT EXISTS operations(id TEXT PRIMARY KEY,session TEXT NOT NULL,done INTEGER NOT NULL,time INTEGER NOT NULL,clock INTEGER NOT NULL,device TEXT NOT NULL); CREATE TABLE IF NOT EXISTS awards(id TEXT PRIMARY KEY,time INTEGER NOT NULL);');
  if(!this.db.prepare('PRAGMA table_info(operations)').all().some(c=>c.name==='refs'))this.db.exec("ALTER TABLE operations ADD COLUMN refs TEXT NOT NULL DEFAULT '[]'");
  const stored=this.config('profile');if(stored&&stored!==options.profileId)throw new Error('profile mismatch');
  const zone=this.config('timezone');if(zone&&zone!==options.timezone)throw new Error('timezone conflict; export before migration');
  const version=this.config('rulesVersion');
  if(version!==undefined&&!['1','2','3','4','5'].includes(version))throw new Error('unsupported ledger rules version');
  const obsoleteGrants=this.db.prepare("SELECT COUNT(*) n FROM awards WHERE id IN ('tokens.10000','tokens.100000')").get()?.n;
  if(version!=='5'||obsoleteGrants){
   // Snapshot before changing any version or catalog-dependent grant state, including empty v2 ledgers.
   if(existed){const folder=join(dirname(file),'backups');mkdirSync(folder,{recursive:true,mode:0o700});const backup=join(folder,(version==='5'?'before-catalog-v5-':'before-rules-v5-')+Date.now()+'-'+randomUUID()+'.sqlite');this.db.prepare('VACUUM INTO ?').run(backup);chmodSync(backup,0o600);}
   this.db.exec('BEGIN IMMEDIATE');try{
    if(version===undefined||version==='1')this.db.exec("DELETE FROM awards WHERE id LIKE 'tasks.%' OR id LIKE 'hidden.%'");
    for(const id of removedBadgeIds)this.db.prepare('DELETE FROM awards WHERE id=?').run(id);
    this.setConfig('rulesVersion','5');this.db.exec('COMMIT');
   }catch(error){this.db.exec('ROLLBACK');this.cache=undefined;throw error;}
  }
  this.setConfig('profile',options.profileId);this.setConfig('timezone',options.timezone);this.deviceId=this.config('device')??randomUUID();this.setConfig('device',this.deviceId);
  // Retire the v1 profile card without touching tank choices, unlocks or shop history.
  this.db.prepare("UPDATE config SET value=json_remove(value,'$.card') WHERE key='preferences' AND json_type(value,'$.card') IS NOT NULL").run();
  this.findFact=this.db.prepare('SELECT * FROM facts WHERE id=?');
  this.saveFact=this.db.prepare('INSERT INTO facts VALUES (?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET feature=excluded.feature');
  this.db.exec('CREATE TABLE IF NOT EXISTS persona_receipts(id TEXT PRIMARY KEY, time INTEGER NOT NULL, year INTEGER NOT NULL, refs TEXT NOT NULL)');
  this.ocean=new OceanLedger(this.db,time=>this.date(time),this.now);
  if(this.config('oceanCatalogCutoff')===undefined) {
   // A fresh install never inherits the previous chapter-to-decoration awards.
   this.db.prepare('INSERT OR IGNORE INTO config VALUES (?,?)').run('oceanCatalogCutoff',String(existed?this.now():0));
  }
 }
 private config(key:string):string|undefined{return (this.db.prepare('SELECT value FROM config WHERE key=?').get(key) as {value:string}|undefined)?.value;}
 private setConfig(key:string,value:string){this.db.prepare('INSERT OR REPLACE INTO config VALUES (?,?)').run(key,value);}
 private backupSessions():{id:string;meta:string}[]{return (this.db.prepare('SELECT * FROM sessions').all() as unknown as {id:string;meta:string}[]).map(row=>({id:row.id,meta:JSON.stringify(minimalMeta(JSON.parse(row.meta)))}));}
 date(time:number):string{return this.calendar.format(time);}
 private facts():Fact[]{return (this.db.prepare('SELECT * FROM facts ORDER BY time,session,seq').all() as unknown as (Omit<Fact,'feature'>&{feature:string})[]).map(f=>({...f,feature:JSON.parse(f.feature) as Feature}));}
 private admitFact(f:Fact):void {if(f.id!==f.session+':'+f.seq)throw new Error('invalid canonical fact id');const prior=this.findFact.get(f.id);
  if(prior&&(prior.time!==f.time||prior.type!==f.type||prior.session!==f.session||prior.seq!==f.seq))throw new Error('canonical fact conflict');
  if(!prior&&(f.feature.webImport&&f.type!=='assistant/message'&&f.type!=='turn/end'||f.feature.completed!==undefined&&f.type!=='turn/end'))throw new Error('canonical fact conflict');
  const value=prior?mergeFeature(f.type,JSON.parse(String(prior.feature)) as Feature,f.feature):f.feature;
  const encoded=canonical(value);
  if(prior?.feature!==encoded)this.saveFact.run(f.id,f.session,f.seq,f.time,f.type,encoded);
 }
 /** Admit only normalized metadata and new, non-inherited events. */
 ingest(session:string,events:readonly InputEvent[],meta:Meta={}):void {
  const normalized=metaSchema.parse(Object.fromEntries(Object.entries(meta).filter(([k])=>['origin','inheritedEventCount','parentSession','createdAt'].includes(k))));
  this.db.exec('BEGIN IMMEDIATE');try{
   const old=this.db.prepare('SELECT meta FROM sessions WHERE id=?').get(session) as {meta:string}|undefined;
   if(old){
    const previous=minimalMeta(JSON.parse(old.meta));
    for(const key of Object.keys(normalized) as (keyof Meta)[])
     if(previous[key]!==undefined&&previous[key]!==normalized[key])throw new Error('session metadata conflict');
    const value=JSON.stringify({...previous,...normalized});
    if(value!==old.meta)this.db.prepare('UPDATE sessions SET meta=? WHERE id=?').run(value,session);
   }else this.db.prepare('INSERT INTO sessions VALUES (?,?)').run(session,JSON.stringify(normalized));
   const prefix=Math.max(meta.inheritedEventCount??0,old?(JSON.parse(old.meta) as Meta).inheritedEventCount??0:0);
   for(const e of events){if(e.seq<prefix)continue;const f=feature(e);if(!f)continue;
    if(!Number.isSafeInteger(e.seq)||e.seq<0||!Number.isSafeInteger(e.time)||e.time<0||e.time>253402300799999)throw new Error('invalid event metadata');
    this.admitFact({id:session+':'+e.seq,session,seq:e.seq,time:e.time,type:e.type,feature:f});
   }this.db.exec('COMMIT');
  }catch(error){this.db.exec('ROLLBACK');this.cache=undefined;throw error;}
 }
 private revision():string {
  return [this.db.prepare('PRAGMA data_version').get()?.data_version,
   this.db.prepare('SELECT total_changes() AS n').get()?.n,this.date(this.now())].join('/');
 }
 /** Redacted browser projection: locked hidden artwork and rules are absent. */
 view():LedgerView {
  const stamp=this.revision(),now=this.now();
  if(this.cache?.revision===stamp&&this.cache.from<=now&&now<this.cache.until)return this.cache.view;
  return this.project(false);
 }
 // When checking an incoming receipt, reconstruct the source's own rounds.
 // An incomplete file cannot borrow missing evidence from the destination.
 private evidence(historical:boolean,capture=false,source?:PassportBackup){
  // Repeated historical scans share civil-date conversions within one immutable evidence view.
  const dateCache=new Map<number,string>();const localDate=(time:number):string=>{let value=dateCache.get(time);if(value===undefined){value=this.date(time);dateCache.set(time,value);}return value;};
  const now=this.now();const todayDate=localDate(now);
  const rows=source?.sessions??(this.db.prepare('SELECT * FROM sessions').all() as unknown as {id:string;meta:string}[]);
  const metas=new Map(rows.map(s=>[s.id,JSON.parse(s.meta) as Meta]));
  if(source&&(metas.size!==source.sessions.length||new Set(source.facts.map(f=>f.id)).size!==source.facts.length))
   throw Error('duplicate annual evidence');
  const original=(source?.facts??this.facts()).filter(f=>f.seq>=(metas.get(f.session)?.inheritedEventCount??0));
  const facts=historical?original:withoutImportedTurns(original);
  const corrected=facts.length!==original.length;
  const active=new Map<string,number>();const interactions=new Set<string>();const sessions=new Map<string,Fact[]>();let tokens=0,missingUsage=0;
  const warnings:string[]=[];let future=false,legacyClosure=false;const rounds:Round[]=[];
  for(const f of facts){const a=sessions.get(f.session)??[];a.push(f);sessions.set(f.session,a);tokens+=f.feature.usage??0;if(f.feature.missing)missingUsage++;}
  for(const [id,unordered] of sessions){const list=unordered.sort((a,b)=>a.seq-b.seq);let pending:Fact[]=[];const isChild=metas.get(id)?.origin==='subagent';let start:Fact|undefined,reply:Fact|undefined;let inputs:Fact[]=[];
   for(const f of list){
    if(f.type==='turn/start'){if(start&&inputs.length&&reply)legacyClosure=true;start=f;reply=undefined;inputs=[];}
    if(f.type==='user/message'&&f.feature.human&&!isChild&&start){inputs.push(f);reply=undefined;}
    if(f.type==='assistant/message'&&f.feature.visible&&inputs.length&&start&&f.feature.turn===start.feature.turn)reply=f;
    if(f.type==='turn/end'){
     if(start&&start.feature.turn!==undefined&&f.feature.turn===start.feature.turn&&inputs.length&&reply){
      if(f.feature.completed===undefined)legacyClosure=true;
      const time=Math.max(f.time,reply.time,...inputs.map(i=>i.time));
      if(time>now+300000)future=true;
      else if(f.feature.completed===true)rounds.push({id:start.id,session:id,startSeq:start.seq,turn:start.feature.turn,endSeq:f.seq,time,inputs});
     }start=undefined;reply=undefined;inputs=[];
    }
    if(f.type==='turn/start'||f.type==='turn/end')pending=[];
    if(f.type==='user/message'&&f.feature.human&&!isChild)pending.push(f);
    if(pending.length&&(f.feature.visible||f.type==='tool/result'&&f.feature.success)){
     for(const input of pending){const d=localDate(input.time);
     if(Math.max(input.time,f.time)>now+300000||d>todayDate){future=true;continue;}
     active.set(d,Math.min(active.get(d)??Infinity,Math.max(input.time,f.time)));
     interactions.add(id);}pending=[];
    }
   }
   if(!isChild&&!list.some(f=>f.type==='turn/start')&&interactions.has(id)&&list.some(f=>f.feature.visible))legacyClosure=true;
  }
  rounds.sort((a,b)=>a.time-b.time||a.id.localeCompare(b.id));
  if(corrected)warnings.push('web-import');if(future)warnings.push('clock');if(missingUsage)warnings.push('usage');if(legacyClosure)warnings.push('dialogues');
  const dates=[...active.keys()].sort();let bestStreak=0,run=0,previous=-Infinity;const streakTimes=new Map<number,number>();
  let segment:number[]=[];const thresholds=catalog.filter(a=>a.family==='streak').map(a=>a.threshold);const maxWindow=Math.max(...thresholds);
  for(const d of dates){const n=serial(d);if(n!==previous+1)segment=[];run=n===previous+1?run+1:1;previous=n;bestStreak=Math.max(bestStreak,run);segment.push(active.get(d)!);if(segment.length>maxWindow)segment.shift();for(const threshold of thresholds)if(run>=threshold){const at=Math.max(...segment.slice(-threshold));streakTimes.set(threshold,Math.min(streakTimes.get(threshold)??Infinity,at));}}
  const dayProofTimes=[...active.values()].sort((a,b)=>a-b);
  const today=serial(todayDate);let streak=0;if(previous>=today-1&&previous<=today){let n=previous;const set=new Set(dates);while(set.has(dateFromSerial(n--)))streak++;}
  const qualified=new Map<string,number>();
  const award=(id:string,time:number)=>qualified.set(id,Math.min(qualified.get(id)??Infinity,time));
  for(const a of catalog){let at:number|undefined;
   if(a.family==='days'&&dates.length>=a.threshold)at=dayProofTimes[a.threshold-1];
   if(a.family==='streak'&&bestStreak>=a.threshold)at=streakTimes.get(a.threshold);
   if(a.family==='tokens'&&tokens>=a.threshold){let n=0;at=facts.find(f=>(n+=f.feature.usage??0)>=a.threshold)?.time;}
   if(a.family==='dialogues'&&rounds.length>=a.threshold)at=rounds[a.threshold-1]?.time;
   if(a.family==='festival')at=active.get(currentCalendar.dates[a.id]!);
   if(at!==undefined)qualified.set(a.id,at);
  }
  // Walk each session once in logical order. Repeatedly filtering all preceding
  // rounds made opening a long-running session quadratic in its history length.
  const children=new Set([...metas.values()].filter(m=>m.origin==='subagent').map(m=>m.parentSession));
  const byEnd=new Map(rounds.map(r=>[r.session+':'+r.endSeq,r]));
  const selfTool=(name:string)=>/whale[._-]?trail/i.test(name);
  for(const [id,list] of sessions){
   const born=metas.get(id)?.createdAt;
   const completedDays=new Set<string>();
   const compactIds=new Set<string>(), separated=new Set<string>();
   const compactions=new Map<string,{starts:number;summaries:number;start?:Fact;summary?:Fact}>();
   let completed=0,priorHuman:Fact|undefined,tools:number|undefined,usedTool=false;
   let lastCompaction:string|undefined,bottle=false,canResume=false;
   let start=0;
   const returning=new Set<string>(),resumeInputs=new Set<string>();
   for(let i=0;i<list.length;i++){
    const f=list[i]!,a=f.feature;
    if(f.type==='turn/start')start=i;
    if(f.type==='request/header'&&a.tools!==undefined)tools??=a.tools;
    if(f.type==='tool/call'&&!String(a.name).startsWith('whale_trail'))usedTool=true;
    if(f.type==='user/message'&&a.human){
     if(priorHuman && serial(localDate(f.time))-serial(localDate(priorHuman.time))>=31)returning.add(f.id);
     if(canResume)resumeInputs.add(f.id);
     priorHuman=f;
     if(lastCompaction && !bottle)for(const key of compactIds){separated.add(key);if(separated.size>1)break;}
    }
    if(a.compactionId){
     const key=a.compactionId, proof=compactions.get(key)??{starts:0,summaries:0};
     compactions.set(key,proof);
     if(f.type==='compaction/start'){proof.starts++;proof.start=f;}
     if(f.type==='compaction/summary'){proof.summaries++;proof.summary=f;}
     if(f.type==='compaction/end'&&a.success){
      if(separated.size>1||separated.size===1&&!separated.has(key))bottle=true;
      lastCompaction=key;compactIds.add(key);
      if(proof.starts===1 && proof.summaries===1 && proof.start!.seq<proof.summary!.seq &&
       a.owner!==undefined&&proof.start!.feature.owner===a.owner)canResume=true;
     }
    }
    if(f.type!=='turn/end')continue;
    const round=byEnd.get(f.id);if(!round)continue;
    completed++;
    for(const input of round.inputs){
     const day=localDate(input.time);
     completedDays.add(day);
     if(born!==undefined&&day.endsWith('-02-29')&&localDate(born)===day&&localDate(round.time)===day)award('hidden.leap-day',round.time);
     if(returning.has(input.id)){
      const delay=serial(localDate(round.time))-serial(day);
      if(delay>=0&&delay<=6)award('hidden.bottle-reply',round.time);
     }
    }
    if(bottle)award('hidden.ocean-in-bottle',round.time);
    if(!children.has(id)&&completed>=3&&completedDays.size>=2&&(tools??0)>=5&&!usedTool)award('hidden.empty-hands',round.time);
    const meta=metas.get(id);if(meta?.origin==='subagent'||meta?.parentSession)continue;
    if(resumeInputs.has(round.inputs[0]!.id))award('exploration.compaction.1',round.time);

    // Successful tools require exactly one matching call and one verified result.
    const calls=new Map<string,Fact|null>(), results=new Map<string,Fact|null>();
    for(let j=start+1;j<i;j++){
     const step=list[j]!, feature=step.feature, key=feature.callId;
     if(!key||step.seq<=round.inputs[0]!.seq||feature.turn!==round.turn)continue;
     if(step.type==='tool/call'&&feature.step!==undefined&&feature.name?.trim()&&feature.name!=='unknown'&&!selfTool(feature.name))
      calls.set(key,calls.has(key)?null:step);
     if(step.type==='tool/result')results.set(key,results.has(key)?null:step);
    }
    for(const [key,call] of calls){
     const result=results.get(key);
     if(call&&result&&result.seq>call.seq&&result.feature.step===call.feature.step&&result.feature.verifiedSuccess===true){
      (round.tools??=[]).push(call.feature.name!);
      if(capture)(round.toolIds??=[]).push(call.id);
     }
    }
   }
  }
  // Cross-session achievements advance in wall-clock order, independent of scan order.
  const exploredTools=new Set<string>(),exploredSessions=new Set<string>(),revisitDates=new Map<string,Set<string>>();
  for(const round of rounds){
   const meta=metas.get(round.session);if(meta?.origin==='subagent'||meta?.parentSession)continue;
   for(const name of round.tools??[])exploredTools.add(name);
   exploredSessions.add(round.session);const dates=revisitDates.get(round.session)??new Set<string>();for(const input of round.inputs)dates.add(localDate(input.time));revisitDates.set(round.session,dates);
   for(const n of [1,3,8])if(exploredTools.size>=n)award('exploration.tools.'+n,round.time);
   for(const n of [3,10])if(exploredSessions.size>=n)award('exploration.sessions.'+n,round.time);
   for(const n of [3,7])if(dates.size>=n)award('exploration.revisit.'+n,round.time);
  }
  return {rounds,localDate,metas,sessions,facts,active,corrected,qualified,now,todayDate,
    dates,dayProofTimes,streak,bestStreak,tokens,missingUsage,warnings};
 }
 // The old projection exists only to validate historic, already paid receipts.
 // Never use it to authorize a new unlock, a new purchase, or a new stock choice.
 private project(historical:boolean):LedgerView {
  const {rounds,localDate,metas,sessions,facts,active,corrected,qualified,now,todayDate,
   dates,dayProofTimes,streak,bestStreak,tokens,missingUsage,warnings}=this.evidence(historical);
  // The first actual reveal survives new activity. Never promote the cached
  // awards row on its own, even for a replay of older shop receipts.
  for(const p of this.db.prepare('SELECT id,time FROM persona_receipts').all())qualified.set(String(p.id),Number(p.time));
  const previousAwards=new Map(this.db.prepare('SELECT id,time FROM awards').all().map(row=>[String(row.id),Number(row.time)]));
  const saveAward=this.db.prepare('INSERT OR REPLACE INTO awards VALUES (?,?)');
  const earned:BadgeView[]=[],unearned:BadgeView[]=[];
  for(const badge of catalog){const {id,name,family,threshold,value,label,asset}=badge;const a={id,name,family,threshold,value,label,asset,...(family==='festival'?{festivalDate:currentCalendar.dates[id]}:{})};const at=qualified.get(id);
   if(at!==undefined){
    // A former web-import grant may have an earlier cached date than the first
    // genuine round. Recalculate corrected awards from evidence in this case.
    const first=historical||corrected||family==='mbti'?at:Math.min(at,previousAwards.get(id)??Infinity);
    if(!historical&&previousAwards.get(id)!==first)saveAward.run(id,first);
    earned.push({...a,achievedAt:first,...family==='hidden'?{}:{how:this.how(badge)}});
   }else{
    if((corrected||family==='mbti')&&previousAwards.has(id))this.db.prepare('DELETE FROM awards WHERE id=?').run(id);
    unearned.push({...a,asset:family==='hidden'?'hidden-placeholder.svg':asset,...family==='hidden'?{}:{how:this.how(badge)}});
   }
  }
  earned.sort((a,b)=>(b.achievedAt??0)-(a.achievedAt??0)||a.id.localeCompare(b.id));
  const collection=collectionView(dayProofTimes,rounds.map(r=>r.time));
  if(corrected)collection.unlockedDecor=[...new Set([...collection.unlockedDecor,...this.ocean.historicalResidents()])];
  const dialogueDays:Record<string,number>={};
  const years=voyageYears(todayDate,localDate,dates,facts,rounds,earned,collection,this.options.timezone,now,dialogueDays);
  const growth=historical?undefined:createReefHistory(localDate,this.options.timezone);
  const voyage=returnVoyage({localDate,dates,sessions,rounds,metas,earned,now,active},growth);
  const view={collection,years,dialogueDays,voyage,reef:growth?.history(),earned,unearned,activeDates:dates,metrics:{days:dates.length,streak,bestStreak,tokens,dialogues:rounds.length,missingUsage},timezone:this.options.timezone,warnings};
  if(!historical){
   // The ledger tolerates five minutes of clock skew, whereas the voyage
   // and reef wait for actual completion. Re-evaluate at the next proof.
   const until=(rounds.at(-1)?.time??0)>now?rounds.find(r=>r.time>now)!.time:Infinity;
   this.cache=warnings.includes('clock')?undefined:{revision:this.revision(),view,from:now,until};
  }
  return view;
 }
 private how(a:Badge):string {switch(a.family){case 'mbti':return `在同一年完成至少 3 轮对话，打开该年的航海回顾时，开发者人格为 ${a.value} · ${a.name}。`;case 'exploration':{const kind=a.id.split('.')[1];if(kind==='tools')return `在正常完成的顶层人类对话中成功使用 ${a.threshold} 种不同工具（不含鲸迹自身）。`;if(kind==='sessions')return `在 ${a.threshold} 个不同会话中完成由你发起的正常对话。`;if(kind==='revisit')return `在同一个会话的 ${a.threshold} 个不同自然日完成正常对话。`;return '成功完成一次上下文压缩后，再次发起并完成正常对话。';}case 'days':return `累计在 ${a.threshold} 个自然日有效使用 DeepSeek Harness。`;case 'streak':return `连续 ${a.threshold} 个自然日有效使用 DeepSeek Harness。`;case 'tokens':return `累计获得完整用量记录的 Token 达到 ${a.threshold.toLocaleString('en-US')}。`;case 'dialogues':return `累计完成 ${a.threshold} 轮有效对话：你发起一次输入，Agent 完成对应回复，自动计 1 轮。`;default:return `在 ${currentCalendar.dates[a.id]} ${currentCalendar.names[a.id]}有效使用一次。`;}}
 /** Only an actual visit to the selected year's review can mint a stamp.
  * A character code from a UI, preview or previous year is never accepted. */
 revealPersona(year:number):boolean {
  if(!Number.isInteger(year)||year<1970||year>Number(this.date(this.now()).slice(0,4)))return false;
  return this.atomic(()=>{
   const recent=this.cache?.revision===this.revision()?this.cache.view:undefined;
   if(recent){
    const y=recent.years.find(y=>y.year===year);
    if(!y||y.dialogues<3)return false;
    const code=makeInsight(y).code;
    if(recent.earned.some(b=>b.family==='mbti'&&b.value===code))return false;
   }
   const {rounds,localDate,now:time}=this.evidence(false,true);
   const selected=rounds.filter(r=>Number(localDate(r.time).slice(0,4))===year);
   if(selected.length<3||selected.some(r=>r.time>time))return false;
   const id=this.personaId(year,time,selected);
   if(!id||this.db.prepare('SELECT 1 FROM persona_receipts WHERE id=?').get(id))return false;
   const refs:string[]=[];
   for(const r of selected){
    refs.push(r.session+':'+r.endSeq);
    for(const id of r.toolIds??[])refs.push(id);
   }
   this.keepPersona(id,time,year,refs);
   return true;
  });
 }
 private personaId(year:number,time:number,rounds:Round[]):string|undefined{
  const [annual]=voyageYears(year+'-01-01',at=>this.date(at),[],[],rounds,[],collectionView([],[]),this.options.timezone,time);
  const code=makeInsight(annual).code;
  return code==='00'?undefined:catalog.find(b=>b.family==='mbti'&&b.value===code)?.id;
 }
 private keepPersona(id:string,time:number,year:number,refs:string[]):void {
  this.db.prepare(`INSERT INTO persona_receipts(id,time,year,refs) VALUES (?,?,?,?)
   ON CONFLICT(id) DO UPDATE SET time=excluded.time,year=excluded.year,refs=excluded.refs
   WHERE (excluded.time,excluded.year,excluded.refs)<(time,year,refs)`).run(id,time,year,JSON.stringify(refs.sort()));
  this.cache=undefined;
 }
 private exportPersonas(facts:Fact[]):Passport[]{
  const rows=this.db.prepare('SELECT id,time,year,refs FROM persona_receipts ORDER BY id').all() as unknown as StoredPassport[];
  if(!rows.length)return [];
  const index=new Map(facts.map((f,i)=>[f.id,i]));
  return rows.map(row=>{
   const refs=(JSON.parse(row.refs) as string[]).map(id=>{
    const i=index.get(id);
    if(i===undefined)throw Error('missing annual receipt evidence');
    return i;
   });
   return {...row,refs};
  });
 }
 private importPersonas(backup:PassportBackup):void {
  const {personas,facts,awards}=backup;
  const cached=awards.filter(a=>a.id.startsWith('mbti.'));
  const seen=new Set<string>(),now=this.now();
  if(cached.length!==personas.length)throw Error('inconsistent annual awards');
  // A second device can have additional, even earlier, rounds. Replay each
  // stamp against the precise set known when it was first revealed. Derive all
  // hours and tool groups from verified events, never from the supplied code.
  const {rounds,localDate,metas}=this.evidence(false,true,backup);
  for(const p of personas){
   if(seen.has(p.id)||!cached.some(a=>a.id===p.id&&a.time===p.time)||p.time>now||
     p.year>Number(this.date(p.time).slice(0,4)))throw Error('invalid annual receipt');
   seen.add(p.id);
   const refs=new Set<string>();
   for(const i of p.refs){
    const f=facts[i];
    if(!f||!metas.has(f.session)||refs.has(f.id)||!(f.type==='turn/end'||f.type==='tool/call'))throw Error('invalid annual evidence');
    refs.add(f.id);
   }
   const selected:Round[]=[];
   let verified=0;
   for(const r of rounds){
    if(!refs.has(r.session+':'+r.endSeq))continue;
    if(r.time>p.time||Number(localDate(r.time).slice(0,4))!==p.year)throw Error('invalid annual round date');
    const tools=r.tools?.filter((_,i)=>refs.has(r.toolIds![i]!));
    verified+=1+(tools?.length??0);
    selected.push({...r,tools});
   }
   if(verified!==refs.size||selected.length<3)throw Error('unverified annual evidence');
   if(this.personaId(p.year,p.time,selected)!==p.id)throw Error('annual type does not match evidence');
   this.keepPersona(p.id,p.time,p.year,[...refs]);
  }
 }
 /** Mirror the journal in the profile without letting an observation create an award. */
 observations():Sightings {
  // A local clock rollback must not make existing observations unreadable or cause a snapshot failure.
  // Newly admitted sightings, including imported ones, always use the current profile clock.
  return verifiedSightings(JSON.parse(this.config('observations')??'{}'),253402300799999);
 }
 private mergeSightings(log:unknown):Sightings {
  const old=this.observations();
  const merged=joinSightings(old,verifiedSightings(log,this.now()));
  if(!isDeepStrictEqual(old,merged))this.setConfig('observations',JSON.stringify(merged));
  return merged;
 }
 recordSightings(log:unknown):Sightings {
  return this.atomic(()=>this.mergeSightings(log));
 }
 /** Rehearse the merge in an isolated copy, including local prices, layouts and valid stock receipts. */
 inspect(text:string):MergePreview {
  const folder=mkdtempSync(join(tmpdir(),'whale-trail-merge-'));
  const file=join(folder,'ledger.sqlite');
  let stage:Engine|undefined;
  try{
   // Copy the exact local state. In particular, an absent preferences key means
   // this device has not chosen a layout, so the incoming layout should win.
   this.db.prepare('VACUUM INTO ?').run(file);
   const now=this.now();
   stage=new Engine(file,{...this.options,now:()=>now});
   const before=stage.view(),walletBefore=stage.economy(before);
   const residents=settledFish(stage.preferences(before).aquarium);
   const ledger=stage.observations();
   const retainedLayout=stage.config('preferences')!==undefined;
   const stamp=hash(this.deviceId+':'+this.revision()+':'+hash(text));
   const facts=Number(stage.db.prepare('SELECT COUNT(*) AS n FROM facts').get()?.n);
   const after=stage.import(text),walletAfter=stage.economy(after);
   const added=Number(stage.db.prepare('SELECT COUNT(*) AS n FROM facts').get()?.n)-facts;
   const incoming=JSON.parse(JSON.parse(text).payload) as {rulesVersion:number;facts:Fact[]};
   let enriched=0;
   for(const f of incoming.facts){
    if(!f.feature.webImport && (f.type!=='turn/end'||f.feature.completed===undefined))continue;
    const prior=this.findFact.get(f.id);if(!prior)continue;
    const value=JSON.parse(String(prior.feature)) as Feature;
    if(f.feature.webImport?!value.webImport:value.completed===undefined)enriched++;
   }
   const sightings=stage.observations(),settled=settledFish(stage.preferences(after).aquarium);
   const difference=(all:string[],known:string[])=>all.filter(id=>!known.includes(id));
   return {stamp,retainedLayout,
    daysBefore:before.metrics.days,daysAfter:after.metrics.days,dialoguesBefore:before.metrics.dialogues,dialoguesAfter:after.metrics.dialogues,
    observationsBefore:sightingCounts(ledger),observationsAfter:sightingCounts(sightings),
    earlierDates:Object.entries(ledger).filter(([id,at])=>at!==null&&(sightings[id]??Infinity)<at).length,
    addedObservations:difference(Object.keys(sightings),Object.keys(ledger)),
    addedItems:difference(walletAfter.owned,walletBefore.owned),
    addedBadges:difference(after.earned.map(b=>b.id),before.earned.map(b=>b.id)),
    addedSpecies:difference(settled,residents),
    newFacts:added,duplicateFacts:incoming.facts.length-added,enrichedFacts:enriched,
    legacy:incoming.rulesVersion===1,earnedBefore:before.earned.length,earnedAfter:after.earned.length,
    balanceBefore:walletBefore.balance,balanceAfter:walletAfter.balance,
    ownedBefore:walletBefore.owned.length,ownedAfter:walletAfter.owned.length,
    settledBefore:residents.length,settledAfter:settled.length};
  }finally{stage?.close();rmSync(folder,{recursive:true,force:true});}
 }
 /** A user-requested file must restore into an empty profile, not merely parse as JSON. */
 verifiedExport():string {
  const text=this.export(),view=this.view(),expected=this.economy(view);
  const folder=mkdtempSync(join(tmpdir(),'whale-trail-verify-'));
  let stage:Engine|undefined;
  try{
   stage=new Engine(join(folder,'ledger.sqlite'),{...this.options,now:()=>expected.asOf});
   const restored=stage.import(text);
   const check=(engine:Engine,state:LedgerView)=>[
    state.metrics,state.activeDates,state.earned.map(b=>b.id),engine.preferences(state),engine.observations()
   ];
   if(!isDeepStrictEqual(check(this,view),check(stage,restored))||!isDeepStrictEqual(stage.economy(restored),expected))
    throw new Error('备份恢复自检未通过。统计、布景或余额不一致，请保留本机账本。');
   return text;
  }finally{stage?.close();rmSync(folder,{recursive:true,force:true});}
 }
 /** One transaction yields a portable fact package; legacy manual operations are never exported. */
 export():string {
  return this.atomic(()=>{const view=this.view();this.initializeTank(view);
   const observations=this.observations();
   // Retain the previous reader and 91-stamp identity until the first reveal.
   const facts=this.facts(),personas=this.exportPersonas(facts);
   const extra=personas.length?{schema:8,observations,personas}:Object.keys(observations).length?{schema:7,observations}:{schema:6};
   const rulesVersion=personas.length?6:5;
   const payload=JSON.stringify({...extra,rulesVersion,preferences:this.preferences(view),calendar:currentCalendar,artworkCatalogHash:backupRevisions[rulesVersion].hash,profile:this.options.profileId,timezone:this.options.timezone,facts,sessions:this.backupSessions(),operations:[],awards:this.db.prepare('SELECT * FROM awards').all(),ocean:this.ocean.export()});
   return JSON.stringify({format:'dshbadge',checksum:hash(payload),payload});
  });
 }
 /** Import evidence only. V1 manual operations and task/hidden award caches cannot grant anything. */
 import(text:string):LedgerView {return this.importLedger(text,true);}
 private importLedger(text:string,recoverLegacyDecor:boolean):LedgerView {
  if(Buffer.byteLength(text,'utf8')>50*1024*1024)throw new Error('backup too large');const box=z.strictObject({format:z.literal('dshbadge'),checksum:z.string(),payload:z.string()}).parse(JSON.parse(text));
  if(box.format!=='dshbadge'||typeof box.payload!=='string'||hash(box.payload)!==box.checksum)throw new Error('backup checksum mismatch');
  const data=backupSchema.parse(JSON.parse(box.payload));const legacy=data.rulesVersion===1;
  const revision=backupRevisions[data.rulesVersion];
  const expectedRules=data.schema===8?6:data.schema===7?5:data.schema>=5?data.schema-1:data.schema;
  if(expectedRules!==data.rulesVersion||data.profile!==this.options.profileId||data.timezone!==this.options.timezone||!equalMetadata(data.calendar,revision.calendar)||data.artworkCatalogHash!==revision.hash)throw new Error('backup profile, timezone or rules mismatch');
  if((data.rulesVersion>=4)!==(data.preferences!==undefined))throw new Error('backup preferences version mismatch');
  if(!legacy&&data.operations.length)throw new Error('manual operations are not supported');
  const sourceCatalog=revision.catalog;
  for(const award of data.awards)if(!sourceCatalog.some(b=>b.id===award.id))throw new Error('invalid award');
  let legacyChapters:Set<string>|undefined;
  if(recoverLegacyDecor && data.schema===4 && !data.ocean) {
   // The imported v4 evidence must itself prove a legacy award. An empty old backup
   // cannot convert chapters first earned on the destination into free store items.
   const folder=mkdtempSync(join(tmpdir(),'whale-ocean-legacy-'));
   let source:Engine|undefined;
   try {source=new Engine(join(folder,'ledger.sqlite'),this.options);
    legacyChapters=new Set(source.importLedger(text,false).collection.chapters.filter(c=>c.unlocked).map(c=>c.id));
   } finally {source?.close();rmSync(folder,{recursive:true,force:true});}
  }
  this.db.exec('BEGIN IMMEDIATE');try{
   if(data.schema===8||data.schema===7)this.mergeSightings(data.observations);
   for(const s of data.sessions){const m=metaSchema.parse(JSON.parse(s.meta));const existing=this.db.prepare('SELECT meta FROM sessions WHERE id=?').get(s.id) as {meta:string}|undefined;if(existing){const old=minimalMeta(JSON.parse(existing.meta));for(const key of Object.keys(m) as (keyof typeof m)[])if(old[key]!==undefined&&old[key]!==m[key])throw new Error('session metadata conflict');this.db.prepare('UPDATE sessions SET meta=? WHERE id=?').run(JSON.stringify({...old,...m}),s.id);}else this.db.prepare('INSERT INTO sessions VALUES (?,?)').run(s.id,JSON.stringify(m));}
   for(const f of data.facts)this.admitFact(f);
   for(const a of data.awards){const entry=sourceCatalog.find(c=>c.id===a.id)!;
    // V1 confirmations and cached dialogue/hidden awards never substitute for completed-round proof.
    if(['tasks','hidden','dialogues','exploration','festival','mbti'].includes(entry.family))continue;
    if(removedBadgeIds.has(a.id))continue;
    this.db.prepare('INSERT INTO awards VALUES (?,?) ON CONFLICT(id) DO UPDATE SET time=MIN(time,excluded.time)').run(a.id,a.time);
   }
   if(data.schema===8)this.importPersonas(data);
   let view=this.view();
   this.initializeTank(view);
   if(data.rulesVersion>=4 && data.ocean){
    const corrected=view.warnings.includes('web-import');
    this.ocean.import(data.ocean,corrected?this.project(true):view);
    if(corrected)view=this.view();
   }
   if(legacyChapters) this.ocean.grandfather(view,this.now(),data.preferences?.aquarium.selected??[],legacyChapters);
   if(data.preferences){
    const incoming=validatePreferences(data.preferences,view.collection.unlockedDecor,false);
    if(this.config('preferences')===undefined){
     this.setConfig('preferences',JSON.stringify(incoming));
    }else{
     const local=this.preferences(view);
     // A compact v3.0 layout has no explicit stock choice. Preserve the old
     // merge rule for two such layouts. Explicit homes on either device accrue
     // together from this merge, with no retroactive income for the union.
     if(local.aquarium.settled || incoming.aquarium.settled){
      const merged=[...new Set([...settledFish(local.aquarium),...settledFish(incoming.aquarium)])];
      if(merged.length!==settledFish(local.aquarium).length){
       local.aquarium.settled=merged;
       this.setConfig('preferences',JSON.stringify(local));
      }
     }
    }
   }
   // Display preferences retain their local priority when merging two accounts' device layouts.
   // Switch production at the merge time only, and retain the credited history of both devices.
   this.ocean.execute({type:'stock',fish:settledFish(this.preferences(view).aquarium)},view);
   this.db.exec('COMMIT');return view;
  }catch(error){this.db.exec('ROLLBACK');this.cache=undefined;throw error;}
 }
 preferences(view?:LedgerView):Preferences {
  const stored=this.config('preferences');if(!stored)return defaultPreferences();view??=this.view();
  return validatePreferences(JSON.parse(stored),view.collection.unlockedDecor,false);
 }
 private atomic<T>(fn:()=>T):T {
  this.db.exec('BEGIN IMMEDIATE');
  // Preference and wallet changes retain a warm projection. A new persona
  // receipt invalidates it explicitly, including inside this transaction.
  const prior=this.cache;
  const fresh=prior && prior.revision===this.revision();
  try {
   const result=fn();
   if(this.cache && (fresh||this.cache!==prior))this.cache.revision=this.revision();
   this.db.exec('COMMIT');return result;
  }
  catch(error){this.db.exec('ROLLBACK');this.cache=undefined;throw error;}
 }
 private initializeTank(view:LedgerView) {
  this.ocean.adoptRates();
  if(this.config('oceanTankReady')!==undefined)return;
  const cutoff=Number(this.config('oceanCatalogCutoff')??0);
  const raw=this.config('preferences');
  if(cutoff && raw!==undefined) {
   const old=storedPreferencesSchema.parse(JSON.parse(raw));
   this.ocean.grandfather(view,cutoff,old.aquarium.selected);
   this.ocean.execute({type:'stock',fish:settledFish(this.preferences(view).aquarium)},view);
  } else if(cutoff) this.ocean.grandfather(view,cutoff,[]);
  this.setConfig('oceanTankReady','1');
 }
 economy(view?:LedgerView) {
  return this.atomic(()=>{view??=this.view();this.initializeTank(view);return this.ocean.view(view);});
 }
 /** Reuse the evidence projection while the aquarium's clock advances. */
 aquariumStatus() {
  const view=this.view();
  const economy=this.economy(view);
  return {economy,badgeCount:view.earned.length,profileId:this.options.profileId,reefStamp:reefStamp(view.reef?.look),dialogues:view.metrics.dialogues};
 }
 buyItem(item:string,equipped=false) {this.atomic(()=>{
  const view=this.view();this.initializeTank(view);
  this.ocean.execute({type:'buy',item},view);
  if(equipped)this.ocean.execute({type:'equip',item,equipped:true},view);
 });}
 equipItem(item:string,equipped:boolean) {this.atomic(()=>{const view=this.view();this.initializeTank(view);this.ocean.execute({type:'equip',item,equipped},view);});}
 setPreferences(input:unknown,equipped?:readonly string[]):Preferences {
  return this.atomic(()=>{const view=this.view();this.initializeTank(view);
   const value=validatePreferences(input,view.collection.unlockedDecor,true);
   this.ocean.execute({type:'stock',fish:settledFish(value.aquarium)},view);
   if(equipped)this.ocean.applyLayout(equipped);
   this.setConfig('preferences',JSON.stringify(value));return value;
  });
 }
 close():void {this.db.close();}
}
