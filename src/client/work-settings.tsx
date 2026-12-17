import {useMemo,useState,useSyncExternalStore} from 'react';
import {validSchedule,type WorkSchedule} from '../work-clock.ts';
import {PlaybackOptions} from './PlaybackOptions.tsx';
import {setMeeting} from './meeting.ts';
import {VisibilitySwitch} from './VisibilitySwitch.tsx';

const prefix='whale-trail.work-clock.v1.';
const signal='whale-trail:work-clock';
const key=(profile:string)=>prefix+encodeURIComponent(profile);
const displayKey=(profile:string)=>'whale-trail.instrument-visible.v1.'+encodeURIComponent(profile);
function subscribe(notify:()=>void) {
  window.addEventListener(signal,notify);window.addEventListener('storage',notify);
  return ()=>{window.removeEventListener(signal,notify);window.removeEventListener('storage',notify);};
}
export function useWorkSchedule(profile?:string) {
  const raw=useSyncExternalStore(subscribe,()=>{
    try { return profile?window.localStorage.getItem(key(profile)):null; } catch { return null; }
  },()=>null);
  return useMemo(()=>{
    if(!raw)return null;
    try {const value:unknown=JSON.parse(raw);return validSchedule(value)?value:null;} catch {return null;}
  },[raw]);
}
export function useInstrumentVisible(profile?:string) {
  return useSyncExternalStore(subscribe,()=>{
    try { return !profile || window.localStorage.getItem(displayKey(profile))!=='off'; } catch { return true; }
  },()=>true);
}
const defaults:WorkSchedule={annual:0,start:'09:00',end:'18:00',weekdays:[1,2,3,4,5],extraWork:[],extraRest:[]};
const dates=(value:string)=>[...new Set(value.trim().split(/[\s,，、;；]+/).filter(Boolean))];
function saveSchedule(profile:string,s:WorkSchedule|null) {
  if(s)window.localStorage.setItem(key(profile),JSON.stringify(s));else window.localStorage.removeItem(key(profile));
  window.dispatchEvent(new window.Event(signal));
}
export function WorkSettings({profile,english=false}:{profile:string;english?:boolean}) {
  const saved=useWorkSchedule(profile);
  const visible=useInstrumentVisible(profile);
  const [displayError,setDisplayError]=useState(false);
  const setVisible=(next:boolean)=>{
    try {
      if(next)window.localStorage.removeItem(displayKey(profile));
      else window.localStorage.setItem(displayKey(profile),'off');
      window.dispatchEvent(new window.Event(signal));
      setDisplayError(false);
    } catch {setDisplayError(true);}
  };
  const [draft,setDraft]=useState<WorkSchedule>(saved??defaults);
  const [extraWork,setExtraWork]=useState(draft.extraWork.join(', ')),[extraRest,setExtraRest]=useState(draft.extraRest.join(', '));
  const [note,setNote]=useState('');
  const t=(zh:string,en:string)=>english?en:zh;
  const change=(patch:Partial<WorkSchedule>)=>{setNote('');setDraft(d=>({...d,...patch}));};
  const update=(clear=false)=>{
    const s={...draft,extraWork:dates(extraWork),extraRest:dates(extraRest)};
    if(!clear && !validSchedule(s)){setNote(t('请核对年薪、工作日、班次和例外日期。休息时段需在班次内。','Check pay, workdays, shift, exceptions and that the break is inside the shift.'));return;}
    try {
      saveSchedule(profile,clear?null:s);
      if(clear){setDraft(defaults);setExtraWork('');setExtraRest('');}
      setNote(clear?t('已清除本机工资设置。','Local pay settings cleared.'):t('已保存显示屏设置。','Display settings saved.'));
    } catch {setNote(t('本机存储不可用，请检查设置后重试。','Local storage unavailable. Check settings and retry.'));}
  };
  const days=[1,2,3,4,5,6,0],names=english?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:['日','一','二','三','四','五','六'];
  return <section className="wt-work-settings">
    <VisibilitySwitch label={t('显示潜水艇电子屏','Show submarine display')} checked={visible} onChange={setVisible}
      help={t('在新对话页右上角查看金币、徽章和距本年结束的天数。','Show coins, badges and days left in the year in the upper-right corner of new conversations.')}/>
    <VisibilitySwitch label={t('会议模式','Meeting mode')} checked={false} onChange={setMeeting}
      help={t('隐藏鲸迹统计、薪资与任务信号，暂时收起桌面伙伴。退出会议模式后恢复。','Hide Whale Trail activity, pay and port signals. Tuck away desktop companions until the meeting ends.')}/>
    <PlaybackOptions profile={profile} english={english}/>
    {displayError&&<p className="wt-warning" role="alert">{t('开关未保存，请检查本机存储后重试。','Could not save this setting. Check local storage and try again.')}</p>}
    <div className="wt-tab-intro"><h2>{t('排班与薪资','Schedule and pay')}</h2>
      <p>{t('只看下班倒计时，可将年薪留空。填写年薪后可估算税前工资。薪资仅保存在此设备的当前鲸迹档案中。','Leave pay blank for a countdown only. Pay stays with this profile on this device.')}</p></div>
    <form onSubmit={e=>{e.preventDefault();update();}}>
      <label>{t('税前年薪（人民币）','Annual gross pay (CNY)')}<input type="number" min="0.01" max="10000000000" step="0.01" value={draft.annual||''} placeholder={t('选填，留空不显示工资','Optional')} onChange={e=>change({annual:Number(e.target.value)})}/></label>
      {draft.annual>0&&<label className="wt-inline-check"><input type="checkbox" checked={!!draft.hidePay} onChange={e=>change({hidePay:e.target.checked})}/>{t('在显示屏上隐藏工资金额','Hide pay on the display')}</label>}
      <div className="wt-work-pair"><label>{t('上班时间','Shift start')}<input required type="time" value={draft.start} onChange={e=>change({start:e.target.value})}/></label>
      <label>{t('下班时间','Shift end')}<input required type="time" value={draft.end} onChange={e=>change({end:e.target.value})}/></label></div>
      <label className="wt-inline-check"><input type="checkbox" checked={draft.breakStart!==undefined}
        onChange={e=>change(e.target.checked?{breakStart:'12:00',breakEnd:'13:00'}:{breakStart:undefined,breakEnd:undefined})}/>{t('扣除班中休息时间','Exclude an unpaid break')}</label>
      {draft.breakStart!==undefined && <div className="wt-work-pair"><label>{t('休息开始','Break start')}<input type="time" required value={draft.breakStart} onChange={e=>change({breakStart:e.target.value})}/></label>
        <label>{t('休息结束','Break end')}<input type="time" required value={draft.breakEnd??''} onChange={e=>change({breakEnd:e.target.value})}/></label></div>}
      <fieldset><legend>{t('每周工作日','Working days')}</legend>
        <div className="wt-work-presets"><button type="button" onClick={()=>change({weekdays:[1,2,3,4,5]})}>{t('双休','Mon–Fri')}</button><button type="button" onClick={()=>change({weekdays:[1,2,3,4,5,6]})}>{t('单休','Mon–Sat')}</button></div>
        <div className="wt-work-days">{days.map(day=><label key={day}><input type="checkbox" checked={draft.weekdays.includes(day)} onChange={e=>change({weekdays:e.target.checked?[...draft.weekdays,day]:draft.weekdays.filter(n=>n!==day)})}/>{english?names[day]:'周'+names[day]}</label>)}</div>
      </fieldset>
      <details><summary>{t('节假日与调休','Calendar exceptions')}</summary>
        <p>{t('可填写多个 YYYY-MM-DD 日期，以逗号或换行分隔。','Enter YYYY-MM-DD dates separated by commas or new lines.')}</p>
        <label>{t('额外上班日','Extra workdays')}<textarea value={extraWork} onChange={e=>{setExtraWork(e.target.value);setNote('');}}/></label>
        <label>{t('额外休息日','Additional days off')}<textarea value={extraRest} onChange={e=>{setExtraRest(e.target.value);setNote('');}}/></label>
      </details>
      <p className="wt-work-method">{t('年薪按本年排班总工时均摊。仅排班内的计薪时段累积，跨夜班按自然日拆分；调休与假日按上面填写的日期计算。','Annual pay is spread across scheduled paid hours in the calendar year. Overnight shifts are split at midnight. Enter any holiday overrides above.')}</p>
      <div className="wt-save-row"><button type="submit" className="wt-primary">{t('保存排班与薪资','Save schedule and pay')}</button>{saved && <button type="button" className="wt-text-button" onClick={()=>update(true)}>{t('清除本机工资设置','Clear local pay settings')}</button>}</div>
      <p role="status">{note}</p>
    </form>
  </section>;
}
