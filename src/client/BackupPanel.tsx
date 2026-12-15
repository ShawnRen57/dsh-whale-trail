import {useEffect,useRef,useState} from 'react';
import {DECOR} from '../aquarium.ts';
import type {Checkpoint} from '../backup-store.ts';
import type {MergePreview} from '../engine.ts';
import {frameItems} from '../frames.ts';
import {partnerItems} from '../partner-catalog.ts';
import {SHOP_ITEMS} from '../shop-catalog.ts';
import {SYMBIOSIS} from '../symbiosis.ts';
import type {Api,Snapshot} from './BadgeDialog.tsx';
import {badgeName} from './badge-names.ts';
import {fieldGuide} from './field-guide.ts';
import {dailyLife,wonders} from './journal.ts';
import type {Copy} from './locales.ts';
import {festivals} from './seasons.ts';

const products=new Map([...SHOP_ITEMS,...partnerItems,...frameItems].map(item=>[item.id,item]));
const labels=new Map(DECOR.map(f=>[f.id,f.name]));
function sceneName(id:string,en:boolean){
 const fact=SYMBIOSIS.find(f=>f.id===id);
 if(fact)return en?fact.enName:fact.name;
 const memory=[...wonders,...dailyLife].find(o=>o.id===id);
 if(memory)return memory.title[en?1:0];
 const [,kind,year]=id.split(':');
 const festival=festivals[kind as keyof typeof festivals];
 return festival?year+' · '+festival[en?1:0]:id;
}
function errorText(error:unknown,en:boolean){
 const detail=error instanceof Error?error.message:'';
 if(!en&&/^(备份|两台设备|同一条|鲸迹本机|无法完成备份|同一笔海洋)/.test(detail))return detail;
 if(en){
  if(detail.includes('过期'))return 'This preview is out of date. Preview your backup again.';
  if(detail.includes('校验和'))return 'Checksum mismatch. Please export the backup again.';
  if(detail.includes('档案'))return 'Check the profile, time zone and version on both devices.';
  if(detail.includes('50 MiB'))return 'The file exceeds the 50 MiB limit.';
  if(detail.includes('冲突')||detail.includes('两台设备'))return 'The two histories conflict. Nothing was merged.';
 }
 return en?'Could not process this backup. Keep the original file and try again.':'无法完成备份操作，请保留原文件后重试。';
}
function download(text:string){
 const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
 const link=document.createElement('a');
 link.href=url;link.download='whale-trail-'+new Date().toISOString().slice(0,10)+'.dshbadge';
 link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
interface Props {data:Snapshot;api:Api;copy:Copy;onChange:(data:Snapshot)=>void}
function Differences({data,p,copy}:{data:Snapshot;p:MergePreview;copy:Copy}){
 const en=copy.title!=='我的徽章';
 const t=(cn:string,enText:string)=>en?enText:cn;
 const metrics:[string,number?,number?][]=[
  [t('徽章','Badges'),p.earnedBefore,p.earnedAfter],
  [t('使用天数','Active days'),p.daysBefore,p.daysAfter],
  [t('对话轮次','Rounds'),p.dialoguesBefore,p.dialoguesAfter],
  [t('金币','Coins'),p.balanceBefore,p.balanceAfter],
  [t('已购物品','Owned items'),p.ownedBefore,p.ownedAfter],
  [t('安家生物','Residents'),p.settledBefore,p.settledAfter],
  [t('手册记录','Observations'),p.observationsBefore?.total,p.observationsAfter?.total],
  [t('共栖','Encounters'),p.observationsBefore?.symbiosis,p.observationsAfter?.symbiosis],
  [t('海洋奇观','Wonders'),p.observationsBefore?.wonders,p.observationsAfter?.wonders]
 ];
 const additions:[string,string[]|undefined,(id:string)=>string][]=[
  [t('新增徽章','New badges'),p.addedBadges,id=>{
    const badge=data.unearned.find(b=>b.id===id);
    return badgeName(badge??{id,name:id},en);
  }],
  [t('新增物品','New items'),p.addedItems,id=>{
   const product=products.get(id);
   return (en?product?.enName:product?.name)||id;
  }],
  [t('新增安家','New residents'),p.addedSpecies,id=>(en?fieldGuide(id)?.[0]:labels.get(id))||id],
  [t('新增发现','New discoveries'),p.addedObservations,id=>sceneName(id,en)]
 ];
 return <>
  <p>{p.legacy?copy.legacyMergeHint:copy.mergeHint}</p>
  <dl>{metrics.map(([label,a,b])=>a===undefined||b===undefined?null:
   <div key={label}><dt>{label}</dt><dd>{a.toLocaleString()} → <b data-changed={a!==b}>{b.toLocaleString()}</b></dd></div>)}</dl>
  <p>{copy.mergeFacts} {p.newFacts} · {copy.mergeDuplicates} {p.duplicateFacts} · {copy.mergeEnriched} {p.enrichedFacts}
   {!!p.earlierDates&&' · '+t('更新首见日期','Earlier first sightings')+' '+p.earlierDates}</p>
  {additions.map(([label,ids,name])=>ids?.length?<details key={label}>
   <summary>{label} · {ids.length}</summary><p>{ids.map(name).join(en?', ':'、')}</p>
  </details>:null)}
  {p.retainedLayout!==undefined&&<p>{p.retainedLayout?t('保留本机展示名单和布景预设。','Your current display and saved scenes stay on this device.'):
    t('本机尚未保存布景，使用备份中的有效偏好。','No local layout saved. Eligible layout preferences will be imported.')}</p>}
  {p.balanceAfter<p.balanceBefore&&<p className="wt-backup-alert">{t('两端消费会一并结算，合并后的金币将减少。','Merging purchases from both devices will reduce your balance.')}</p>}
 </>;
}

export function BackupPanel({data,api,copy,onChange}:Props){
 const en=copy.title!=='我的徽章';
 const t=(cn:string,enText:string)=>en?enText:cn;
 const [pending,setPending]=useState<({text:string}|{profile:string;id:string})&{preview:MergePreview}>();
 const [points,setPoints]=useState<Checkpoint[]>();
 const [failed,markFailed]=useState(false);
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState('');
 const upload=useRef<HTMLInputElement>(null),alive=useRef(true),preview=useRef<HTMLElement>(null);
 const profile=data.profileId;
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 useEffect(()=>{if(pending)preview.current?.focus();},[pending]);
 async function action(run:()=>Promise<void>){
  if(busy)return;
  setBusy(true);setNotice('');
  try{await run();}catch(error){if(alive.current)setNotice(errorText(error,en));}
  finally{if(alive.current)setBusy(false);}
 }
 const inspect=async(text:string)=>{
   const result=await api.inspect(text);
   if(alive.current)setPending({text,preview:result});
 };
 const stamp=(at:number)=>new Intl.DateTimeFormat(en?'en-GB':'zh-CN',{dateStyle:'medium',timeStyle:'short',timeZone:data.timezone}).format(at);
 return <section className="wt-backups" aria-label={t('备份与迁移','Backup and migration')}>
  <div className="wt-tools">
   <button disabled={busy} onClick={()=>void action(async()=>{
     download(await api.backup());if(alive.current)setNotice(copy.saved);
   })}>{copy.backup}</button>
   <button disabled={busy} onClick={()=>upload.current?.click()}>{copy.restore}</button>
   <input type="file" accept=".dshbadge" ref={upload} hidden onChange={e=>{
     const file=e.target.files?.[0];e.target.value='';
     if(file)void action(async()=>{
       setPending(undefined);
       if(file.size>50*1024*1024)throw new Error('备份超过 50 MiB，未导入。');
       await inspect(await file.text());
     });
   }}/>
   {profile&&data.backupInfo&&api.listBackups&&api.inspectLocal&&api.restoreLocal&&<button disabled={busy} aria-expanded={!!points} onClick={()=>void action(async()=>{
    if(points){setPoints(undefined);return;}
    const info=await api.listBackups!(profile);
    if(alive.current){setPoints(info.entries);markFailed(info.failed);}
   })}>{t('本机备份','Local backups')}</button>}
  </div>
  {points&&profile&&<section className="wt-checkpoints">
    <p>{t('每天首次使用后自动备份，保留最近 7 份。每次合并前另存一份。选择备份只会预览，确认后合并，不覆盖已有进度。','Up to seven daily backups are kept. An extra copy is saved before each merge. Previewing does not change progress.')}</p>
    {!points.length&&<p>{t('暂无备份。首次打开后稍等片刻，再展开查看。','No backups yet. Reopen this list shortly after the first launch.')}</p>}
    {points.map(point=><div key={point.id}>
      <span>{point.kind==='daily'?t('自动备份','Daily'):t('合并前','Before merge')} · {stamp(point.at)}</span>
      <button disabled={busy} onClick={()=>void action(async()=>{
        setPending(undefined);
        const result=await api.inspectLocal!(profile,point.id);
        if(alive.current)setPending({profile,id:point.id,preview:result});
      })}>{t('预览合并','Preview merge')}</button>
    </div>)}
  </section>}
  {pending&&<section className="wt-merge-preview" ref={preview} tabIndex={-1} role="region" aria-label={copy.mergeTitle}>
    <h3>{copy.mergeTitle}</h3>
    <Differences data={data} p={pending.preview} copy={copy}/>
    <div><button disabled={busy} onClick={()=>setPending(undefined)}>{copy.mergeCancel}</button>
     <button disabled={busy} onClick={()=>void action(async()=>{
       const next='id' in pending
        ? await api.restoreLocal!(pending.profile,pending.id,pending.preview.stamp)
        : await api.restore(pending.text,pending.preview.stamp);
       if(alive.current){onChange(next);setPending(undefined);setPoints(undefined);setNotice(copy.restored);}
     })}>{copy.mergeConfirm}</button></div>
  </section>}
  {points&&data.backupInfo?.incomplete&&<p>{t('本次历史读取不完整，暂缓生成自动备份。','Automatic backups are paused because some history could not be read.')}</p>}
  {(points?failed:data.backupInfo?.failed)&&<p className="wt-backup-alert">{t('自动备份未成功，请检查可用磁盘空间和文件权限。','Automatic backup failed. Check free space and permissions.')}</p>}
  {busy||notice?<p role="status">{busy?t('正在处理备份…','Processing backup…'):notice}</p>:null}
  <p className="wt-backup-hint">{copy.backupHint}</p>
 </section>;
}
