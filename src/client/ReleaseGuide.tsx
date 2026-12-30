import {themes} from './year-story.ts';
import {useState} from 'react';
import pkg from '../../package.json' with {type:'json'};
import type {Snapshot} from './BadgeDialog.tsx';
import {readSurfaceRegion} from './platform.tsx';

const readKey=(profile:string)=>'whale-trail.seen-release.'+encodeURIComponent(profile);
export function useGuide(profile?:string){
 const [open,setOpen]=useState(false);
 const [seen,setSeen]=useState<string>();
 let fresh=!!profile&&seen!==profile;
 try{if(profile&&window.localStorage.getItem(readKey(profile))===pkg.version)fresh=false;}catch{}
 function show(next:boolean){
   setOpen(next);
   if(!profile)return;
   setSeen(profile);
   try{window.localStorage.setItem(readKey(profile),pkg.version);}catch{}
 }
 return {open,fresh,show};
}
type Lang={english:boolean};
export function ReleaseHint({english:en,show}:Lang&{show:(next:boolean)=>void}){
 return <aside className="wt-guide-note">
   <button onClick={()=>show(true)}><b>v{pkg.version}</b><strong>{en?'What’s new':'潮汐来信'}</strong>
   <span>{en?'Annual letter, fish companions and photo album':'年度来信、特别伙伴与鱼缸时光相册'}</span><i aria-hidden="true">→</i></button>
   <button aria-label={en?'Dismiss update':'收起新版提示'} onClick={()=>show(false)}>×</button>
 </aside>;
}
export type Destination='routes'|'forms'|'signals'|'scenes'|'annual'|'settings'|'collection'|'shop'|'backup'|'aquarium';
export function ReleaseGuide({english:en,data,go,back}:Lang&{data:Snapshot;go:(dest:Destination)=>void;back:()=>void}){
 const t=(zh:string,eng:string)=>en?eng:zh;
 const active=data.years?.some(y=>y.days||y.dialogues||y.tokens||y.badges);
 const notes:[Destination,string,string,string][]=[
  ['collection',t('陪你长大的鱼','Your closest fish'),t('在航海收藏册里选最多三位伙伴，为它们取一个名字。','Choose and name up to three companions in the collection.'),t('选伙伴','Choose')],
  ['routes',t('回游航线','Return voyages'),t('回看重访旧会话、多个 Agent 协作的瞬间。','Replay the stories of your return visits and agent teamwork.'),t('去回游','View log')],
  ['forms',t('特殊形态','Rare forms'),t('发现 12 款新形态，试试让小丑鱼披上珊瑚花纹。','Discover 12 new looks, including a coral pattern for your clownfish.'),t('看形态','View forms')],
  ['scenes',t('自由布景','Arrange your scene'),t('拖动灯塔，摆好珊瑚，用布景码分享这片海。','Arrange the reef and share a scene code with friends.'),t('去布景','Arrange')],
  ['signals',t('鲸鱼娘的船队','The keeper’s fleet'),t('蓝帆代表工作中，等待你确认时她会举起黄旗。','Blue sails mean work is underway. A yellow flag asks for your attention.'),t('演示信号','See signals')],
  ['aquarium',t('鱼缸时光相册','Tank photo album'),t('保存这一刻，对照第一次开缸时的模样。','Keep a moment and compare it with your first tank.'),t('我的鱼缸','My tank')]
 ];
 return <section className="wt-guide-page">
  <button className="wt-back-link" type="button" onClick={back}>‹ {t('返回','Back')}</button>
  <div className="wt-guide-cover" style={{backgroundImage:'linear-gradient(90deg,#061832f7 0%,#071a36c9 32%,#061c3522 91%),url("'+themes[1]!.url+'")'}}>
   <small>WHALE TRAIL　/　v{pkg.version}</small>
   <h2>{t('潮汐来信','Letters from the tide')}</h2>
   <p>{active?t('找回你反复打磨的那件事，读一封写给明年的信。','Rediscover a thread you returned to and open a letter to next year.'):t('完成第一轮对话，开启你的年度航海回顾。','Complete your first round to start a year at sea.')}</p>
   {active?<button type="button" onClick={()=>go('annual')}>{t('翻开护照','My passport')} <span aria-hidden="true"> →</span></button>:null}
  </div>
  {notes.map(([dest,title,desc,cta],i)=><div className="wt-guide-row" key={dest}>
    <small aria-hidden="true">0{i+1}</small>
    <div><strong>{title}</strong><p>{desc}</p></div>
    <button type="button" onClick={()=>go(dest)}>{cta}<span aria-hidden="true"> ›</span></button>
  </div>)}
  <Support data={data} english={en}/>
 </section>;
}

export function Support({data,english:en}:Lang&{data:Snapshot}){
 const t=(zh:string,eng:string)=>en?eng:zh;
 let surface=false;
 try{surface=!!readSurfaceRegion(document)&&typeof window.CSS?.supports==='function'&&!!document.querySelector('[data-whale-trail-surface]');}catch{}
 return <details className="wt-support">
  <summary>{t('本机兼容性检查','Compatibility check')}</summary>
  <dl>{[
   [t('鲸迹版本','Whale Trail'),'v'+pkg.version],
   [t('账本连接','Ledger'),t('已连接','Connected')],
   [t('自动备份接口','Automatic backup'),data.backupInfo?t('可用','Available'):t('需重启或更新插件','Restart or update the plugin')],
   [t('新会话视窗','New chat aquarium'),surface?t('已挂载','Mounted'):t('未挂载，请在新会话检查显示开关','Not mounted. Check visibility in a new chat.')],
   [t('跨应用桌面伙伴','Desktop companion'),data.partner?.available?t('检测到配套程序','Helper detected'):t('可用馆内模式','In-app mode available')]
  ].map(([name,status])=><div key={name}><dt>{name}</dt><dd>{status}</dd></div>)}</dl>
  <p>{t('仅检查当前窗口和已连接的本地功能。若宿主布局变化，鲸迹会保留原生输入区。','Only this window and local capabilities are checked. Unknown layouts keep the original composer.')}</p>
 </details>;
}
