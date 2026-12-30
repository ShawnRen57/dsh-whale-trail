import type {Verse} from '../year-tide.ts';
import {useState,useEffect,useLayoutEffect,useRef} from 'react';
import {recordCanvas,downloadCapture,encodePng,recordingAvailable} from './ocean-capture.ts';
import {taskName,type YearSpend} from '../year-spend.ts';
import {stampSheet,yearPrint} from './year-poster.ts';
import {themes,type Story} from './year-story.ts';
import type {Api,Snapshot} from './BadgeDialog.tsx';

type Print=Awaited<ReturnType<typeof yearPrint>>;
type ShareFields={tokens:boolean;names:boolean;seal:boolean};
const shareKey=(profile:string)=>'whale-trail.share.v1.'+encodeURIComponent(profile);
// Keep visibility flags across chapters and store only those flags locally.
// Missing fields in an existing preference are interpreted as private.
function readFields(profile:string):ShareFields{
 try{
  const raw=window.localStorage.getItem(shareKey(profile));
  if(raw===null)return {tokens:true,names:false,seal:true};
  const fields=JSON.parse(raw);
  return {tokens:fields.tokens===true,names:false,seal:fields.seal===true};
 }catch{return {tokens:false,names:false,seal:false};}
}
export function useShareFields(profile:string,year?:number){
 const scope=JSON.stringify([profile,year]);
 const [saved,save]=useState(()=>({scope,fields:readFields(profile)}));
 useLayoutEffect(()=>{save(current=>current.scope===scope?current:{scope,fields:readFields(profile)});},[scope,profile]);
 const fields=saved.scope===scope?saved.fields:readFields(profile);
 function update(change:Partial<ShareFields>){
  const next={...fields,...change};
  save({scope,fields:next});
  try{window.localStorage.setItem(shareKey(profile),JSON.stringify({tokens:next.tokens,seal:next.seal}));}catch{/* Keep the current draft even without storage. */}
 }
 return {fields,update};
}
export function YearShare({s,data,api,spend,retry,sharing,ai}:{ai?:Verse;s:Story;data:Snapshot;api:Api;spend?:YearSpend|null;retry:()=>void;sharing:ReturnType<typeof useShareFields>}){
 const {y,en,t}=s;
 const [character,portray]=useState(true);
 const [theme,setTheme]=useState(0);
 const [verse,includeVerse]=useState(true);
 const {fields:{tokens,names,seal},update}=sharing;
 const mount=useRef<HTMLDivElement>(null),recording=useRef<AbortController|null>(null);
 const [print,setPrint]=useState<Print>(),[status,setStatus]=useState(''),[progress,setProgress]=useState<number>();
 const [large,zoom]=useState(false);
 const busy=progress!=null;
 const [plates,setPlates]=useState<HTMLCanvasElement[]|null>();
 const [tryArt,refetch]=useState(0);
 const hideNames=!tokens||!names;
 const showTasks=!!spend?.tasks.some(task=>task.title);
 useEffect(()=>{
  if(!seal){setPlates(undefined);return;}
  const ctrl=new AbortController();
  setPlates(undefined);
  void stampSheet(data,api,ctrl.signal).then(p=>{if(!ctrl.signal.aborted)setPlates(p);},()=>{if(!ctrl.signal.aborted)setPlates(null);});
  return ()=>ctrl.abort();
 },[data,api,tryArt,seal]);
 useLayoutEffect(()=>{
  const task=new AbortController(),el=mount.current;
  setPrint(undefined);setStatus(t('正在印制…','Printing…'));setProgress(undefined);
  if(tokens&&!spend||seal&&!plates){
   setStatus(tokens&&spend===null?t('用量明细加载失败','Usage unavailable'):seal&&plates===null?t('徽章未全部载入','Missing stamps'):t('正在整理航海记录…','Preparing your log…'));
   return;
  }
  yearPrint(s,data,theme,tokens&&spend?spend:null,!hideNames,seal&&plates?plates:[],task.signal,character,verse?(ai??s.tide.verse):null).then(p=>{
    if(task.signal.aborted)return;
    p.canvas.setAttribute('role','img');p.canvas.setAttribute('aria-label',y.year+' · '+s.name+' · '+t('年度航海护照','Year at sea'));
    el?.replaceChildren(p.canvas);setPrint(p);setStatus('');
  }).catch(()=>{if(!task.signal.aborted)setStatus(t('封面暂时无法载入，请换一款。','Could not load this cover. Try another.'));});
  return ()=>{task.abort();recording.current?.abort();el?.replaceChildren();};
 },[s,data,theme,tokens,hideNames,seal,spend,plates,character,verse,ai]);
 async function save(video:boolean){
   if(!print||recording.current)return;
   const task=new AbortController();recording.current=task;setProgress(0);setStatus('');
   try{
     const blob=video?await recordCanvas(print.canvas,print.draw,{signal:task.signal,onProgress:setProgress,fps:24}):
      await encodePng(print.canvas);
     if(task.signal.aborted)return;
     downloadCapture(blob,'Whale-Trail-'+y.year+'-'+s.code);
     setStatus(t('已发起下载。','Download started.'));
   }catch{if(!task.signal.aborted)setStatus(t('导出中断，请保持窗口可见或改存 PNG。','Keep the window visible or save a PNG.'));}
   finally{
     if(recording.current===task){
       recording.current=null;
       if(print.canvas.isConnected){if(video)print.draw();setProgress(undefined);}
     }
   }
 }
 const options=[...themes.map(theme=>theme.name[+en]),t('我的鱼缸','My tank')];
 return <div className={'wt-print'+(large?' wt-enlarged':'')}>
  <button type="button" className="wt-printview" style={!large?{maxWidth:print?Math.min(270,415*print.canvas.width/print.canvas.height):193}:undefined} aria-label={large?t('缩小','Zoom out'):t('放大预览','Zoom in')} aria-expanded={large} onClick={()=>zoom(!large)}>
   <div ref={mount}/>{!print&&<span>{status}</span>}<small>{large?'−':'＋'}</small>
  </button>
  <div className="wt-print-controls">
   <small className="wt-code">08　/　PRINT STUDIO</small>
   <h2>{t('把这一年带回家','Take your year home')}</h2>
   <div className="wt-papers">{options.map((name,i)=><button key={i} disabled={busy} aria-pressed={theme===i} onClick={()=>setTheme(i)}>
    <span style={{backgroundImage:themes[i]?'url("'+themes[i].url+'")':undefined}}>{i===4?'≈':''}</span>{name}</button>)}</div>
   {s.code!=='00'&&<div className="wt-print-portrait" role="group" aria-label={t('海报上的鲸鱼娘','Keeper on the poster')}>
    <button type="button" disabled={busy} aria-pressed={character} onClick={()=>portray(true)}>{s.code} · {t('人格形象','Type look')}</button>
    <button type="button" disabled={busy} aria-pressed={!character} onClick={()=>portray(false)}>{t('日常装扮','Daily look')}</button>
   </div>}
   <div className="wt-print-options">
   <label><input type="checkbox" checked={tokens} disabled={busy} onChange={e=>update({tokens:e.target.checked,names:false})}/>{t('用量与估算费用','Usage & cost')}</label>
   {tokens&&showTasks&&<label><input type="checkbox" checked={names} disabled={busy} onChange={e=>update({names:e.target.checked})}/>{t('显示任务名称','Show task names')}</label>}
   <label><input type="checkbox" checked={verse} disabled={busy} onChange={e=>includeVerse(e.target.checked)}/>{t('年度来信','Letter')}{ai?' · AI':''}</label>
   {data.earned.length>0&&<label><input type="checkbox" checked={seal} disabled={busy} onChange={e=>update({seal:e.target.checked})}/>{t('全部徽章','All badges')+' ('+data.earned.length+')'}</label>}
   </div>
   <div className="wt-share-scope" data-named={!hideNames&&showTasks} aria-live="polite">
    {!hideNames&&showTasks?<details>
      <summary>{t('含真实会话标题，点此核对','Includes real task names · Check titles')}</summary>
      <ol>{spend?.tasks.map((task,i)=><li key={i} dir="auto">{taskName(task,i,en)}</li>)}</ol>
      <span>{t('取消「显示任务名称」可改用编号。','Uncheck “Show task names” to use numbers.')}</span>
    </details>:tokens&&showTasks?t('已用任务编号代替会话标题。','Task numbers replace real titles.'):t('本机生成，不含会话正文或个人薪资。','Made locally without chat body or pay details.')}
    {seal&&data.earned.some(b=>b.family==='hidden')?t('含已获得的隐藏徽章。',' Includes earned secret stamps.'):''}
   </div>
   {(seal&&plates===null||tokens&&spend===null)&&<button onClick={()=>{if(seal&&!plates)refetch(n=>n+1);if(tokens&&!spend)retry();}}>{t('重试','Retry')}</button>}
   <div className="wt-print-actions"><button className="wt-go" disabled={!print||busy} onClick={()=>void save(false)}>{t('保存长图','Save PNG')} ↓</button>
   {busy?<button onClick={()=>recording.current?.abort()}>{Math.floor(progress*100)}% · {t('取消','Cancel')}</button>:recordingAvailable()&&<button disabled={!print} onClick={()=>void save(true)}>{t('导出 12 秒短片','12 s video')} ↗</button>}</div>
   <small role="status">{status||(print?'PNG　/　1440 × '+print.canvas.height:'')}</small>
  </div>
 </div>;
}
