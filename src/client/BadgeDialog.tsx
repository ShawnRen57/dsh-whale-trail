import {BackupPanel} from './BackupPanel.tsx';
import type {BackupApi,BackupInfo} from './backup-api.ts';
import {badgeName} from './badge-names.ts';
import {useMeeting} from './meeting.ts';
import {ShieldButton,PrivateView} from './MeetingControls.tsx';
import {ReleaseGuide,ReleaseHint,useGuide,type Destination} from './ReleaseGuide.tsx';
import pkg from '../../package.json' with {type:'json'};
import {useCallback,useEffect,useMemo,useRef,useState,type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {usePrintedPlates} from './plates.ts';
import {useModalLayer} from './platform.tsx';
import {BadgeIcon} from './BadgeIcon.ts';
import {RefreshIcon,CloseIcon} from './HeaderIcons.tsx';
import {Laurel} from './Laurel.tsx';
import type {LedgerView,BadgeView} from '../engine.ts';
import type {Copy} from './locales.ts';
import type {Preferences} from '../collection.ts';
import type {EconomyView} from '../economy.ts';
import {festivalGroup,type FestivalGroup} from './journal.ts';
import {useJournalDay} from './encounters.ts';
import {rememberTank} from './tank-album.ts';
import {FirstLagoon,useBadgeArt} from './voyage-tools.tsx';
import {YearAtSea,ReviewLink} from './YearAtSea.tsx';
import {OceanShop} from './OceanShop.tsx';
import {WorkSettings} from './work-settings.tsx';
import {CHAPTERS} from '../collection.ts';
const displayResidents=CHAPTERS.flatMap(chapter=>chapter.rewards);
import {VoyageCollection} from './VoyageCollection.tsx';
import type {PartnerCall,PartnerStatus} from '../partner.ts';
import type {PersonaOutfit} from '../partner-catalog.ts';
import {PartnerPanel} from './PartnerPanel.tsx';
import {initPartner} from './partner-store.ts';
import {AquariumEditor} from './AquariumEditor.tsx';
export interface Snapshot extends LedgerView {backupInfo?:BackupInfo;newReef?:boolean;partner?:PartnerStatus;art:Record<string,string>;preferences:Preferences;economy?:EconomyView;profileId?:string;previewAquarium?:Preferences['aquarium'];}
export interface InstrumentStatus {economy:EconomyView;badgeCount:number;profileId:string;dialogues?:number;reefStamp?:string}
export interface Api extends BackupApi {
  previewLetter?(profile:string,year:number,english:boolean):Promise<import('../letter-model.ts').LetterPreview|null>;
  composeLetter?(profile:string,year:number,english:boolean,ticket:string):Promise<import('../year-tide.ts').Verse|null>;
  reviewYear?(profile:string,year:number):Promise<Snapshot>;yearSpend?(profile:string,year:number):Promise<import('../year-spend.ts').YearSpend>;partner?:PartnerCall;badgeArt?(ids:string[]):Promise<Record<string,string>>;saveAquarium?(settings:Preferences['aquarium'],equipped?:string[]):Promise<Snapshot>;aquariumStatus():Promise<InstrumentStatus>;buyItem(itemId:string,equipped?:boolean):Promise<Snapshot>;equipItem(itemId:string,equipped:boolean):Promise<Snapshot>;snapshot():Promise<Snapshot>;savePreferences(preferences:Preferences):Promise<Snapshot>;savePreviewAquarium(aquarium:Preferences['aquarium']):Promise<Snapshot>;}
const families=['days','streak','tokens','dialogues','exploration','mbti','hidden'] as const;
const hiddenPlaceholder='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><circle cx="128" cy="128" r="117" fill="#f1f0ec" stroke="#9ba3af" stroke-width="7"/><circle cx="128" cy="128" r="102" fill="none" stroke="#b6bbc3" stroke-width="2" stroke-dasharray="4 6"/><path d="M101 102a27 27 0 1 1 43 22c-12 8-16 10-16 26" fill="none" stroke="#9099a6" stroke-width="12" stroke-linecap="round"/><circle cx="128" cy="176" r="7" fill="#9099a6"/><path d="M50 187q78 42 156 0" fill="none" stroke="#b6bbc3" stroke-width="3"/></svg>');
function how(b:BadgeView,copy:Copy):string|undefined {
 if (b.family==='mbti')return copy.title==='我的徽章'?
   '年度满 3 轮完整对话后，打开年度航海回顾，协作记录对应 '+b.value+' 时自动获得。可用金币购买同款装扮。':
   'Open a year in review with at least 3 complete rounds and a '+b.value+' result. Unlocks the matching outfit for purchase.';
 if (!b.how || copy.title === '我的徽章') return b.how;
 if (b.family === 'festival') {
   return b.festivalDate
     ? `Use Harness on ${b.festivalDate} (${b.label}).`
     : copy.howFestival.replace('{name}',b.label).replace('{n}',String(b.threshold));
 }
 const n = b.threshold.toLocaleString('en-US');
 if (b.family === 'exploration') {
   if (b.id.startsWith('exploration.tools.')) return `Successfully use ${n} different tools in completed human–Agent rounds.`;
   if (b.id.startsWith('exploration.sessions.')) return `Complete human–Agent rounds in ${n} different conversations.`;
   if (b.id.startsWith('exploration.revisit.')) return `Complete a round in the same conversation on ${n} different calendar days.`;
   return 'Successfully compact context, then start and complete another human–Agent round.';
 }
 const descriptions:Record<string,string> = {days:copy.howDays,streak:copy.howStreak,tokens:copy.howTokens,dialogues:copy.howDialogues};
 return descriptions[b.family]?.replaceAll('{n}',n);
}
/** Locked hidden badges intentionally receive no artwork URL or unlock text. */
export function BadgeCard({badge,art,copy,zone,edition=false}:{badge:BadgeView;edition?:boolean;art:Record<string,string>;copy:Copy;zone:string}){
 const [show,setShow]=useState(false);const tip=useRef<HTMLDivElement>(null);const item=useRef<HTMLDivElement>(null);const locked=badge.achievedAt===undefined;const secret=badge.family==='hidden';
 const reserved=locked&&secret&&(badge.id==='hidden.cross-host'||badge.id==='hidden.nesting-dolls');
 const title=badgeName(badge,copy.title!=='我的徽章')+(reserved?(copy.title==='我的徽章'?' · 预留':' · Reserved'):'');
 const description=locked&&secret?undefined:how(badge,copy);const date=badge.achievedAt===undefined?undefined:new Intl.DateTimeFormat(copy.title==='我的徽章'?'zh-CN':'en-GB',{timeZone:zone,dateStyle:'medium'}).format(badge.achievedAt);
 const id=(edition?'wt-tip-edition-':'wt-tip-')+badge.id.replaceAll('.','-');
 return <div className="wt-card" ref={item} tabIndex={0} data-badge-id={badge.id} data-locked={locked} aria-label={`${title}${date?', '+copy.found+' '+date:''}`} aria-describedby={description?id:undefined}
 onMouseEnter={()=>setShow(true)} onMouseLeave={()=>setShow(false)} onFocus={()=>setShow(true)} onBlur={()=>setShow(false)}>
 <img className={locked&&!secret?'wt-badge wt-gray':'wt-badge'} src={locked&&secret?hiddenPlaceholder:art[badge.id]} alt="" loading="lazy" draggable={false}/>
 <div className="wt-badge-name">{title}</div> {date?<div className="wt-earned-date">{date}</div>:edition&&<time className="wt-earned-date" dateTime={badge.festivalDate}>{badge.festivalDate}</time>}
 {description&&<div ref={tip} id={id} role="tooltip" className="wt-tooltip" data-visible={show}>{description}</div>}
 </div>;
}
/** Keep cards mounted across filters so the badge image observer can load them on demand. */
function FestivalShelf({data,copy,art,day}:{data:Snapshot;copy:Copy;art:Record<string,string>;day:string}){
 const en=copy.title!=='我的徽章';
 const [choice,select]=useState<FestivalGroup>();
 const [expanded,expand]=useState(false);
 const badges=[...data.earned,...data.unearned].filter(b=>b.family==='festival');
 if(!badges.length)return null;
 const categories:[FestivalGroup,string][]=[
   ['today',en?'Today':'今日限定'],['upcoming',en?'Upcoming':'即将到来'],['earned',en?'Earned':'已获得'],
   ['missed',en?'Missed this year':'本年错过'],['archive',en?'Past years':'往年馆藏']
 ];
 const counts=new Map(categories.map(([id])=>[id,badges.filter(b=>festivalGroup(b,day)===id).length]));
 const selected=choice??categories.find(([id])=>counts.get(id))?.[0]??'today';
 const show=(badge:BadgeView)=>festivalGroup(badge,day)===selected;
 const compare=(a:BadgeView,b:BadgeView)=>(selected==='upcoming'?1:-1)*(a.festivalDate??'').localeCompare(b.festivalDate??'');
 const matching=badges.filter(show).sort(compare);
 const page=new Set(expanded?matching:matching.slice(0,4));
 const years=[...new Set(badges.map(b=>b.threshold))].sort((a,b)=>b-a);
 return <section aria-labelledby="wt-calendar-title" className="wt-calendar">
   <div className="wt-section-heading"><h2 id="wt-calendar-title">{copy.festival}</h2>
     <time dateTime={day}>{day} · {data.timezone}</time>
   </div>
   <div role="group" aria-label={en?'Festival view':'节日徽章分类'} className="wt-journal-filters">
     {categories.map(([id,label])=><button type="button" key={id} aria-pressed={id===selected} onClick={()=>{select(id);expand(false);}}>
       {label}<small>{counts.get(id)}</small>
     </button>)}
   </div>
   {!counts.get(selected)&&<p role="status">{{
     today:en?'No special edition today. Explore upcoming dates.':'今天没有限定徽章，可以先看看即将到来的节日。',
     upcoming:en?'No upcoming editions in this calendar.':'当前日历里暂无后续限定徽章。',
     earned:en?'Use Harness on a festival date to collect your first stamp.':'在节日当天有效使用 Harness，即可收藏第一枚节日印章。',
     missed:en?'No missed stamps this year.':'今年还没有错过的节日徽章。',
     archive:en?'No uncollected stamps from past years.':'往年没有未收集的节日徽章。'
   }[selected]}</p>}
   <div className="wt-calendar-years">
     {years.map(year=>{
       const list=badges.filter(b=>b.threshold===year).sort(compare);
       const count=list.filter(show).length;
       return <section key={year} className="wt-family" hidden={!list.some(b=>page.has(b))} style={{order:selected==='upcoming'?year:-year}} aria-label={copy.festival+' · '+year}>
         <h3>{year}<span>{count}</span></h3>
         <div className="wt-grid">{list.map(b=><div key={b.id} hidden={!page.has(b)}>
           <BadgeCard badge={b} art={art} copy={copy} zone={data.timezone} edition/>
         </div>)}</div>
       </section>;
     })}
   </div>
   {matching.length>4&&<button className="wt-extend" aria-expanded={expanded} type="button" onClick={()=>expand(!expanded)}>
     {expanded?(en?'Show fewer':'收起'):(en?'Show all ':'展开全部 ')+matching.length+(en?' stamps':' 枚')}
   </button>}
 </section>;
}
/** The 800×800 geometry follows the shipped SettingsRoot panel exactly. */
type DialogTab='badges'|'collection'|'aquarium'|'shop'|'partners'|'settings';
export function BadgeDialog({api,copy,onClose,initialTab='badges'}:{api:Api;copy:Copy;onClose:()=>void;initialTab?:DialogTab}){
 const meeting=useMeeting();
 const [tab,changeTab]=useState<DialogTab>(initialTab);
 const [annual,setAnnual]=useState(false);
 const [wardrobeEntry,selectSuit]=useState<PersonaOutfit>();
 const [entry,selectEntry]=useState<Destination>();
 const setTab=(key:DialogTab)=>{selectEntry(undefined);selectSuit(undefined);if(guide.open)guide.show(false);setAnnual(false);changeTab(key);};
 const scroll=useRef<HTMLDivElement>(null);
 const [data,setData]=useState<Snapshot>();const [failed,setFailed]=useState(false);const [message,setMessage]=useState('');const panel=useRef<HTMLDivElement>(null);const alive=useRef(true);const epoch=useRef(0);
 const guide=useGuide(data?.profileId);
 const reviewYear=useCallback(async(profile:string,year:number)=>{
   const revision=++epoch.current;
   const next=await api.reviewYear!(profile,year);
   if(alive.current&&revision===epoch.current&&next.profileId===profile)setData(next);
   return next;
 },[api]);
 // Replace the scroll layer on navigation so Chromium cannot reuse rasterized tiles from the previous panel.
 // The annual shortcut can land on a tab past the edge of a narrow dialog.
 useEffect(()=>{
   const nav=panel.current?.querySelector<HTMLElement>('.wt-tabs');
   const current=nav?.querySelector<HTMLElement>('button[aria-pressed=true]');
   if(!nav||!current||nav.scrollWidth<=nav.clientWidth)return;
   const bounds=nav.getBoundingClientRect(),item=current.getBoundingClientRect();
   nav.scrollLeft+=Math.min(0,item.left-bounds.left)+Math.max(0,item.right-bounds.right);
 },[tab,meeting,guide.open]);
 const pageKey=meeting?'private':guide.open?'guide':annual?'annual':tab;
 const go=(dest:Destination)=>{
   if(dest==='annual'){setTab('badges');setAnnual(true);return;}
   if(dest==='routes'||dest==='forms'){setTab('collection');selectEntry(dest);return;}
   if(dest==='signals'){setTab('partners');selectEntry(dest);return;}
   if(dest==='scenes'||dest==='aquarium'||dest==='reef'){setPreview(false);setTab('aquarium');selectEntry(dest);return;}
   if(dest==='backup'){
     setTab('settings');
     window.requestAnimationFrame(()=>scroll.current?.querySelector('.wt-backups button')?.scrollIntoView?.({block:'center'}));
   }else setTab(dest);
 };
 const load=async()=>{const revision=++epoch.current;setFailed(false);try{const v=await api.snapshot();if(alive.current&&revision===epoch.current){initPartner(v);setData(v);}}catch(error){console.error('[whale-trail] snapshot failed',error instanceof Error?error.message:String(error));if(alive.current&&revision===epoch.current)setFailed(true);}};
 useEffect(()=>{alive.current=true;void load();return()=>{alive.current=false;};},[api]);
 useModalLayer(panel,true,onClose);
 useEffect(()=>{if(data) rememberTank(data);},[data]);
 usePrintedPlates(panel,meeting||guide.open?'badges':tab);
 const today=useJournalDay(data?.timezone??'Asia/Shanghai');
 const groups=data?families.map(family=>({label:copy[family],badges:data.unearned.filter(b=>b.family===family)})):[];
 const [preview,setPreview]=useState(false);
 const [editing,setEditing]=useState<Preferences['aquarium']>();
 const pendingEdits=useRef(0),editVersion=useRef(0);
 const aquarium=useMemo(()=>data?.preferences && {...data.preferences,aquarium:preview
   ? {...data.preferences.aquarium,enabled:true,selected:displayResidents}
   : editing??data.preferences.aquarium},[data,preview,editing]);
 const english=copy.title!=='我的徽章';
 const saveAquarium=async(p:Preferences,equipped?:string[])=>{
   const revision=++editVersion.current;
   pendingEdits.current++;++epoch.current;setEditing(p.aquarium);setMessage('');
   try {
     const v=api.saveAquarium?await api.saveAquarium(p.aquarium,equipped):await api.savePreferences(p);
     if(alive.current){++epoch.current;setData(v);}
   } catch {
     if(alive.current && revision===editVersion.current)setMessage(copy.operationFailed);
     throw Error('Aquarium could not be saved');
   } finally {
     pendingEdits.current--;
     if(alive.current && !pendingEdits.current)setEditing(undefined);
   }
 };
 const plates=useBadgeArt(api,data,!meeting&&!guide.open&&!failed&&tab==='badges'&&!annual,scroll);
 const body:ReactNode=meeting?<PrivateView english={english} close={onClose}/>:failed?<div className="wt-state" role="alert"><p>{copy.failed}</p><button onClick={()=>void load()}>{copy.retry}</button></div>:!data?<div className="wt-state" role="status">{copy.loading}</div>:guide.open?<ReleaseGuide data={data} go={go} back={()=>guide.show(false)} english={english}/>:<>
  {tab==='badges'&&annual&&<YearAtSea data={data} api={api} english={english} reviewYear={reviewYear} wardrobe={item=>{setTab('partners');selectSuit(item);}} back={()=>setAnnual(false)}/>}
  {tab==='badges'&&!annual&&<>
  {guide.fresh&&<ReleaseHint english={english} show={guide.show}/>}
  <FirstLagoon key={data.profileId} data={data} save={saveAquarium} english={english} open={started=>{if(started&&document.querySelector('[data-whale-instrument]')){onClose();return;}setPreview(false);setTab('aquarium');}}/>
  {data.years?.some(y=>y.days>0||y.dialogues>0||y.badges>0||y.tokens>0)&&<ReviewLink years={data.years} english={english} open={()=>setAnnual(true)}/>}
  <div className="wt-summary">{[
   ['badges',data.earned.length,copy.badgeTotal],
   ['days',data.metrics.days,copy.activityDays],
   ['bestStreak',data.metrics.bestStreak,copy.bestStreakDays],
   ['streak',data.metrics.streak,copy.streakDays],
   ['tokens',data.metrics.tokens.toLocaleString('en-US'),copy.tokenTotal],
   ['dialogues',data.metrics.dialogues,copy.dialogueTotal]
  ].map(([id,n,label])=><div className="wt-stat" data-metric={id} key={id}>
   <div className="wt-stat-value"><Laurel side="left"/><b title={String(n)} style={{fontSize:Math.min(30,104/(String(n).length*.62))}}>{n}</b><Laurel side="right"/></div>
   <span className="wt-stat-label">{label}</span>
  </div>)}</div>
  <p className="wt-dialogue-hint">{copy.dialogueHint}</p>
  {plates.failed&&<p className="wt-warning" role="alert">{english?'Some images failed to load. Refresh to retry.':'部分徽章图片未能载入，请点击顶部刷新重试。'}</p>}
  {data.warnings.filter(w=>w!=='usage').map(w=><p key={w} className="wt-warning" role="status">{w==='web-import'?(english?'Imported web conversations are excluded. New rounds in Harness count normally.':'已排除网页版导入的历史对话。在 Harness 里继续的对话会正常统计。'):w==='history'?copy.history:w==='dialogues'?copy.dialogueHistory:copy.clock}</p>)}
  <section aria-labelledby="wt-earned"><div className="wt-section-heading"><h2 id="wt-earned">{copy.title}</h2></div>
   {data.earned.length?<div className="wt-grid">{data.earned.map(b=><BadgeCard key={b.id} badge={b} art={plates.art} copy={copy} zone={data.timezone}/>)}</div>:<div className="wt-empty"><span aria-hidden="true">～</span><p>{copy.empty}</p><small>{copy.emptyHint}</small></div>}
  </section>
  <FestivalShelf data={data} day={today} copy={copy} art={plates.art}/>
  <section aria-labelledby="wt-unearned"><div className="wt-section-heading"><h2 id="wt-unearned">{copy.unearned}</h2><span>{groups.reduce((total,g)=>total+g.badges.length,0)}</span></div>
   {groups.filter(g=>g.badges.length).map(g=><section className="wt-family" key={g.label} aria-label={g.label}><h3>{g.label}<span>{g.badges.length}</span></h3><div className="wt-grid">{g.badges.map(b=><BadgeCard key={b.id} badge={b} art={plates.art} copy={copy} zone={data.timezone}/>)}</div></section>)}
  </section>
  </>}
  {tab==='collection'&&<VoyageCollection timezone={data.timezone} dialogueDays={data.dialogueDays} initialPage={entry==='routes'?1:entry==='forms'?2:0} voyage={data.voyage} profile={data.profileId} preferences={editing?{aquarium:editing}:data.preferences} onSave={saveAquarium} collection={data.collection} localPreview={!!data.previewAquarium} english={copy.title!=='我的徽章'} onAquarium={()=>{setPreview(false);setTab('aquarium');}}/>}
  {tab==='aquarium'&&aquarium&&<>
    {<div className="wt-tank-modes" role="group" aria-label={english?'Tank mode':'鱼缸模式'}>
      <button type="button" aria-pressed={!preview} onClick={()=>{setPreview(false);}}>{english?'My earning tank':'我的鱼缸'}</button>
      <button type="button" aria-pressed={preview} onClick={()=>{setPreview(true);}}>{english?'Full collection preview':'全图鉴预览'}</button>
      <small>{preview?(english?'Display only · your own tank stays as arranged.':'仅供观赏，新对话页展示我的鱼缸。'):(english?'Changes sync to new conversations.':'修改会同步到新对话页。')}</small>
    </div>}
     {<AquariumEditor initialPane={entry==='scenes'||entry==='reef'?entry:undefined} data={data} day={today} profileId={data.profileId} revisit={data.earned.some(b=>b.id==='exploration.revisit.3')} preferences={aquarium} collection={data.collection} localPreview={preview} studyControls={!!data.previewAquarium} equipped={data.economy?.equipped} onSave={saveAquarium} english={english}/>}</>}
  {tab==='shop'&&<OceanShop onPartner={()=>setTab('partners')} data={data} api={api} onChange={v=>{++epoch.current;setData(v);}} onTank={()=>{setPreview(false);setTab('aquarium');}} english={english}/>}
  {tab==='partners'&&<PartnerPanel onNavigate={onClose} initialSignals={entry==='signals'} initialOutfit={wardrobeEntry} data={data} key={'partner-'+data.profileId} api={api} onChange={v=>{++epoch.current;setData(v);}} english={english}/>}
  {tab==='settings'&&(data.profileId?<WorkSettings key={'display-'+data.profileId} profile={data.profileId} english={english}/>:<p role="status">{english?'Reconnect Harness to configure this profile.':'请重新连接 Harness，再设置当前档案的显示屏。'}</p>)}
  {!annual&&<BackupPanel key={'backup-'+data.profileId} data={data} api={api} copy={copy} onChange={v=>{++epoch.current;setData(v);}}/>}
 </>;
 return createPortal(<div className="wt-overlay" data-testid="whale-trail-dialog"><div className="wt-mask" onClick={onClose}/><div ref={panel} role="dialog" aria-modal="true" aria-labelledby="wt-title" className="wt-panel"><header><h1 id="wt-title"><BadgeIcon size={22}/><span>{copy.dialogTitle}</span></h1><div className="wt-header-actions">{!meeting&&<><ShieldButton english={english}/><button onClick={()=>void load()} aria-label={copy.refresh} title={copy.refresh}><RefreshIcon/></button></>}<button onClick={onClose} aria-label={copy.close} title={copy.close}><CloseIcon/></button></div></header>{!meeting&&<nav className="wt-tabs" aria-label={copy.title==='我的徽章'?'鲸迹功能':'Whale Trail sections'}>{([['badges',copy.title==='我的徽章'?'我的徽章':'Badges'],['collection',copy.title==='我的徽章'?'航海收藏册':'Voyage'],['aquarium',copy.title==='我的徽章'?'水族馆':'Aquarium'],['shop',english?'Ocean shop':'海洋商店'],['partners',english?'Companions':'伙伴'],['settings',english?'Display':'显示屏']] as const).map(([key,label])=><button key={key} aria-pressed={!guide.open&&tab===key} onClick={()=>setTab(key)}>{label}</button>)}</nav>}<div key={pageKey} ref={scroll} className="wt-scroll">{body}</div><footer><span>{!meeting&&<button className="wt-version" disabled={!data} aria-expanded={guide.open} onClick={()=>guide.show(!guide.open)}><b className="wt-build">v{pkg.version}</b>{english?'What’s new':'更新说明'}</button>}<span className="wt-local-note">{copy.readOnly}</span></span><span role="status">{!meeting&&message}</span></footer></div></div>,document.body);
}
