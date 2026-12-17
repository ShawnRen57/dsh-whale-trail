import {useEffect,useMemo,useState} from 'react';
import {useMeeting,setMeeting,useMeetingWarning} from './meeting.ts';
import {PrivacyMark,ShieldButton} from './MeetingControls.tsx';
import {useIntroduction,dismissIntroduction} from './lagoon.ts';
import {compileWorkYear,daysLeftInYear,readWorkClock,timeLeft} from '../work-clock.ts';
import {projectedBalance,type EconomyView} from '../economy.ts';
import {useInstrumentVisible,useWorkSchedule} from './work-settings.tsx';

export type InstrumentTab='shop'|'settings'|'badges';
const tiles={
 coin:['..aaa..','.ababa.','abbaaab','abbabab','abbaaab','.ababa.','..aaa..'],
 badge:['..aaa..','.abbba.','abbabba','.abbba.','..aaa..','.ab.ba.','.a...a.'],
 gear:['..a.a..','.aaaaa.','aa...aa','.a.b.a.','aa...aa','.aaaaa.','..a.a..'],
};
export function PixelIcon({kind}:{kind:keyof typeof tiles}) {
  const shadows=tiles[kind].flatMap((row,y)=>Array.from(row,(mark,x)=>mark==='.'?null:(2*x)+'px '+(2*y)+'px var(--wt-tile-'+mark+')').filter(Boolean)).join(',');
  return <span className={'wt-tile wt-tile-'+kind} aria-hidden="true"><i style={{boxShadow:shadows}}/></span>;
}
interface InstrumentProps {starter?:boolean;economy?:EconomyView;badges?:number;profile?:string;english?:boolean;onOpen:(tab:InstrumentTab)=>void;}
export function PixelInstrument(props:InstrumentProps) {
  const visible=useInstrumentVisible(props.profile);
  const meeting=useMeeting();
  const warning=useMeetingWarning();
  if(meeting)return visible||warning?<button type="button" data-whale-instrument="" className="wt-meeting-chip" title={props.english?'End meeting mode and show my data':'退出会议模式并显示个人数据'} onClick={()=>setMeeting(false)}><PrivacyMark/>{warning&&<span role="alert">{props.english?'Check desktop companion · ':'请检查桌面伙伴 · '}</span>}{props.english?'End meeting mode':'退出会议模式'}</button>:null;
  return visible?<Readouts {...props}/>:null;
}
function Readouts({starter,economy,badges,profile,english=false,onOpen}:InstrumentProps) {
  const schedule=useWorkSchedule(profile);
  const showStarter=useIntroduction(profile)&&starter;
  const [now,setNow]=useState(()=>new Date());
  const [zone,setZone]=useState(()=>Intl.DateTimeFormat().resolvedOptions().timeZone);
  useEffect(()=>{
    let timer:ReturnType<typeof setTimeout>|undefined;
    const tick=()=>{
      const current=new Date();
      setNow(current);
      const nextMidnight=new Date(current.getFullYear(),current.getMonth(),current.getDate()+1);
      const delay=schedule || economy?.coinsPerHour ? 1000 : nextMidnight.getTime()-current.getTime();
      timer=setTimeout(tick,delay);
    };
    const sync=()=>{clearTimeout(timer);if(!document.hidden){setZone(Intl.DateTimeFormat().resolvedOptions().timeZone);tick();}};
    sync();window.addEventListener('focus',sync);document.addEventListener('visibilitychange',sync);
    return ()=>{clearTimeout(timer);window.removeEventListener('focus',sync);document.removeEventListener('visibilitychange',sync);};
  },[schedule,economy?.coinsPerHour]);
  const year=now.getFullYear();
  const plan=useMemo(()=>schedule?compileWorkYear(schedule,year):null,[schedule,year,zone,now.getTimezoneOffset()]);
  const work=plan && readWorkClock(plan,now);
  const format=useMemo(()=>new Intl.NumberFormat(english?'en-US':'zh-CN',{style:'currency',currency:'CNY',currencyDisplay:'narrowSymbol',maximumFractionDigits:2}),[english]);
  const t=(zh:string,en:string)=>english?en:zh;
  const shift=work ? (work.remaining!==undefined?timeLeft(work.remaining):work.state==='before'?t('未上班','Before shift'):work.state==='finished'?t('已下班','Off duty'):t('休息日','Day off')):'—';
  const balance=economy ? projectedBalance(economy,now.getTime()) : undefined;
  const remainingDays=daysLeftInYear(now);
  const earning=!!(work&&schedule&&schedule.annual>0&&!schedule.hidePay);
  const compact=useMemo(()=>new Intl.NumberFormat(english?'en-US':'zh-CN',{notation:'compact',maximumSignificantDigits:3,roundingMode:'trunc'}),[english]);
  const coinText=balance?.toLocaleString(english?'en-US':'zh-CN')??'—';
  const shortCoins=balance!==undefined&&balance>=10000;
  const coinAction=t('打开海洋商店','Open Ocean Shop')+(shortCoins?' · '+coinText+' '+t('金币','coins'):'');
  return <aside className="wt-instrument wt-submarine" aria-label={t('水族馆显示屏','Aquarium instrument')} data-whale-instrument="">
    <div className="wt-pressure-rim" aria-hidden="true"><i/><i/><i/><i/></div>
    <div className="wt-sonar-screen">
    <div className="wt-instrument-assets"><button type="button" onClick={()=>onOpen('shop')} title={coinAction} aria-label={t('打开海洋商店，金币 ','Open Ocean Shop, coins ')+coinText}><PixelIcon kind="coin"/><span><span className="wt-stock-title">{t('金币','Coins')} </span><strong>{shortCoins?compact.format(balance):coinText}</strong></span></button>
      <button type="button" onClick={()=>onOpen('badges')} title={t('打开我的徽章','Open badges')} aria-label={t('打开我的徽章','Open badges')+' ('+(badges??'—')+')'}><PixelIcon kind="badge"/><span><span className="wt-stock-title">{t('徽章','Badges')} </span><strong>{badges?.toLocaleString()??'—'}</strong></span></button><ShieldButton english={english} small/><button type="button" className="wt-gear" onClick={()=>onOpen('settings')} aria-label={t('显示屏设置','Instrument settings')} title={t('显示屏设置','Instrument settings')}><PixelIcon kind="gear"/></button></div>
    <div className={earning?'wt-readouts wt-paid-shift':'wt-readouts'}>{!earning&&<span className="wt-sonar-scope" aria-hidden="true"><i/></span>}<dl>{work&&<div><dt>{t('距离下班','Shift ends in')}</dt><dd title={work?.state==='before'?t('今日尚未上班','Before today’s shift'):undefined}>{shift}</dd></div>}
      {earning&&<><div><dt>{t('今天已赚工资','Earned today')}</dt><dd>{work?format.format(work.today):'—'}</dd></div>
      <div><dt>{t('今年已赚工资','Year to date')}</dt><dd>{work?format.format(work.year):'—'}</dd></div></>}
      <div title={t('按本地日期计算，不含今天','Calendar days after today, in local time')}><dt>{t('距本年结束','Year ends in')}</dt><dd>{remainingDays}{t(' 天',remainingDays===1?' day':' days')}</dd></div></dl></div>
    {showStarter?<div className="wt-first-beacon">
      <button type="button" onClick={()=>onOpen('badges')}>{t('小蓝鲸和小丑鱼等你安家','Meet your first fish')}　›</button>
      <button type="button" onClick={()=>dismissIntroduction(profile)} aria-label={t('跳过本次介绍','Dismiss')}>×</button>
    </div>:!schedule && <button type="button" className="wt-configure" onClick={()=>onOpen('settings')}>{t('设置下班倒计时','Set shift countdown')} <span aria-hidden="true">›</span></button>}
    </div>
  </aside>;
}
