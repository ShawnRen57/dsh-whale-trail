import voyageRouteStyles from './voyage-route.css';
import annualStyle from './year-at-sea.css';
import backupStyles from './backup.css';
import updateStyles from './update.css';
import {bindSpriteReader} from './sheets.ts';
import {WorkInbox} from './WorkInbox.tsx';
import {registerPort} from './PortSignal.tsx';
import {Component,createContext,useSyncExternalStore,useContext,useCallback,useEffect,useRef,useState,type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import type {Context} from '@deepseek-ai/cordis';
import {TYPERT_REMOTE,type Request} from '../remote.ts';
import {BadgeDialog,type Snapshot} from './BadgeDialog.tsx';
import {createClientApi} from './api.ts';
import type {Preferences} from '../collection.ts';
import {addBadgeMenu,watchAccountMenu,type AccountMenuSeat} from './menu-adapter.ts';
import {BadgeIcon} from './BadgeIcon.ts';
import {createPreferencesStore,installOptionalOverlay,installOptionalSlot,PageAquarium,publishPreferences,type OptionalSlots,type SurfaceRegion} from './platform.tsx';
import {Aquarium} from './Aquarium.tsx';
import {en,zh} from './locales.ts';
import {PixelInstrument,type InstrumentTab} from './PixelInstrument.tsx';
import type {EconomyView} from '../economy.ts';
import {WatchButton} from './WaterControls.tsx';
import {initPartner,PartnerLink} from './partner-store.ts';
import partnerStyles from './partner.css';
import seasons from './seasons.css';
import journal from './journal.css';
import style from './style.css';
import guideStyle from './voyage.css';
import habitatStyle from './habitat.css';
import lagoonStyle from './lagoon.css';
import tankAlbumStyle from './tank-album.css';
import {reefStamp} from '../reef.ts';
import reefStyle from './reef-journal.css';
import friendStyle from './fish-friends.css';
import {captureFirstEncounter,rememberTank} from './tank-album.ts';
import {canPreviewLagoon} from './lagoon.ts';
import {rememberEncounter} from './encounters.ts';
interface Observable {getSnapshot():{active:string};subscribe(fn:()=>void):()=>void;}
interface ClientContext extends Context {
 remote:{$mount(info:typeof TYPERT_REMOTE):Promise<()=>void>;whaleTrail:{request(request:Request):Promise<{ok:true;value:unknown}|{ok:false;error:Error}>}};
 locale:Observable;
 slots:OptionalSlots;
}
interface LauncherProps {useWhaleLocale:<T>(select:(snapshot:{active:string})=>T)=>T;[key:string]:unknown;}
export const inject=['slots','locale','remote'];
/** Remote contribution is required; each optional page surface has its own capability boundary. */
export async function apply(base:Context):Promise<void>{const ctx=base as ClientContext;if(typeof ctx.remote?.$mount!=='function')return;
 let unmount:()=>void;
 try{unmount=await ctx.remote.$mount(TYPERT_REMOTE);}catch{console.warn('[whale-trail] host RPC unavailable');return;}
 ctx.effect(()=>unmount,'whale-trail: RPC contribution');ctx.plugin({name:'whale-trail-surface',inject:['slots','locale','remote','remote.whaleTrail'],apply:install});}
// An optional overlay must never break the host composer or the other controls.
class SurfaceBoundary extends Component<{children:ReactNode}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?null:this.props.children;}
}
const getLanguage=()=>document.documentElement.lang||navigator.language||'zh';
function watchLanguage(changed:()=>void){
 if(typeof MutationObserver!=='function')return()=>{};
 const observer=new MutationObserver(changed);
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 return ()=>observer.disconnect();
}
function usePageCopy(){return useSyncExternalStore(watchLanguage,getLanguage,getLanguage).toLowerCase().startsWith('zh')?zh:en;}
const OpenInstrument=createContext<(tab:InstrumentTab)=>void>(()=>{});
interface PagePreferences extends Preferences {
  dialogues?:number;reefStamp?:string;
  economy?:EconomyView;badgeCount?:number;profileId?:string;revisit?:boolean;starter?:boolean;timezone?:string;
}
function displayPreferences(data:Snapshot):PagePreferences {
 initPartner(data);
 rememberTank(data);
 return {...data.preferences,dialogues:data.metrics.dialogues,reefStamp:reefStamp(data.reef?.look),timezone:data.timezone,economy:data.economy,badgeCount:data.earned.length,starter:canPreviewLagoon(data),revisit:data.earned.some(b=>b.id==="exploration.revisit.3"),profileId:data.profileId};
}
function AquariumBackground({preferences,mode,region,backgroundHost}:{preferences:PagePreferences;region?:SurfaceRegion;backgroundHost?:HTMLElement;mode:'full'|'composer'|'preview'}){
 const english=usePageCopy()===en;
 return <><Aquarium timezone={preferences.timezone} profile={preferences.profileId} variant="pixel" revisit={preferences.revisit} onEncounter={id=>{
    if(mode==='full')captureFirstEncounter(id,preferences.profileId,preferences.timezone,preferences.aquarium,preferences.economy?.equipped);
    rememberEncounter(id,preferences.profileId);
  }} equipped={preferences.economy?.equipped} preferences={preferences.aquarium} mode={mode} region={region} backgroundHost={backgroundHost}/>
  {mode==='full'&&preferences.aquarium.enabled&&<WatchButton home english={english} profile={preferences.profileId} timezone={preferences.timezone} tank={preferences.aquarium} equipped={preferences.economy?.equipped} revisit={preferences.revisit}/>}</>;
}
function install(base:Context):void{const ctx=base as ClientContext;
 ctx.effect(()=>bindSpriteReader(async digest=>{
   const result=await ctx.remote.whaleTrail.request({type:'sprite',digest});
   if(!result.ok)throw Error('Sprite not available');
   return result.value;
 }),'whale-trail: local sprite reader');
 ctx.effect(()=>registerPort(ctx),'whale-trail: local session navigation');
 const css=document.createElement('style');css.textContent=[style,habitatStyle,guideStyle,seasons,journal,partnerStyles,backupStyles,updateStyles,voyageRouteStyles,annualStyle,lagoonStyle,tankAlbumStyle,friendStyle,reefStyle].join('\n');css.dataset.whaleTrail='';document.head.append(css);ctx.effect(()=>()=>css.remove(),'whale-trail: stylesheet');
 const api=createClientApi(request=>ctx.remote.whaleTrail.request(request),data=>publishPreferences(displayPreferences(data)));
 ctx.effect(()=>()=>api.disposeBackups?.(),'whale-trail: local observation mirror');
 const preferencesStore=createPreferencesStore(async()=>displayPreferences(await api.snapshot()));
 function InstrumentSurface({preferences}:{preferences:PagePreferences}){
   const open=useContext(OpenInstrument);
   const [live,setLive]=useState<{economy?:EconomyView;badges?:number;profile?:string}>();
   const counter=useRef(0);
   const copy=usePageCopy();
   useEffect(()=>{++counter.current;setLive(undefined);},[preferences]);
   useEffect(()=>{
     let mounted=true,last=-Infinity;
     const refresh=async()=>{
       if(document.hidden || performance.now()-last<1500)return;
       last=performance.now();const rev=++counter.current;
       try {const {economy,badgeCount,profileId,dialogues,reefStamp:stamp}=await api.aquariumStatus();
         if(!mounted||rev!==counter.current||!economy)return;
         setLive({economy,badges:badgeCount,profile:profileId});
         // After a chat, a changed badge count can also unlock the starter pair or a return voyage.
         const previous=preferencesStore.getSnapshot() as PagePreferences|undefined;
         if(previous && (previous.badgeCount!==badgeCount || previous.profileId!==profileId ||
           (dialogues!==undefined&&previous.dialogues!==dialogues) || (stamp&&previous.reefStamp!==stamp))) {
           const snapshot=await api.snapshot();
           if(mounted&&rev===counter.current)publishPreferences(displayPreferences(snapshot));
         }
       } catch {/* The initial snapshot supplies the same fields during host updates. */}
     };
     void refresh();window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);
     return ()=>{mounted=false;window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};
   },[]);
   return <PixelInstrument starter={preferences.starter} economy={live?.economy??preferences.economy} badges={live?.badges??preferences.badgeCount} profile={live?.profile??preferences.profileId} english={copy===en} onOpen={open}/>;
 }
 function BackgroundSurface(){
  const [tab,setTab]=useState<InstrumentTab>();
  const copy=usePageCopy();
  const current=useSyncExternalStore(preferencesStore.subscribe,preferencesStore.getSnapshot,()=>undefined) as PagePreferences|undefined;
  return <OpenInstrument.Provider value={setTab}>
    <SurfaceBoundary>{api.partner&&current?.profileId&&<PartnerLink call={api.partner} profile={current.profileId} english={copy===en} lighting={current.aquarium.timeOfDay}/>}</SurfaceBoundary><SurfaceBoundary>{api.partner&&current?.profileId&&<WorkInbox profile={current.profileId} english={copy===en} call={api.partner}/>}</SurfaceBoundary><SurfaceBoundary><PageAquarium store={preferencesStore} Background={AquariumBackground} Instrument={InstrumentSurface}/></SurfaceBoundary><SurfaceBoundary><AccountMenuBridge/></SurfaceBoundary>
    {tab && <BadgeDialog key={tab} api={api} copy={copy} initialTab={tab} onClose={()=>setTab(undefined)}/>}</OpenInstrument.Provider>;
 }
 ctx.effect(()=>installOptionalOverlay(ctx.slots,BackgroundSurface),'whale-trail: optional page background');
 // Newer account launchers own the notifications child and have no public menu-items slot.
 // The adapter recognizes the expanded native account menu and leaves decorated menus alone.
 function AccountMenuBridge() {
  const copy=usePageCopy();
  const [seat, setSeat] = useState<AccountMenuSeat | null>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useEffect(() => watchAccountMenu(document, setSeat, () => setOpen(true)), []);
  return <>{seat && createPortal(<><span aria-hidden="true" className={seat.iconClass}><BadgeIcon/></span><span className={seat.labelClass}>{copy.title}</span></>, seat.button)}
   {open && <BadgeDialog api={api} copy={copy} onClose={close}/>}</>;
 }
 ctx.effect(()=>installOptionalSlot(ctx.slots,changed=>ctx.on('slots/changed',((key:string)=>{if(key==='settings.launcher')changed();}) as (...args:never[])=>void),'settings.launcher',original=>{
  // Account menu trees are inspectable for the two validated releases. Unknown
  // component representations retain the native menu and omit this contribution.
  if(typeof original.component!=='function'||original.component.prototype?.isReactComponent)return undefined;
  const useOriginalLauncher=original.component as (props:LauncherProps)=>ReactNode;
  function WhaleLauncher(props:LauncherProps){const accountTree=useOriginalLauncher(props);const language=typeof props.useWhaleLocale==='function'?props.useWhaleLocale(s=>s?.active):undefined;
  const page=usePageCopy();const copy=typeof language==='string'?(language.startsWith('zh')?zh:en):page;const [open,setOpen]=useState(false);const close=useCallback(()=>setOpen(false),[]);return <>{addBadgeMenu(accountTree,copy.title,()=>setOpen(true))}{open&&<BadgeDialog api={api} copy={copy} onClose={close}/>}</>;}
  return WhaleLauncher;
 },original=>(...args)=>{const face=original.inject?.(...args)??{};const hooks=face.hooks as Record<string,unknown>|undefined;return {...face,hooks:{...hooks,whaleLocale:ctx.locale}};}),'whale-trail: account entry');
}
