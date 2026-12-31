import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import type {PartnerCall,PartnerStatus} from '../partner.ts';
import type {Outcome,WorkSnapshot} from '../work-log.ts';
import {quiet} from '../partner-reminders.ts';
import {readPartnerStatus,usePartner} from './partner-store.ts';
import {useMeeting,meetingActive} from './meeting.ts';
import {bindInbox,liveTasks,useLivePort} from './PortSignal.tsx';
import {useModalLayer} from './platform.tsx';
import {departure,navigate,resolveTasks,sinceDeparture,singleTarget,workKey,type Departure,type Target} from './work-summary.ts';

type Props={profile:string;english:boolean;call:PartnerCall};
type Summary={left:Departure;back:number;done:number;failed:number;waiting:number;limited:boolean};
type Sheet={onNavigate?:()=>void;summary?:Summary};
const inFront=()=>!document.hidden&&document.hasFocus();
const time=(at:number,en:boolean)=>new Date(at).toLocaleTimeString(en?'en-GB':'zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false});
const outcomes:Record<Outcome,[string,string]>={
  done:['已完成','Completed'],error:['执行失败','Failed'],blocked:['被阻止','Blocked'],'max-tokens':['用量上限','Token limit']
};

function Sail(){
  return <svg aria-hidden="true" viewBox="0 0 48 40" width="48" height="40" shapeRendering="crispEdges">
    <path fill="#ffcd74" d="M23 2h12v3h-4v3h-8z"/>
    <path fill="#beebff" d="M21 2h2v26h-2zM26 10h3v4h3v4h3v4h3v3H26z"/>
    <path fill="#fff4dc" d="M18 6v19H4v-3h3v-4h3v-4h3v-4h3V6zM7 28h34v3h-4v3H11v-3H7z"/>
    <path fill="#62e1d4" d="M1 34h6v-2h4v2h7v2h7v-2h7v-2h4v2h9v2h-9v-2h-4v2h-7v2h-7v-2h-7v-2H7v2H1z"/>
  </svg>;
}

function summaryText(s:Summary,en:boolean){
  return [s.limited&&(en?'Recent turns':'最近记录'),s.waiting&&(en?s.waiting+' waiting':s.waiting+' 项待确认'),
    s.failed&&(en?s.failed+' incomplete':s.failed+' 轮未完成'),
    s.done&&(en?s.done+' completed':s.done+' 轮完成')].filter(Boolean).join(' · ');
}

export function TaskSheet({status,english:en,sheet,close}:{status?:PartnerStatus;english:boolean;sheet:Sheet;close:()=>void}){
  const t=(zh:string,eng:string)=>en?eng:zh;
  const panel=useRef<HTMLDivElement>(null);
  useModalLayer(panel,true,close);
  const signal=useLivePort(status?.port);
  const live=liveTasks(),work=status?.work;
  const [named,name]=useState(false),[error,warn]=useState(false),[busy,opening]=useState(false);
  const [matches,setMatches]=useState<{epoch:string;ids:Map<string,string>}>();
  const {summary}=sheet;
  const [recent,all]=useState(!summary||!summary.done&&!summary.failed);
  // Stable aliases survive reordering as conversations move between sections.
  const aliases=useRef(new Map<string,number>());
  const eligible=live?.eligible;
  const idsStamp=JSON.stringify(Array.from(eligible??[]));
  useEffect(()=>{
    let cancelled=false;
    if(work&&eligible)void resolveTasks(work,eligible,()=>cancelled).then(ids=>{
      if(!cancelled)setMatches({epoch:work.epoch,ids});
    }).catch(()=>{if(!cancelled)setMatches({epoch:work.epoch,ids:new Map()});});
    return ()=>{cancelled=true;};
  },[work?.epoch,work?.results[0]?.seq,idsStamp]);
  const results=recent||!summary?work?.results??[]:sinceDeparture(summary.left,work,summary.back);
  const approvals=live?.waiting??[],running=live?.active.filter(id=>!approvals.includes(id))??[];
  const waiting=Math.max(work?.waiting??0,approvals.length);
  const processing=Math.max(0,signal.count-waiting,running.length);
  const canOpen=typeof live?.workspace()?.openSession==='function';
  async function open(target:Target){
    if(busy||meetingActive())return;
    opening(true);warn(false);
    if(await navigate(liveTasks(),target)){
      close();sheet.onNavigate?.();
    }else {opening(false);warn(true);}
  }
  function label(id?:string){
    if(!id)return t('会话不可用','Unavailable');
    if(!aliases.current.has(id))aliases.current.set(id,aliases.current.size+1);
    return (named&&live?.title(id))||t('会话 ','Chat ')+String(aliases.current.get(id)).padStart(2,'0');
  }
  function row(key:string,state:Target['state'],id:string|undefined,kind:Outcome|'approval'|'working',at?:number){
    const taskName=label(id);
    const tag=kind==='approval'?t('待确认','Approval'):kind==='working'?t('运行中','Running'):outcomes[kind][en?1:0];
    const target:Target|undefined=id?{id,state,approval:live?.approval(id)}:undefined;
    return <button key={key} className="wt-inbox-row" type="button" disabled={!canOpen||!target||busy}
      onClick={()=>target&&void open(target)} data-kind={kind}>
      <span>{tag}</span><b dir="auto" title={named?taskName:undefined}>{taskName}</b>
      {at&&<time dateTime={new Date(at).toISOString()}>{time(at,en)}</time>}
      {canOpen&&target&&<i aria-hidden="true">›</i>}
    </button>;
  }
  const hasLive=approvals.length+running.length>0;
  return createPortal(<div className="wt-overlay wt-work-layer">
    <div className="wt-mask" onClick={close}/>
    <div className="wt-panel wt-work" ref={panel} role="dialog" aria-modal="true" aria-labelledby="wt-work-title">
      <div className="wt-work-head">
        <Sail/><div><h1 id="wt-work-title">{t('接手任务','Pick up your work')}</h1>
          <p>{waiting||processing?t(waiting+' 项待确认 · '+processing+' 项运行中',waiting+' waiting · '+processing+' running'):t('当前没有进行中的任务','No active tasks')}</p>
        </div>
        <button type="button" onClick={close} aria-label={t('关闭','Close')}>×</button>
      </div>
      <div className="wt-work-bar">
        <span>{t('仅在原会话确认操作','Approve in Harness only')}</span>
        <button type="button" aria-pressed={named} onClick={()=>name(!named)}>{named?t('隐藏会话标题','Hide titles'):t('显示会话标题','Show titles')}</button>
      </div>
      {error&&<p className="wt-work-error" role="alert">{t('状态已变化或会话打不开，请重新选择。','The task changed or is unavailable. Try another conversation.')}</p>}
      <div className="wt-work-body">
        {approvals.map(id=>row('a'+id,'approval',id,'approval'))}
        {running.map(id=>row('w'+id,'working',id,'working'))}
        {(!canOpen||signal.count>approvals.length+running.length)&&<p>{t('部分任务暂时无法定位，请从 Harness 会话列表查看。','Some conversations cannot be opened here. Check the Harness sidebar.')}</p>}
        <div className="wt-work-history">
          <h2>{recent?t('最近结束的轮次','Recent turns'):t('离开期间','While you were away')}</h2>
          {summary&&!!(summary.done+summary.failed)&&<button type="button" onClick={()=>all(!recent)}>
            {recent?t('只看离开期间','While away'):t('查看全部','Show all')}</button>}
        </div>
        {results.map(r=>{
          const id=matches?.epoch===work?.epoch?matches?.ids.get(r.key):undefined;
          return row('r'+r.seq,'result',id&&eligible?.has(id)?id:undefined,r.result,r.at);
        })}
        {!results.length&&<p>{hasLive?t('本轮结束后，结果会出现在这里。','Turn results will appear here.'):t('联动开启后，鲸鱼娘会在这里记下本次使用期间的回复结果。','New turn results will appear here while task signals are on.')}</p>}
      </div>
      <p className="wt-work-foot">{t('仅保留近 12 小时的 40 轮 · 关闭联动或退出即清空','Up to 40 turns in 12 hours · Cleared on unlink or exit')}</p>
    </div>
  </div>,document.body);
}

export function WorkInbox(props:Props){
  const {prefs}=usePartner(props.profile),meeting=useMeeting();
  return prefs.port&&!meeting?<Inbox key={props.profile} {...props}/>:null;
}

function Inbox({profile,english,call}:Props){
  const {status,prefs}=usePartner(profile);
  const [sheet,setSheet]=useState<Sheet>(),[toast,show]=useState<Summary>();
  const left=useRef<Departure>(),request=useRef<number>();
  const lastWaiting=useRef('');
  const latest=useRef({status,prefs,sheet});latest.current={status,prefs,sheet};
  const pending=status?.work?.request?.at;
  const onTicket=useRef<(work?:WorkSnapshot)=>void>();
  useEffect(()=>{
    let disposed=false,cycle=0;
    function reveal(onNavigate?:()=>void){
      if(disposed||meetingActive())return;
      show(undefined);setSheet({onNavigate});
    }
    const unbind=bindInbox(profile,reveal);
    async function claim(work?:WorkSnapshot){
      const at=work?.request?.at;
      if(!at||at===request.current||!inFront()||disposed||meetingActive())return;
      request.current=at;
      try{
        const claimed=await call('take',profile);
        const ticket=claimed.work?.request;
        if(!ticket||claimed.profile!==profile||disposed||!inFront()||meetingActive())return;
        const target=claimed.port&&singleTarget(liveTasks(),claimed.port);
        show(undefined);
        if(!latest.current.sheet&&ticket.direct&&target&&claimed.work&&claimed.port&&
           ticket.intent===claimed.port.state&&ticket.since===claimed.port.since&&globalThis.crypto?.subtle&&
           ticket.direct===await workKey(claimed.work.epoch,target.id)){
          if(disposed||!inFront()||meetingActive())return;
          const live=liveTasks(),current=singleTarget(live,claimed.port);
          if(current&&current.id===target.id&&current.approval===target.approval&&
             await navigate(live,current))return;
        }
        reveal();
      }catch{reveal();}
    }
    onTicket.current=claim;
    function leave(){
      if(!left.current)left.current=departure(latest.current.status?.work);
      ++cycle;show(undefined);
    }
    async function resume(){
      if(!inFront()||disposed)return;
      const away=left.current;
      if(!away){void claim(latest.current.status?.work);return;}
      const number=++cycle;
      try{
        const result=await readPartnerStatus(call,profile);
        if(disposed||number!==cycle||!inFront()||result.profile!==profile||meetingActive())return;
        left.current=undefined;
        const work=result.work,back=Date.now(),{prefs,sheet}=latest.current;
        const rows=sinceDeparture(away,work,back);
        const live=liveTasks(),waiting=Math.max(live?.waiting.length??0,work?.waiting??0);
        const mark=waiting?JSON.stringify([waiting,result.port?.since,live?.waiting.map(id=>[id,live.approval(id)])]):'';
        const done=rows.filter(r=>r.result==='done').length;
        const limited=!!work&&away.epoch===work.epoch&&away.sequence+1<(work.results.at(-1)?.seq??0);
        const brief={left:away,back,done,failed:rows.length-done,waiting,limited};
        const silent=result.state==='hidden'||quiet({...prefs,mutedUntil:result.mutedUntil},back);
        if(work?.request){await claim(work);return;}
        if(!waiting)lastWaiting.current='';
        if(!sheet&&!silent&&back-away.at>=5000&&(rows.length||mark!==lastWaiting.current)){
          lastWaiting.current=mark;show(brief);
        }
      }catch{/* No claims about what happened without a fresh host snapshot. */}
    }
    function visibility(){if(document.hidden)leave();else void resume();}
    function focus(){void resume();}
    window.addEventListener('blur',leave);window.addEventListener('focus',focus);
    document.addEventListener('visibilitychange',visibility);
    return ()=>{
      disposed=true;onTicket.current=undefined;unbind();window.removeEventListener('blur',leave);window.removeEventListener('focus',focus);
      document.removeEventListener('visibilitychange',visibility);
    };
  },[profile,call]);
  useEffect(()=>{
    if(!pending||!inFront())return;
    // A menu command may arrive while Harness already has focus.
    onTicket.current?.(status?.work);
  },[pending]);
  useEffect(()=>{
    if(!toast)return;
    const timer=window.setTimeout(()=>show(undefined),12_000);
    return ()=>window.clearTimeout(timer);
  },[toast]);
  if(sheet)return <TaskSheet status={status} english={english} sheet={sheet} close={()=>setSheet(undefined)}/>;
  if(!toast)return null;
  return createPortal(<aside className="wt-return" role="status">
    <Sail/><div><strong>{english?'Welcome back':'欢迎回来'}</strong><span>{summaryText(toast,english)}</span></div>
    <button type="button" onClick={()=>{setSheet({summary:toast});show(undefined);}}>{english?'Review':'查看'}</button>
    <button type="button" aria-label={english?'Dismiss':'关闭'} onClick={()=>show(undefined)}>×</button>
  </aside>,document.body);
}
