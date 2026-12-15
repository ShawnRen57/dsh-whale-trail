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
   <button onClick={()=>show(true)}><b>v{pkg.version}</b><strong>{en?'What’s new':'轻装出航'}</strong>
   <span>{en?'Frame limits, privacy and snapshots':'帧率调节、会议模式和自动备份'}</span><i aria-hidden="true">→</i></button>
   <button aria-label={en?'Dismiss update':'收起新版提示'} onClick={()=>show(false)}>×</button>
 </aside>;
}
export type Destination='settings'|'collection'|'shop'|'backup'|'aquarium';
export function ReleaseGuide({english:en,data,go,back}:Lang&{data:Snapshot;go:(dest:Destination)=>void;back:()=>void}){
 const t=(zh:string,eng:string)=>en?eng:zh;
 const notes:[Destination,string,string,string][]=[
  ['settings',t('流畅与省电','Playback'),t('选 30、60 帧或低功耗。鱼群密集时自动减负，窗口隐藏后暂停绘制。','Choose 30 FPS, 60 FPS or low power. Busy scenes adapt and hidden aquariums pause.'),t('调整画质','Playback settings')],
  ['settings',t('会议模式','Meeting mode'),t('共享屏幕前，点显示屏或弹窗顶部的眼睛，隐藏薪资和个人统计。','Click the eye in the display or dialog to hide activity and pay while sharing your screen.'),t('显示屏','Display')],
  ['backup',t('留住第一次相遇','Keep your discoveries'),t('备份可带走共栖和奇观记录。导入前可以先看差异，也可以查看本机自动备份。','Back up sightings and wonders. Compare changes before merging or open a local backup.'),t('查看备份','View backups')],
  ['collection',t('快速找鱼','Find a fish'),t('按中英文名称找生物，在鱼缸里快速切换保存的布景。','Search in English or Chinese, then switch saved scenes from your tank.'),t('打开收藏册','Voyage')],
  ['shop',t('海洋商店','Ocean shop'),t('为喜欢的物品设定攒币目标，看看新景框，找到已布置的陈设。','Set savings goals, browse aquarium frames and locate placed decorations.'),t('逛商店','Visit shop')]
 ];
 return <section className="wt-guide-page">
  <button className="wt-back-link" type="button" onClick={back}>‹ {t('返回','Back')}</button>
  <h2>{t('轻装出航','Smooth sailing')} <small>v{pkg.version}</small></h2>
  {notes.map(([dest,title,desc,cta])=><div className="wt-guide-row" key={title}>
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
