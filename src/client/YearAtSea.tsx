import {useEffect,useMemo,useRef,useState} from 'react';
import type {CSSProperties} from 'react';
import type {Api,Snapshot} from './BadgeDialog.tsx';
import type {VoyageYear} from '../voyage-year.ts';
import {dayLabel,groupNames,monthLabel,num,pad,ratio} from '../year-insights.ts';
import {albumStyle,DecorPortrait} from './DecorPortrait.tsx';
import {money,taskName,pricingNote,type YearSpend} from '../year-spend.ts';
import {outfitBadge,personaOutfit,type PersonaOutfit} from '../partner-catalog.ts';
import {DepthChapter,LetterChapter} from './YearTide.tsx';
import type {Verse} from '../year-tide.ts';
import {YearType} from './YearType.tsx';
import {YearShare,useShareFields} from './YearShare.tsx';
import {themes,yearStory,type Story} from './year-story.ts';
import {watchEnabled,toggleWatch} from './year-watch.ts';

const art=(n:number)=>({'--art':'url("'+themes[n].url+'")','--tide':themes[n].aqua,'--sun':themes[n].gold,'--deep':themes[n].ink} as CSSProperties);
const latest=(years:VoyageYear[])=>years.find(y=>y.days||y.dialogues||y.badges||y.tokens)??years[0];
export function ReviewLink({years,english,open}:{years:VoyageYear[];english:boolean;open:()=>void}) {
 const recent=latest(years);
 return recent?<button className="wt-pass" style={art(0)} type="button" onClick={open}>
   <small className="wt-code">✦　WHALE TRAIL　/　{recent.year}</small>
   <strong>{english?'My year at sea':'年度航海回顾'}</strong>
   <span>{english?'Open my passport':'翻开我的航海护照'}　→</span>
 </button>:null;
}

