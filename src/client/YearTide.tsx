import {useState} from 'react';
import type {Api} from './BadgeDialog.tsx';
import type {Story} from './year-story.ts';
import {themes} from './year-story.ts';
import type {LetterPreview} from '../letter-model.ts';
import {num,ratio} from '../year-insights.ts';
import type {Verse} from '../year-tide.ts';

export function DepthChapter({s}:{s:Story}){
 const {t,tide,y}=s,l=y.log!,d=l.depth,b=tide.bookends;
 const single=l.sessions-l.repeated,long=d?.fivePlus??0;
 const parts=[
  {n:single,title:t('一次问答','One exchange')},
  {n:l.repeated-long,title:t('2–4 轮','2–4 rounds')},
  {n:long,title:t('至少 5 轮','5+ rounds')}
 ];
 return <div className="wt-depth">
  <div className="wt-depth-sky" style={{backgroundImage:'linear-gradient(90deg,#051f32fc 0%,#051f32ce 46%,#051f3230),url("'+themes[1].url+'")'}}>
   <small className="wt-code">✦　04　/　DEEP DIVE</small>
   <h2>{tide.title}</h2><p>{tide.intro}</p>
  </div>
  <div className="wt-depth-body">
   {d&&l.sessions>0&&<section>
    <h3>{t('你和 AI 把问题聊到了第几轮？','How far did you take a question?')}</h3>
    <div className="wt-reefbars" aria-hidden="true">{parts.map(({n,title})=><i key={title} style={{flex:n}}/>)}</div>
    <div className="wt-reefparts">{parts.map(({n,title})=><span key={title}>{title} <strong>{num(n)}</strong></span>)}</div>
    <p>{t(num(l.sessions)+' 个会话中，'+num(d.multiDay)+' 个跨日继续。'+num(d.linked)+' 轮既有修改又有执行，'+num(d.delegated)+' 轮有协作委派。',
     num(d.multiDay)+' of '+num(l.sessions)+' threads carried over to another day. '+num(d.linked)+' rounds combined edits and execution, '+num(d.delegated)+' used delegation.')}</p>
   </section>}
   {b&&<section>
    <h3>{t('对话里，工具出现得更多了吗？','Did tools become more common?')}</h3>
    {[b.early,b.late].map((v,i)=><div className="wt-depth-period" key={i}>
     <span>{i?t('最后 ','Last '):t('最初 ','First ')}{b.size}{t(' 轮',' rounds')}</span>
     <div><i style={{width:ratio(v,b.size)}}/></div><b>{v} / {b.size}</b>
    </div>)}
    <small>{t('各有多少轮带成功的工具调用。旧记录可能缺失，不能据此判断效率。','Rounds with a verified tool call. Older data may be incomplete. This does not measure productivity.')}</small>
   </section>}
   <div className="wt-next-tip"><b>{t('下次可以试试','Try this next')}</b><span>{tide.action}</span></div>
  </div>
 </div>;
}

type LetterProps={s:Story;api:Api;profile:string;ai?:Verse;onLetter:(v?:Verse)=>void};
export function LetterChapter({s,api,profile,ai,onLetter}:LetterProps){
 const {t,tide,y,en}=s;
 const [index,pick]=useState(0);
 const [preview,set]=useState<LetterPreview>();
 const [phase,status]=useState<'idle'|'checking'|'waiting'|'failed'|'offline'>('idle');
 const verse=ai??tide.verse;
 async function prepare(){
  status('checking');
  const info=await api.previewLetter?.(profile,y.year,en).catch(()=>null);
  set(info??undefined);status(info?'idle':'offline');
 }
 async function compose(){
  if(!preview||phase==='waiting')return;
  status('waiting');
  const result=await api.composeLetter?.(profile,y.year,en,preview.ticket).catch(()=>null);
  set(undefined);
  if(result){onLetter(result);status('idle');}else status('failed');
 }
 return <div className="wt-letter">
  <div className="wt-letter-paper" style={{backgroundImage:'linear-gradient(90deg,#081731f5 0%,#081731da 36%,#08173130 87%),linear-gradient(0deg,#081731 0%,transparent 28%),url("'+themes[3].url+'")'}}>
    <small className="wt-code">✦　07　/　{y.year}　·　{ai?t('AI 创作','AI POEM'):t('本机创作','LOCAL VERSE')}</small>
    <h2>{t('写给屏幕那边的你','To you, across the glass')}</h2>
    <div className="wt-verse">{verse.lines.map((line,i)=><div key={i}>{line}</div>)}</div>
  </div>
  <div className="wt-letter-body">
   <div className="wt-letter-tags" role="group" aria-label={t('AI 年度关键词','Your AI keywords')}>
    <b>{t('AI 年度关键词','My AI year')}</b>
    {tide.keywords.map(({word},i)=><button type="button" key={word} aria-pressed={i===index} onClick={()=>pick(i)}>{word}</button>)}
   </div>
   <p aria-live="polite">{(tide.keywords[index]??tide.keywords[0]).evidence}</p>
   <div className="wt-wish"><b>{y.year+1}</b><span>{verse.wish}</span></div>
   {y.dialogues>0&&<div className="wt-letter-ask">
    {phase==='waiting'?<span role="status">{t('正在写诗，离开本页后仍可能产生用量。','Writing… Leaving this page may still incur usage.')}</span>:
     preview?<div className="wt-letter-consent">
       <b>{t('将使用 Harness 默认模型','Harness default model')} · {preview.model}</b>
       <p>{t('确认后会将以下统计和写诗要求交给该模型，可能消耗额度。不会附带对话、任务标题、档案名或用量。','Confirmation sends these counts and a poetry prompt. Charges may apply. No chats, titles, profile name or token totals.')}</p>
       <div>{preview.facts.split('\n').map(line=><span key={line}>{line}</span>)}</div>
       <button type="button" className="wt-go" onClick={()=>void compose()}>{t('发送摘要，写一首诗','Send counts & write')}</button>
       <button type="button" onClick={()=>set(undefined)}>{t('取消','Cancel')}</button>
     </div>:<>
      <button type="button" onClick={()=>void prepare()} disabled={phase==='checking'}>{ai?t('重新创作','Rewrite'):t('请 AI 写诗和寄语','Ask AI to write')} ↗</button>
      {ai&&<button type="button" onClick={()=>onLetter()}>{t('还原本机版','Use local verse')}</button>}
      <small role="status">{phase==='offline'?t('暂未找到可用的 Harness 默认模型，仍可用本机版。','Default model unavailable. The local poem is ready.'):
       phase==='failed'?t('创作未完成或摘要已变化。原稿已保留，可重新核对后再试。','No letter returned or the summary changed. Your original is safe.'):
       ai?t('仅本次回顾保留，可在分享页选用。','Kept for this review only. Optional on the poster.'):
       t('先看摘要，确认后才调用模型。','Review the facts before sending.')}</small>
     </>}
   </div>}
  </div>
 </div>;
}
