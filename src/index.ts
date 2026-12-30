/** Cordis Host plugin: local recognition, supported read handles, strict RPC projection. */
import {AnnualLetter} from './letter-model.ts';
import {AnnualPricing} from './year-usage.ts';
import {loadSprite} from './sprite-source.ts';
import {settledFish} from './collection.ts';
import {PartnerHost} from './partner-host.ts';
import {wardrobe} from './partner.ts';
import {existsSync} from 'node:fs';
import {homedir} from 'node:os';
import {join,resolve} from 'node:path';
import {readFileSync} from 'node:fs';
import {BackupStore} from './backup-store.ts';
import type {Context} from '@deepseek-ai/cordis';
import {Remote,TypertRemoteService} from '@deepseek-ai/dsh-typert-protocol';
import z from '@deepseek-ai/schemastery';
import {Engine,type InputEvent} from './engine.ts';
import {LocalAquariumPreview} from './local-aquarium-preview.ts';
import {requestSchema,type Request} from './remote.ts';
import {HistoryCursors,scanHistory,type Persistence} from './history.ts';
interface Header {id:string;origin?:string;parentSession?:string;}
interface HostContext extends Context {sessionPersistence:Persistence;}
interface LiveSession {id:string;header:Header;inheritedEventCount:number;}
export interface Config {dataRoot:string;profileId:string;timezone:string;scanHistory:boolean;}
export const name='whale-trail';
export const inject=['sessionPersistence','typert','typertGateway'];
export const Config=z.object({dataRoot:z.string().default(join(homedir(),'.dsh-whale-trail')),profileId:z.string().default('personal'),timezone:z.string().default('Asia/Shanghai'),scanHistory:z.boolean().default(true)});
// Do not echo potentially sensitive JSON, schema errors or local filesystem paths to the renderer.
function backupFailure(error:unknown):Error {
 const detail=error instanceof Error?error.message:'';
 if(detail.includes('checksum'))return new Error('备份校验和不匹配，文件可能已损坏。请从原设备重新导出。');
 if(detail.includes('preview changed'))return new Error('备份预览已过期，本机进度发生变化。请重新预览再合并。');
 if(detail.includes('too large'))return new Error('备份超过 50 MiB，无法安全恢复。请保留原始账本。');
 if(detail.includes('profile, timezone or rules'))return new Error('备份的档案、时区或规则版本不一致，请确认已选择相同档案并更新鲸迹。');
 if(detail.includes('conflict'))return new Error('同一条使用记录在两份档案中冲突，未合并。请核对原始备份。');
 if(/^(海洋商店|备份恢复自检|两台设备|同一笔海洋|备份的商品|历史商品|金币不足|请先购买|需要先获得|当前不在)/.test(detail))return new Error(detail);
 if(error instanceof Error && ('code' in error))return new Error('无法完成备份读写，请检查本机磁盘空间和文件权限。');
 return new Error('备份内容或版本不受支持，未更改本机进度。请使用完整的 .dshbadge 文件。');
}