function Metrics({list}:{list:[string,string|number][]}){
 return <div className="wt-almanac">{list.map(([label,n])=><div key={label}><b>{typeof n==='number'?num(n):n}</b><span>{label}</span></div>)}</div>;
}
function Tide({s}:{s:Story}){
 const {t,y,en,peakIndex}=s,l=y.log!;
 const [month,pick]=useState(l.busiestMonth),[guess,choose]=useState(-1);
 const peak=pad(peakIndex)+':00 – '+pad(peakIndex+1)+':00';
 const max=Math.max(1,...l.monthlyRounds);
 const hours=[t('凌晨','00–06'),t('上午','06–12'),t('下午','12–18'),t('晚上','18–24')];
 return <>
  {y.dialogues>0&&<div className="wt-quiz">
    {guess<0?<><strong>{t('猜猜，对话轮次最多的一小时在哪个时段？','Guess your busiest hour’s time slot.')}</strong>
    <div>{hours.map((h,i)=><button key={h} onClick={()=>choose(i)}>{h}</button>)}<button onClick={()=>choose(4)}>{t('揭晓','Reveal')}</button></div></>:
    <span role="status"><b>{guess===4?'✦ ':guess===Math.floor(peakIndex/6)?t('猜中了！ ','Exactly! '):t('意外吗？ ','Surprised? ')}</b>
    {t('高峰是 '+peak+'，这一小时累计完成 '+num(l.hours[peakIndex])+' 轮。',peak+' was a peak hour with '+num(l.hours[peakIndex])+' rounds.')}</span>}
  </div>}
  <div className="wt-months">{l.monthlyRounds.map((v,i)=><button key={i} aria-label={monthLabel(i,en)+' · '+num(v)+t(' 轮',' rounds')} aria-pressed={i===month} onClick={()=>pick(i)}>
   <i style={{height:Math.round(52*v/max)+3}}/>{pad(i+1)}</button>)}</div>
  <p aria-live="polite"><b>{monthLabel(month,en)}</b>　{y.monthly[month]+t(' 天出航',' active days')} · {num(l.monthlyRounds[month])+t(' 轮对话',' rounds')} · {num(l.monthTools[month])+t(' 次工具调用',' tool calls')}</p>
  <p>{l.topDate?dayLabel(l.topDate)+t(' 是你最忙的一天，完成了 ',' was your busiest day with ')+num(l.topDayRounds)+t(' 轮。最长连续使用 ',' rounds. Best streak of '):t('最长连续使用 ','Best streak of ')}{y.bestStreak+t(' 天。',' days.')}</p>
 </>;
}
function Workshop({s,spend,retry}:{s:Story;spend?:YearSpend|null;retry:()=>void}){
 const [usage,set]=useState(true);
 const {t,en,y,groups}=s,l=y.log!;
 return <>
  <div className="wt-work-switch">
   <button aria-pressed={usage} onClick={()=>set(true)}>{t('用量与任务','Usage & tasks')}</button>
   <button aria-pressed={!usage} onClick={()=>set(false)}>{t('工具偏好','Tool mix')}</button>
  </div>
  {usage?<div className="wt-work-statement">
   <div className="wt-work-totals"><span>{y.year} {t('年累计 Token','tokens')}<strong>{num(y.tokens)}</strong></span>
   <span>{t('估算费用 · 人民币','Estimated CNY')}<strong>{spend?money(spend.yuan):'—'}</strong></span></div>
   {spend===undefined?<p role="status">{t('正在按会话汇总本年用量…','Grouping usage by task…')}</p>:!spend?<button onClick={retry}>{t('重新读取年度明细','Retry breakdown')}</button>:<>
    {spend.tasks.length>0&&<><div className="wt-work-sub"><b>{t('Token 消耗最多的任务','Top tasks by token usage')}</b><span>{t('占本年记录','Share of year')}</span></div>
     {spend.tasks.map((task,i)=><div className="wt-work-row" key={i}><b>{pad(i+1)}</b>
     <span title={taskName(task,i,en)}>{taskName(task,i,en)}</span><strong>{num(task.tokens)}</strong><small>{ratio(task.tokens,y.tokens)}</small></div>)}</>}
    {y.tokens>0&&spend.tasks.length>0&&<p className="wt-load-share">{t('前 '+spend.tasks.length+' 个任务用了全年已记录 Token 的 ','Top '+spend.tasks.length+' tasks used ')}<b>{ratio(spend.tasks.reduce((sum,a)=>sum+a.tokens,0),y.tokens)}</b>{t('。',' of recorded tokens.')}</p>}
    <details><summary>{t('折算依据与统计范围','Rates & coverage')}{l.missingUsage?t(' · 有用量缺失',' · partial history'):''}</summary>
     <div>{pricingNote(spend,en)}{t('。按北京时间的峰谷分时和输入、缓存、输出用量折算。仅供参考，实际扣费以账单为准。',' · Based on Beijing time, input, cache and output rates. Your actual bill may differ.')}</div>
     <div>{t('每个主会话为一个任务，包含子 Agent 的已记录用量。取最新会话标题，无标题则以编号显示。','Each task is a thread, including its subagents. Missing titles use task numbers.')}</div>
     {!!spend.assumedSplit&&<div>{num(spend.assumedSplit)} Token{t(' 缺少完整分项。',' lack a complete breakdown.')}</div>}
     {!!spend.assumedModel&&<div>{num(spend.assumedModel)} Token{t(' 缺少可识别的模型。',' have no recognized model.')}</div>}
    </details>
   </>}
  </div>:<>
  <Metrics list={[[t('使用过的工具种类','Different tools'),l.toolKinds],[t('有成功调用的对话','Rounds with tools'),ratio(l.toolRounds,y.dialogues)],[t('单轮调用峰值','Most calls in a round'),l.longestChain]]}/>
  {l.tools>0?<div className="wt-toolbox">{groups.map((g,i)=>l.groups[g]>0&&<div key={g}><span>{groupNames[g][+en]}</span>
   <div><i style={{width:ratio(l.groups[g],l.groups[groups[0]]),background:i===0?'var(--sun)':undefined}}/></div><b>{num(l.groups[g])}　{ratio(l.groups[g],l.tools)}</b></div>)}</div>:
   <p>{t('没有可核实的成功调用。仅统计能与完整对话匹配的成功结果，部分旧记录可能缺失。','No verified calls. Only successful results linked to complete rounds count. Older history may be incomplete.')}</p>}
  <p>{t('你在 '+num(l.repeated)+' 个会话里继续追问。同一会话最多聊了 '+num(l.maxRounds)+' 轮。','You followed up in '+num(l.repeated)+' threads. Your longest thread took '+num(l.maxRounds)+' rounds.')}</p>
  <small>{t('记录用量','Recorded usage')}　{num(y.tokens)} Token{l.missingUsage?t(' · 部分记录无用量',' · some usage missing'):''}</small></>}
 </>;
}
function Discoveries({s,profile}:{s:Story;profile:string}){
 const {t,watch,y,collection:c,hasInventory}=s;
 const [enabled,set]=useState(()=>watchEnabled(profile));
 return <>
  <div className="wt-inventory-strip" style={albumStyle}>
    <div><DecorPortrait id="c1-clownfish"/><span>{t('累计解锁生物','Species unlocked')} <b>{c.fish}</b>{c.yearFish!=null&&<small>{y.year}　+{c.yearFish}</small>}</span></div>
    <div><DecorPortrait id="c2-coral"/><span>{t('累计解锁装饰','Decor unlocked')} <b>{hasInventory?c.decor:'—'}</b>{c.yearDecor!=null&&<small>{y.year}　+{c.yearDecor}</small>}</span></div>
  </div>
  <div className="wt-discovery" style={albumStyle}>
   <DecorPortrait id={s.fish??'c1-whale'}/>
   <div><strong>{s.friend?(s.tie?t('并列最久 · ','Tied · '):t('陪伴最久 · ','Longest companion · '))+s.friend:t('鱼缸里的陪伴时光','Time with your aquarium')}</strong>
   <p>{watch.total?t('在这台设备，鱼缸陪伴了你 '+s.duration+'。','Tank in focus for '+s.duration+' on this device.'):t('从 v4 起，在本机记录新对话页前台展示的时长。','Foreground tank time starts with v4 on this device.')}</p>
   {s.favourite&&<p>{t('常用布景','Favourite scene')} · {s.favourite}</p>}{s.repeated&&<p>{t('共栖重播','Replayed')} · {s.repeated}</p>}</div>
  </div>
  <div className="wt-memories">{s.milestones.map(({date,text},i)=><div key={i}><b>{dayLabel(date)}</b>　{text}</div>)}</div>
  <label><input type="checkbox" checked={enabled} onChange={()=>set(toggleWatch(profile,!enabled))}/>{t('在本机统计水族馆陪伴与重播','Keep time and replay counts on this device')}</label>
 </>;
}
const names=[['启航','Departure'],['潮汐','Rhythm'],['工坊','Tools'],['深潜','Deep dive'],['相遇','Discoveries'],['人格','Type'],['来信','Letter'],['分享','Share']];
type Props={data:Snapshot;api:Api;english:boolean;back:()=>void;reviewYear:NonNullable<Api['reviewYear']>;wardrobe:(item:PersonaOutfit)=>void};
export function YearAtSea({data,api,english:en,back,reviewYear,wardrobe}:Props){
 const years=data.years??[];
 const [year,change]=useState(()=>latest(years)?.year),[page,go]=useState(0);
 const y=years.find(item=>item.year===year)??latest(years);
 const s=useMemo(()=>y?.log?yearStory(data,y,en):undefined,[data,y,en]);
 const badge=s&&s.code!=='00'?outfitBadge(personaOutfit(s.code)):undefined;
 const needsAward=badge&&data.unearned.some(b=>b.id===badge);
 const [issue,failed]=useState<string>(),[attemptAward,recheck]=useState(0);
 const profile=data.profileId??'personal';
 // Only the actual year can be reviewed. The gallery never sends its selection.
 useEffect(()=>{
   if(!badge||!needsAward||!y||!api.reviewYear)return;
   let active=true;
   failed(undefined);
   void reviewYear(profile,y.year).then(next=>{
     if(active&&!next.earned.some(b=>b.id===badge))failed(badge);
   },()=>{if(active)failed(badge);});
   return ()=>{active=false;};
 },[api,reviewYear,profile,y?.year,badge,needsAward,attemptAward]);
 const sharing=useShareFields(profile,y?.year);
 const [letter,setLetter]=useState<{key:string;value:Verse}>();
 const stamp=JSON.stringify([profile,y?.year,en,y?.dialogues,y?.days,y?.log?.tools]);
 const ai=letter?.key===stamp?letter.value:undefined;
 const preparing=!!(needsAward&&api.reviewYear&&issue!==badge);
 const wantSpend=page===2||page===7&&sharing.fields.tokens&&!preparing;
 const [entry,setEntry]=useState<{source:VoyageYear;profile:string;value:YearSpend|null}>();
 const spend=entry?.profile===profile&&entry.source===y?entry.value:undefined;
 const root=useRef<HTMLElement>(null);
 // Defer the ledger scan until a chapter needs costs. Never store task names outside this review.
 useEffect(()=>{
   if(!y?.log||!wantSpend||spend!==undefined)return;
   let alive=true;
   const fail=()=>{if(alive)setEntry({source:y,profile,value:null});};
   if(!api.yearSpend){fail();return;}
   void api.yearSpend(profile,y.year).then(out=>{
    if(!alive)return;
    if(!out||out.year!==y.year||out.tokens!==y.tokens){fail();return;}
    setEntry({source:y,profile,value:out});
   },fail);
   return ()=>{alive=false;};
 },[y,api,profile,wantSpend,spend]);
 const refreshUsage=()=>setEntry(undefined);
 useEffect(()=>{const el=root.current?.closest('.wt-scroll');if(el){el.scrollTop=0;root.current?.focus({preventScroll:true});}},[year,page]);
 const t=(cn:string,us:string)=>en?us:cn;
 const active=!!y&&(y.days||y.dialogues||y.badges||y.tokens);
 const theme=[0,1,3,1,2,0,3,0][page];
 const log=y?.log;
 const headings=[
  [t('那天，你启航了','Your first tide'),dayLabel(y?.firstDay),t('这一年首次使用 Harness','First active day of the year')],
  [t('你的工作节奏','Your rhythm'),log&&y.dialogues?monthLabel(log.busiestMonth,en):'—',t('对话最密集的月份','Most rounds in a month')],
  [t('你的 Agent 工坊','Your agent workshop'),num(log?.tools??0),t('成功的工具调用','Verified tool calls')],
  [],
  [t('一路遇见的风景','Life below deck'),num(y?.badges??0),t('枚新徽章','New stamps')]
 ];
 const titles=[t('翻开护照','Begin'),t('走进工坊','Visit workshop'),t('看看协作深度','Dive deeper'),t('潜入海底','Go diving'),t('揭晓人格','Reveal type'),t('拆开来信','Read my letter'),t('制作海报','Make a poster'),t('重新启航','Replay')];
 return <section className="wt-year" tabIndex={-1} ref={root} aria-label={t('年度航海回顾','My year at sea')} style={art(theme)} onKeyDown={e=>{
   if((e.target as HTMLElement).matches('input,select')||e.altKey||e.metaKey)return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();go(p=>Math.min(names.length-1,Math.max(0,p+(e.key==='ArrowRight'?1:-1))));}
 }}>
 <div className="wt-year-top"><button onClick={back}>‹　{t('我的徽章','Badges')}</button>
  <div>{years.map(item=><button key={item.year} onClick={()=>{change(item.year);go(0);}} aria-pressed={item===y}>{item.year}</button>)}</div>
  {active&&s?<button onClick={()=>go(page===7?6:7)}>{page===7?t('查看来信','My letter'):t('制作海报','Poster')} ↗</button>:null}
 </div>
 {!active||!s?<p>{active?t('请重新启动 Harness 载入新版年度统计。','Restart Harness to load the new yearly statistics.'):t('首次出航后，这一页会自动点亮。','Your log will light up after your first voyage.')}</p>:
 <div className="wt-folio">
  {needsAward&&issue===badge&&<button type="button" className="wt-award-retry" onClick={()=>recheck(n=>n+1)}>{t('年度徽章未能载入，点此重试','Annual badge unavailable. Retry')}</button>}
  <div key={y.year+'-'+page} className="wt-leaf">
   {(page<3||page===4)&&<div className="wt-cover" aria-live="polite" data-page={page}>
    <small className="wt-code">✦　{y.year}　 /　{pad(page+1)}　{names[page][1].toUpperCase()}</small>
    <div><span>{headings[page][0]}</span><h2>{headings[page][1]}</h2><p>{headings[page][2]}</p></div>
   </div>}
   {page===3?<DepthChapter s={s}/>:page===6?<LetterChapter s={s} api={api} profile={profile} ai={ai} onLetter={value=>setLetter(value?{key:stamp,value}:undefined)}/>:page===5?<YearType s={s} data={data} api={api} wardrobe={wardrobe}/>:page<5?<div className="wt-leaf-body">
   {page===0&&<>
    <Metrics list={[[t('累计出航天数','Days at sea'),y.days],[t('活跃会话数','Active threads'),log!.sessions],[t('与 Agent 对话轮次','Agent rounds'),y.dialogues]]}/>
    <p>{log!.crossDays>1?t('有一个会话，你在 '+log!.crossDays+' 个不同的日子里回去接着聊。','One thread brought you back on '+log!.crossDays+' different days.'):t('从第一轮问答，到最后一次追问，这一年留下了怎样的航迹？','What stories are hidden between your first question and last follow-up?')}</p>
    <div className="wt-entry-keywords">{s.tide.keywords.map(k=><button key={k.word} type="button" title={k.evidence} onClick={()=>go(6)}>{k.word} ↗</button>)}</div>
    <small>{t('根据本机记录生成 · 完整的一来一回计一轮','Based on local records · one complete exchange per round')}</small>
   </>}
   {page===1&&<Tide s={s}/>}
   {page===2&&<Workshop s={s} spend={spend} retry={refreshUsage}/>}
   {page===4&&<Discoveries s={s} profile={data.profileId??'personal'}/>}
   </div>:preparing?<p role="status">{t('正在整理年度徽章…','Preparing your badge…')}</p>:<YearShare ai={ai} sharing={sharing} s={s} api={api} data={data} spend={spend} retry={refreshUsage}/>}
  </div>
  <div className="wt-turn">
   <button onClick={()=>page===0?back():go(page-1)}>← {page===0?t('返回','Back'):t('上一页','Prev')}</button>
   <div>{names.map(([cn,us],i)=><button key={us} title={t(cn,us)} aria-label={t(cn,us)} aria-current={page===i?'step':undefined} onClick={()=>go(i)}/>)}</div>
   <button className="wt-go" onClick={()=>go((page+1)%names.length)}>{titles[page]} →</button>
  </div>
 </div>}
 </section>;
}
