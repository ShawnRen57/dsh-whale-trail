import {useState,type ReactNode} from 'react';
import {daytimeActivities} from '../panorama/daily-motion.ts';
import {coats,collars,toys,type DailyOptions,type Motion} from '../daily.ts';
import {goods,partnerProduct} from '../partner-catalog.ts';
import {PetThumbnail} from './PartnerPicture.tsx';
import {approvalCount,showTasks,liveTasks} from './PortSignal.tsx';
import {singleTarget,navigate} from './work-summary.ts';
import {portLabel,type PortSignal,type PortState} from '../port.ts';

export const daybook:[number,Motion,string,string,string,string][]=[
  [1,'watch','初次相遇','初次见面。她在窗边给你留了一个位置。','First meeting','A spot by the glass is yours.'],
  [7,'welcome','听见你的脚步','你回来的时候，她会转身和你打招呼。','Familiar footsteps','A new greeting when you return.'],
  [14,'gift','来自潮间带','小猫从岸边带回了一件礼物。','A tiny gift','A little surprise from the shore.'],
  [30,'paint','一页水彩','午后的鱼群，成了她速写本里的第一幅画。','Watercolours','She can paint the reef in the afternoon.'],
  [60,'together','一起打盹','小猫找到了最暖和的枕头。','Side by side','They can nap together now.'],
  [100,'celebrate','百日珍珠','解锁「珍珠潮汐」纪念礼裙，已放入衣橱。','Pearl tide','The anniversary dress is in your wardrobe.'],
  [180,'sunset','暮潮来信','灯塔亮起，海风送来满天灯火。','Lights at dusk','Watch the lights drift over the harbour.'],
  [365,'celebrate','一年，又一片海','小猫送来了第一天的贝壳。她翻开画册，原来每一页都有你。','A year at sea','A shell from day one. You are in every page of her sketchbook.']
];
type Base={en:boolean;days:number;play:(kind:Motion,day?:number)=>void};
export function Diary({days,en,play,dates,name}:{dates:readonly string[];name:string}&Base){
 const next=daybook.find(([d])=>days<d);
 const [story,read]=useState<number>();
 const sorted=[...new Set(dates)].sort();
 return <>
   <div className="wt-life-summary"><strong>{en?'Days together · ':'相伴第 '}{days}{en?'':' 天'}</strong>
     <span>{next?(en?'Next memory in '+(next[0]-days)+' active days':'再使用 '+(next[0]-days)+' 天，解锁「'+next[2]+'」'):(en?'Every memory unlocked':'八段回忆都已点亮')}</span></div>
   <div className="wt-daybook">{daybook.map(([d,m,title,body,titleEn,bodyEn])=>{
     const earned=days>=d;
     return <button key={d} disabled={!earned} type="button" aria-pressed={story===d} onClick={()=>{read(d);play(m,d);}}>
       <b>{d}<small>{en?' d':' 天'}</small></b><div><strong>{en?titleEn:title}</strong>
       <p>{en?bodyEn:body.replace('小猫',name)}</p>
       {earned&&<small>{sorted[d-1]}　{en?'Replay':'回看'} ▷</small>}</div>
     </button>;
   })}</div><p>{en?'Every active day counts. No daily check-in.':'按累计有效使用天数解锁，离开多久都不会倒退。'}</p>
 </>;
}
const groups:[string,string,[Motion,string,string][]][]=[
 ['海边的一天','One day',[['stretch','伸懒腰','Stretch'],['hair','整理头发','Fix hair'],['read','阅读','Read'],['note','记笔记','Notes'],['sit','小坐','Sit'],['tea','喝茶','Tea'],['paint','水彩画','Paint'],['watch','看鱼','Watch fish'],['sunset','看夕阳','Dusk'],['yawn','哈欠','Yawn'],['nap','抱猫小憩','Nap']]],
 ['小猫独处','Kitten time',[['sleep','睡觉','Sleep'],['groom','舔毛','Groom'],['catstretch','舒展','Stretch'],['light','追光斑','Chase light'],['paw','隔窗拍鱼','Pat the glass']]],
 ['一起玩','Together',[['brush','梳毛','Brush'],['tease','逗猫','Tease'],['chase','追逐','Chase'],['snuggle','依偎','Nuzzle'],['together','一起睡','Curl up']]],
 ['相遇时刻','Moments',[['whale','大鱼经过','A whale'],['badge','获得徽章','New badge'],['fish','新鱼入住','New fish'],['welcome','欢迎回来','Welcome'],['gift','带来礼物','Gift']]]
];
export function Routines({en,days,play,chosen}:Base&{chosen?:Motion}){
 const now=daytimeActivities(new Date().getHours(),days);
 return <div className="wt-routines">
   <p>{en?'Try a scene. Teal dots mark current favourites. Plays never earn rewards.':'点选动作即可演示，青点标记这个时段的常见动作。演示不会发放奖励。'}</p>
   {groups.map(([title,eng,list])=><div className="wt-pocket-row" key={title}><strong>{en?eng:title}</strong><div>{list.map(([m,zh,english])=>{
     const level=daybook.find(([,kind])=>kind===m)?.[0]??0;
     const locked=['paint','welcome','gift','together'].includes(m)&&days<level;
     return <button type="button" key={m} data-motion={m} aria-pressed={m===chosen} disabled={locked} onClick={()=>play(m)}>
       {now.includes(m)&&<i/>}{en?english:zh}{locked&&' · '+level+(en?'d':'天')}</button>;
   })}</div></div>)}
 </div>;
}
const fur=['橘猫','狸花猫','三花猫','奶牛猫','黑猫'];
const furEn=['Ginger','Tabby','Calico','Tuxedo','Black'];
export type Kit=Partial<Pick<DailyOptions,'coat'|'collar'|'toy'>>;
export function CatPage({en,current,name,rename,preview,owned,settings}:{
 en:boolean;current:DailyOptions;settings:DailyOptions;name:string;rename:(name:string)=>void;preview:(k:Kit)=>void;owned:readonly string[]
}){
 const [draft,change]=useState(name);
 const value=Array.from(draft.replace(/[\x00-\x1f\x7f]/g,'').trim()).slice(0,12).join('');
 return <>
   <form className="wt-petname" onSubmit={e=>{e.preventDefault();if(value){rename(value);change(value);}}}>
      <label>{en?'Name':'小猫的名字'} <input maxLength={12} placeholder={en?'Up to 12 characters':'最多 12 个字'} value={draft} onChange={e=>change(e.target.value)}/></label>
      <button disabled={!value||value===name}>{en?'Save':'保存名字'}</button>
      <span>{en?'Only on this device':'仅本机可见'}</span>
   </form>
   <div className="wt-suits wt-fur">{coats.map((coat,i)=><button type="button" data-coat={coat} key={coat} aria-pressed={current.coat===coat} onClick={()=>preview({coat})}>
     <PetThumbnail style={{...current,coat,collar:'none',toy:'none'}}/><strong>{(en?furEn:fur)[i]}</strong>
     <small>{settings.coat===coat?(en?'Current':'当前毛色'):(en?'Free':'免费')}</small></button>)}</div>
   {(['collar','toy'] as const).map(k=><div key={k} className="wt-pocket-row wt-pet-shop"><strong>{k==='collar'?(en?'Accessory':'小猫配饰'):(en?'Play corner':'猫咪角落')}</strong>
     <div>{(k==='collar'?collars:toys).map(id=><button key={id} type="button" data-kit={k+'-'+id} aria-pressed={current[k]===id} onClick={()=>preview({[k]:id})}>
       {id==='none'?(en?'None':'不使用'):goods[id][en?1:0]}
       {id!=='none'&&<small>{owned.includes(partnerProduct(id))?(settings[k]===id?(en?'On':'使用中'):(en?'Owned':'已拥有')):goods[id][2].toLocaleString()+(en?' coins':' 金币')}</small>}
     </button>)}</div></div>)}
 </>;
}
const demoStates:[PortState,number,string,string,string,string][]=[
  ['working',1,'执行中','Running','蓝帆启航','Blue sail'],
  ['working',3,'多任务','Multiple','船队随行','Flotilla'],
  ['approval',1,'待确认','Approval','举起黄旗','Yellow flag'],
  ['done',0,'完成','Done','绿色对勾','Green tick'],
  ['failed',0,'失败','Failed','橙色叹号','Orange alert'],
  ['idle',0,'空闲','Idle','收起道具','Off duty'],
];
export function SignalPage({profile,onNavigate,waiting,en,signal,demo,play,hint,children}:{
  profile:string;onNavigate?:()=>void;waiting?:number;en:boolean;signal?:PortSignal;demo:boolean;play:(sample?:PortSignal)=>void;hint?:string;children:ReactNode;
}){
 const destination=signal&&!demo?singleTarget(liveTasks(),signal):undefined;
 const status=signal?portLabel(signal,en,demo?undefined:approvalCount(signal,waiting)):(en?'Link off':'联动已关闭');
 return <div className="wt-port-page">
   <div className="wt-signal-line">
     {children}
     <span role="status" aria-atomic="true">{demo?(en?'Preview · ':'效果演示 · '):signal?(en?'Live · ':'实时状态 · '):''}{status}</span>
     {destination&&<button type="button" onClick={async()=>{
       if(await navigate(liveTasks(),destination))onNavigate?.();else showTasks(profile,onNavigate);
     }}>{en?'Open conversation':'打开对应会话'}</button>}
     {signal&&!demo&&<button type="button" className="wt-sea-action" onClick={()=>showTasks(profile,onNavigate)}>{en?'Review tasks':'查看任务'}</button>}
     {demo&&<button type="button" onClick={()=>play()}>{en?'End preview':'结束演示'}</button>}
   </div>
   {hint&&<p className="wt-signal-hint">{hint}</p>}
   <p>{en?'Click a flag to return to a waiting conversation, or choose from several. When you come back, see what finished and what needs attention.':'点黄旗回到待确认的会话。多项同时等待时，可以从列表里选。离开后再回来，鲸鱼娘会汇总已完成和需要你处理的任务。'}</p>
   <div className="wt-port-demo" role="group" aria-label={en?'Preview Agent signals':'演示任务信号'}>
     {demoStates.map(([state,count,cn,eng,detail,desc])=><button type="button" key={cn}
       aria-label={en?eng:cn} aria-description={en?desc:detail}
       aria-pressed={demo&&signal?.state===state&&signal.count===count}
       onClick={()=>play({state,count,since:Date.now()})}>{en?eng:cn}<small>{en?desc:detail}</small></button>)}
   </div>
   <p>{en?'Try a signal above. Only the preview changes. Chat details stay private. Bubble reminders are separate.':'点选状态，只在上方预览。桌宠只接收状态和数量。会话标题默认隐藏，气泡提醒可单独设置。'}</p>
 </div>;
}
