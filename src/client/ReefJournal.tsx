import {useState} from 'react';
import {reefKinds,type ReefHistory,type ReefKind} from '../reef.ts';
import {setReefVisible,useReef} from './reef-store.ts';
import {useMeeting} from './meeting.ts';

type Label=[string,string];
const titles:Record<ReefKind,Label>={
  coral:['续篇珊瑚','Coral'],fleet:['协作鱼群','Shoal'],whale:['远洋鲸','Whale'],
  glow:['夜光潮','Sea glow'],garden:['工具花园','Garden'],returning:['归航鲸','Homecoming']
};

// A tiny illustrated key to the six layers. All icons share the same 20 × 16 grid.
function Mark({kind}:{kind:ReefKind}){
  const whale=kind==='whale'||kind==='returning';
  const body='M1 6h2v1h2v1h2V6h2V5h6v1h2v1h1v3h-2v1H9v-1H7V9H5v1H3v1H1V9h1V8H1z';
  const fish='M0 0h1v1h1V0h4v1h1v1H6v1H2V2H1v1H0z';
  return <svg width="40" height="32" viewBox="0 0 20 16" aria-hidden="true" shapeRendering="crispEdges">
    {whale?<g transform={kind==='whale'?undefined:'translate(20 0) scale(-1 1)'}>
      <path fill={kind==='whale'?'#4985cf':'#8c7ace'} d={body}/>
      <path fill="#86d9e4" d="M9 10h7V9h2v1h-1v1h-2v1H9zM10 4V2H8V1h2v1h1v2zm2-1V1h2v1h-1v1z"/>
      <path fill="#2c4881" d="M14 7h1v1h-1zM8 10h3v2h-1v1H8z"/>
      {kind==='returning'&&<path fill="#e99c40" d="M5 3h1V2h1v1h1v1H7v1H6V4H5zM13 13h4v1h-4z"/>}
    </g>:kind==='fleet'?<g>
      <path fill="#368994" d={fish} transform="translate(2 3)"/>
      <path fill="#43c6b4" d={fish} transform="translate(5 11)"/>
      <path fill="#f2a546" d={fish} transform="translate(10 6) scale(1.3)"/>
      <path fill="#548ec3" d="M1 8h5v1H1zm14-5h2v1h-2z"/>
    </g>:kind==='glow'?<g>
      <path fill="#466cb7" d="M8 1v5h2v1h3V6h1V5h1v2h-1v1h-2v1H8V8H6V7H5V3h1V2h1V1z"/>
      <path fill="#3bcabd" d="M2 11h4v-1h4v1h5v-1h3v2h-3v1h-5v-1H6v1H2zm6 3h5v1H8zM1 5h2v2H1z"/>
      <path fill="#ffc358" d="M11 2h1V1h1v1h1v1h-1v1h-1V3h-1zm6 4h1v1h-1z"/>
    </g>:kind==='garden'?<g>
      <path fill="#218c82" d="M9 14V5h1v8h1v-3h2V7h2v4h-2v2h-1v2H7v-3H5V9h2v2h1v3z"/>
      <path fill="#52c6a1" d="M4 5h2v2h1v2H4zm10-2h3v3h-1v2h-3V6h1zM9 9H7V7h2z"/>
      <path fill="#faa954" d="M8 2h1V1h2v1h1v3h-2v1H9V5H8zM3 9h2v1H3z"/>
    </g>:<g>
      <path fill="#d45f61" d="M8 15V11H5v-1H3V6h2v2h2v1h2V4h2v8h1v-2h3V8h2v3h-1v1h-2v1h-2v2z"/>
      <path fill="#fa9171" d="M4 8V5H2V2h2v2h2v3h1v2H5V8zm5 0V1h2v4h2V3h2v3h-2v1h-2v1zm6 3V8h2V5h2v4h-2v2z"/>
      <path fill="#ffbb74" d="M9 1h2v2H9zM2 2h2v1H2zm15 3h2v2h-2z"/>
    </g>}
  </svg>;
}