export class WhaleTrail extends TypertRemoteService {
 private readonly annual:AnnualPricing;
 private readonly letters:AnnualLetter;
 private readonly checkpoints:BackupStore;
 private canCheckpoint=false;
 readonly engine:Engine;private readonly partner:PartnerHost;private readonly newReef:boolean;private readonly aquariumPreview:LocalAquariumPreview;private ready:Promise<void>;private stopped=false;private historyErrors=0;private writeError:Error|undefined;private readonly art=new Map<string,string>();
 constructor(ctx:HostContext,config:Config){
  super(ctx,'whaleTrail',{namespace:'whaleTrail'});
  if(!/^[a-zA-Z0-9_-]{1,80}$/.test(config.profileId))throw new Error('whale-trail: invalid profileId');
  const profileDirectory=join(resolve(config.dataRoot),'profiles',config.profileId);
  this.aquariumPreview=new LocalAquariumPreview(profileDirectory);
  this.newReef=!existsSync(join(profileDirectory,'whale-trail.sqlite'));
  this.engine=new Engine(join(profileDirectory,'whale-trail.sqlite'),{profileId:config.profileId,timezone:config.timezone});
  this.letters=new AnnualLetter(ctx);
  this.annual=new AnnualPricing(config.scanHistory?ctx.sessionPersistence:undefined,()=>this.stopped);
  this.checkpoints=new BackupStore(this.engine);
  this.partner=new PartnerHost(config.profileId,config.timezone,()=>{
    const view=this.engine.view();
    return wardrobe(view.earned,this.engine.economy(view).owned,{chapters:view.collection.chapters.filter(x=>x.unlocked).length,days:view.metrics.days,dates:view.activeDates});
  });
  ctx.on('session/event',((session:LiveSession,event:InputEvent)=>{if(this.stopped)return;try{this.engine.ingest(session.id,[event],{...session.header,inheritedEventCount:session.inheritedEventCount});}catch(error){this.writeError=error instanceof Error?error:new Error(String(error));ctx.logger.warn('whale-trail: live ledger update failed; badge reads will report an error');}
    try{
      this.checkpoints.activity();
      this.partner.observe(session,event);
      if(event.type==='turn/end'){
        if(this.canCheckpoint&&!this.writeError)this.checkpoints.schedule();
        const view=this.engine.view();
        this.partner.progress(view.metrics.days,view.earned.length);
      }
    }catch{ctx.logger.warn('whale-trail: skipped an unavailable companion reminder');}
  }) as (...args:never[])=>void);
  this.ready=(config.scanHistory?this.scan(ctx):Promise.resolve()).catch(error=>{this.writeError=error instanceof Error?error:new Error(String(error));ctx.logger.warn('whale-trail: history initialization failed');});
  void this.ready.then(()=>{
   this.canCheckpoint=!this.stopped&&!this.writeError&&!this.historyErrors;
   if(this.canCheckpoint)this.checkpoints.schedule();
  });
  ctx.effect(()=>async()=>{this.stopped=true;this.letters.stop();this.checkpoints.stop();this.partner.stop();try{await this.ready;}finally{this.engine.close();}},'whale-trail: ledger lifetime');
 }
 private async scan(ctx:HostContext):Promise<void>{
  const cursors=new HistoryCursors(this.engine.db);
  const result=await scanHistory(ctx.sessionPersistence,(id,events,meta)=>this.engine.ingest(id,events,meta),()=>this.stopped,cursors);
  this.historyErrors=result.failures;
 }
 private snapshot(){
  const view=this.engine.view();
  const preferences=this.engine.preferences(view);
  this.partner.progress(view.metrics.days,view.earned.length,settledFish(preferences.aquarium));
  const previewAquarium=this.aquariumPreview.read(preferences.aquarium);
  const warnings=this.historyErrors?[...view.warnings,'history']:view.warnings;
  return {...view,warnings,backupInfo:{journal:this.engine.observations(),failed:this.checkpoints.failed,incomplete:!!this.historyErrors},newReef:this.newReef,partner:this.partner.status(),profileId:this.engine.options.profileId,economy:this.engine.economy(view),
    art:{},preferences,...(previewAquarium?{previewAquarium}:{})};
 }
 private artwork(ids:string[]){
  const view=this.engine.view(),requested=new Set(ids);
  const art:Record<string,string>={};
  // Only catalogue IDs which are currently visible can address a file, even on cache hits.
  for(const badge of [...view.earned,...view.unearned]){
   if(!requested.has(badge.id)||badge.asset==='hidden-placeholder.svg')continue;
   let image=this.art.get(badge.id);
   if(!image){
    const bytes=readFileSync(new URL('../assets/web/'+badge.id+'.webp',import.meta.url));
    image='data:image/webp;base64,'+bytes.toString('base64');
    this.art.set(badge.id,image);
   }
   art[badge.id]=image;
  }
  return {type:'art',art};
 }
 private restore(text:string,stamp?:string){
  const preview=this.engine.inspect(text);
  if(stamp&&stamp!==preview.stamp)throw Error('preview changed');
  this.checkpoints.beforeMerge();
  this.engine.import(text);
 }
 /** Badge progress has no manual mutation endpoint. */
 @Remote
 async request(request:Request):Promise<unknown>{
  await this.ready;
  if(this.stopped)throw new Error('whale-trail: disposed');
  const r=requestSchema.parse(request);
  if(r.type==='sprite')return loadSprite(r.digest);
  if(r.type==='partner'){
   if(r.profile!==this.engine.options.profileId)throw Error('Whale Trail profile changed');
   return this.partner.request(r.action,r.options,r.focusMinutes);
  }
  if(this.writeError)throw new Error('鲸迹本机账本读取异常，请重启 Harness 后再试。');
  if(!this.historyErrors&&['snapshot','aquarium-status','sync-journal'].includes(r.type))this.checkpoints.schedule();
  switch(r.type){
   case 'review-year':{
    if(r.profile!==this.engine.options.profileId)throw Error('Whale Trail profile changed');
    if(this.engine.revealPersona(r.year)&&!this.historyErrors)this.checkpoints.schedule();
    break;
   }
   case 'year-letter':{
    if(r.profile!==this.engine.options.profileId)throw Error('Whale Trail profile changed');
    const y=this.engine.view().years.find(item=>item.year===r.year);
    if(!y)return null;
    return r.ticket?this.letters.compose(y,r.english,r.ticket):this.letters.preview(y,r.english);
   }
   case 'year-spend':{
    if(r.profile!==this.engine.options.profileId)throw Error('Whale Trail profile changed');
    return this.annual.read(r.year,this.engine.annualUsage(r.year));
   }
   case 'badge-art':return this.artwork(r.ids);
   case 'aquarium-status':return this.engine.aquariumStatus();
   case 'set-aquarium':{
    const preferences=this.engine.setPreferences({aquarium:r.aquarium},r.equipped);
    const view=this.engine.view();
    this.partner.progress(view.metrics.days,view.earned.length,settledFish(preferences.aquarium));
    return {preferences,partner:this.partner.status(),...this.engine.aquariumStatus()};
   }
   case 'buy-item':this.engine.buyItem(r.itemId,r.equipped);break;
   case 'equip-item':this.engine.equipItem(r.itemId,r.equipped);break;
   case 'snapshot':break;
   case 'preferences':this.engine.setPreferences(r.preferences);break;
   case 'preview-aquarium':this.aquariumPreview.save(r.aquarium);break;
   case 'list-backups':case 'inspect-local':case 'restore-local':case 'sync-journal':{
    if(r.profile!==this.engine.options.profileId)throw Error('Whale Trail profile changed');
    try{
     if(r.type==='list-backups')return {entries:this.checkpoints.list(),failed:this.checkpoints.failed};
     if(r.type==='sync-journal')return {journal:this.engine.recordSightings(r.observations)};
     const text=this.checkpoints.read(r.id);
     if(r.type==='inspect-local')return {preview:this.engine.inspect(text)};
     this.restore(text,r.stamp);
    }catch(error){throw backupFailure(error);}
    break;
   }
   case 'backup':case 'inspect':case 'restore':{
    try{
     if(r.type==='backup')return {type:'backup',text:this.engine.verifiedExport()};
     if(r.type==='inspect')return {type:'preview',preview:this.engine.inspect(r.text)};
     this.restore(r.text,r.stamp);
    }catch(error){throw backupFailure(error);}
    break;
   }
  }
  return {type:'view',data:this.snapshot()};
 }
}
/** Standard external plugin entry; all registrations belong to its Cordis fiber. */
export function apply(ctx:Context,config:Config):void{new WhaleTrail(ctx as HostContext,config);}
