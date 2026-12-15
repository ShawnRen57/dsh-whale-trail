import {setMeeting,useMeetingWarning} from './meeting.ts';
export function PrivacyMark(){
 return <svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" strokeWidth="1.85" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
  <path d="m3 3 18 18M9 5.5C15 4 20 8 22 12a21 21 0 0 1-3.1 4M6 6.8A15 15 0 0 0 2 12c2.8 5 8.1 8.4 14.3 5.8M10 10a3 3 0 0 0 4 4"/>
 </svg>;
}
export function ShieldButton({english:en,small}:{english:boolean;small?:boolean}){
 const label=en?'Start meeting mode':'开启会议模式';
 return <button className={small?'wt-shield wt-mini-eye':'wt-shield'} type="button" title={label} aria-label={label} onClick={()=>setMeeting(true)}><PrivacyMark/></button>;
}
export function PrivateView({english:en,close}:{english:boolean;close:()=>void}){
 const warning=useMeetingWarning();
 return <section className="wt-private">
  <PrivacyMark/><h2>{en?'Meeting mode is on':'会议模式已开启'}</h2>
  <p>{en?'Your pay, activity, progress and Agent signals are hidden on this device. The aquarium keeps running.':'已隐藏本机鲸迹的薪资、使用统计、收藏进度和港口信号。鱼缸会继续运转。'}</p>
  {warning&&<p role="alert">{en?'Check the desktop companion before screen sharing. It may still be visible.':'暂时无法确认桌面伙伴已隐藏，分享屏幕前请检查桌面。'}</p>}
  <button type="button" onClick={close}>{en?'Keep hidden and close':'保持隐藏并关闭'}</button>
  <button type="button" onClick={()=>setMeeting(false)}>{en?'End meeting mode and show my data':'退出会议模式并显示个人数据'}</button>
 </section>;
}