interface Props {
  isolated?:boolean;history:ReefHistory;profile:string;english:boolean;date?:string;seek:(date?:string)=>void;
}
export function ReefJournal({isolated,history,profile,english,date,seek}:Props){
  const en=+english,t=(zh:string,eng:string)=>english?eng:zh;
  const {timeline,stats}=history;
  const meeting=useMeeting(),{visible}=useReef(profile);
  const [focus,choose]=useState<ReefKind>();
  if(meeting)return <p className="wt-reef-quiet">{t('会议模式已隐藏生长记录。','Meeting mode hides your reef journal.')}</p>;
  const n=timeline.length;
  const index=!visible||!date?n:date==='start'?0:timeline.findIndex(s=>s.date===date)+1;
  const frame=timeline[index-1];
  const selected=focus??frame?.changed[0]??'coral';
  const stat=stats[selected],days=stat.value+t(' 天',stat.value===1?' day':' days');
  const navigate=(i:number)=>{
    choose(undefined);
    seek(i>=n?undefined:i===0?'start':timeline[i-1]?.date);
  };
  const names=frame?.changed.map(k=>titles[k][en]).join(t('、',', '));
  const flora=history.look.flora==='fan'?t('海扇','sea fans'):history.look.flora==='ribbon'?t('飘带藻','ribbon weeds'):t('铃花','bellflowers');
  const waiting:Record<ReefKind,Label>={
    coral:['在另一天继续之前的对话，第一株珊瑚就会生根。','Continue a conversation on another day for the first coral to take root.'],
    fleet:['当两位或更多子 Agent 在同一轮里协作成功，水里便多了一队鱼。','When two or more subagents succeed together in a turn, a shoal arrives.'],
    whale:['偶尔，一次用到工具的回复需要半个小时。顺利完成后，就有鲸沿着这条长航线经过。','A completed turn of at least half an hour with a successful tool call brings a whale.'],
    glow:['夜里的对话会慢慢点亮水面。照常作息就好。','Nighttime chats gradually light the water. Keep your usual hours.'],
    garden:['在不同日子用上同一款工具，看看水底最先冒出来的是什么。','Use the same tool on different days and watch for the first sprout.'],
    returning:['离开七个整天或更久，再回来完成一轮对话，会有一头鲸游来迎接你。','After seven full days away, finish a turn and a whale will swim back to greet you.']
  };
  const details:Record<ReefKind,Label>={
    coral:['你在同一段对话里，前后聊了 '+days+'。隔天接着聊，珊瑚就会生根。','Your longest-running chat spans '+days+'. Returning to the same chat on another day starts a coral.'],
    fleet:['有 '+days+'，至少两位子 Agent 在同一轮协作成功。它们在水里也结伴同行。','On '+days+' at least two subagents succeeded in the same turn. They swim together here.'],
    whale:['有 '+days+' 出现过用时至少半小时、成功调用过工具的完整对话轮次。远洋鲸记住了这些长航程。','On '+days+' a completed turn lasted at least half an hour and used a tool successfully. A whale marks those long voyages.'],
    glow:['有 '+days+'，你在夜里发起了对话。夜光只记录自然发生的作息，无需为了它熬夜。','You started a turn at night on '+days+'. The glow follows your natural hours. There is no need to stay up.'],
    garden:['你在 '+days+' 里成功用到了同一款工具。'+(history.look.garden?'最先扎根的工具长出了'+flora+'。':'同一工具在不同日子帮上忙，花园就会萌芽。'),'One tool helped on '+days+'. '+(history.look.garden?'The first to take root grew '+flora+'.':'Using it again another day starts a garden.')],
    returning:['有 '+stat.value+' 次，隔了至少七个整天才继续对话。每次回来，鲸都还记得你。','You returned '+stat.value+' times after at least seven full days away. Taking a break never costs you growth.']
  };
  const label=frame?(index===n?t('最近变化 · ','Latest · '):'')+frame.date+' · '+names:t('初始海域','Before growth');
  return <section className="wt-reef" aria-label={t('海域生长记','Reef journal')}>
    <div className="wt-reef-head">
      <strong aria-live="polite">{visible&&n?label:t('和你一起长大的海','An ocean that grows with you')}</strong>
      <label><input type="checkbox" checked={visible} onChange={e=>{seek(undefined);setReefVisible(profile,e.currentTarget.checked);}}/>{t('显示自然生长','Show growth')}</label>
    </div>
    {!visible?<p>{t('已在本机收起这些景色和伙伴光效，生长记录仍会保留。','Growth and companion effects are hidden here. Your history stays intact.')}</p>:n?<div className="wt-reef-track">
      <button type="button" disabled={index===0} onClick={()=>navigate(index-1)} aria-label={t('上一次变化','Previous change')}>‹</button>
      <input type="range" min={0} max={n} value={index} step={1} aria-label={t('回放海域生长','Replay reef growth')} aria-valuetext={label} onChange={e=>navigate(e.currentTarget.valueAsNumber)}/>
      <button type="button" disabled={index===n} onClick={()=>navigate(index+1)} aria-label={t('下一次变化','Next change')}>›</button>
      <button type="button" disabled={index===n} onClick={()=>navigate(n)}>{t('回到今天','Today')}</button>
    </div>:<p>{t('下次在另一天继续同一段对话，留意水底的第一株珊瑚。这里会自动记下每次变化。','Pick up a chat another day and look for the first coral. Changes will appear here automatically.')}</p>}
    {visible&&!!n&&<p>{isolated?t('暂时隐藏居民和陈设。拖动回看，退出即恢复。','Fish and decor are temporarily hidden. Leave this view to restore them.'):t('拖动回看生长。鱼和布景保持今天的样子。','Scrub through growth with today’s fish and decorations.')}</p>}
    <div className="wt-reef-keys" role="group" aria-label={t('查看生长缘由','Explore each habitat')}>
      {reefKinds.map(k=>{
        const stage=visible?(frame?.look[k]??0):history.look[k];
        return <button key={k} type="button" aria-pressed={selected===k} onClick={()=>choose(k)}>
          <Mark kind={k}/><span>{titles[k][en]}</span>
          <span className="wt-journal-sr">{t('第 '+stage+' 阶段','Stage '+stage)}</span>
          <i aria-hidden="true">{[1,2,3,4,5].map(i=><b key={i} data-on={i<=stage}/>)}</i>
        </button>;
      })}
    </div>
    <div className="wt-reef-fact" aria-live="polite">
      <strong>{titles[selected][en]}</strong>
      {index!==n?<span>{frame?.look[selected]?t('当时已长到第 '+frame.look[selected]+' 阶段。','Stage '+frame.look[selected]+' on that date. '):t('当时还没有出现。','Not yet present. ')}</span>:null}
      <span>{index!==n?t('截至今天，','To date · '):''}{(stat.value?details:waiting)[selected][en]}</span>
      {stat.first&&<small title={t('相关记录的首次与最近日期','First and latest activity')}>{t('记录 ','Activity ')}{stat.first}{stat.last!==stat.first?' — '+stat.last:''}</small>}
    </div>
  </section>;
}
