import {useLayoutEffect,useRef,useState} from 'react';
import {CHAPTERS, settledFish, type CollectionView, type Preferences, type TimeOfDay} from '../collection.ts';
import {tankCoinRate,rateText} from '../economy.ts';
import {DECOR} from '../aquarium.ts';
import {SYMBIOSIS} from '../symbiosis.ts';
import {Aquarium} from './Aquarium.tsx';
import {albumStyle,DecorPortrait} from './DecorPortrait.tsx';
import {fieldGuide} from './field-guide.ts';
import {useStudyChoice,selectStudy,storedView} from './study-choice.ts';
import {VisibilitySwitch} from './VisibilitySwitch.tsx';
import {rememberEncounter,useObservations} from './encounters.ts';
import {rememberReplay} from './year-watch.ts';
import {useSeaSettings} from './sea-settings.ts';
import {TankAlbum} from './TankAlbum.tsx';
import {captureFirstEncounter} from './tank-album.ts';
import {SceneDesk} from './SceneDesk.tsx';
import {HabitatScenes} from './HabitatScenes.tsx';
import {HabitatEncounters,type Replay} from './HabitatEncounters.tsx';
import type {Snapshot} from './BadgeDialog.tsx';
import {festivalMemories,journalDay,wonders,dailyLife} from './journal.ts';
import {WaterControls} from './WaterControls.tsx';
import {allSpecies,changeTank,settle,showFish,loadScene,sceneMatches,type Settings,type SaveHabitat} from './habitat.ts';
import {chapterName,searchSpecies} from './species-search.ts';
import {TrialMarker} from './ShopPortrait.tsx';
import {furnishings} from './shop-rules.ts';

const pieces=new Map(DECOR.map(item=>[item.id,item]));
const ordinals=new Map(CHAPTERS.map((c,i)=>[c.id,i+1]));
const pageSize=32;
import {ReefJournal} from './ReefJournal.tsx';
import {useReef} from './reef-store.ts';
import {useMeeting} from './meeting.ts';
type Pane='reef'|'fish'|'scenes'|'encounters'|'album';
type Scope='all'|'unlocked'|'displayed'|'settled'|'recent';
interface Props {
  preferences:Preferences; collection:CollectionView; onSave:SaveHabitat;
  initialPane?:'scenes'|'reef'; localPreview?:boolean; studyControls?:boolean; english?:boolean; equipped?:readonly string[];
  profileId?:string; revisit?:boolean; data?:Snapshot; day?:string;
}

/** Dragging a range must not issue a stream of writes or restart the renderer on every pixel. */
function MotionRange({label,value,min,max,step=1,save}:{label:string;value:number;min:number;max:number;step?:number;save:(n:number)=>void}) {
  const [draft,setDraft]=useState(value);
  const dragging=useRef(false);
  useLayoutEffect(()=>{if(!dragging.current)setDraft(value);},[value]);
  function release(input:HTMLInputElement) {
    if(!dragging.current)return;
    dragging.current=false;
    if(input.valueAsNumber!==value)save(input.valueAsNumber);
  }
  return <label>{label}<input type="range" min={min} max={max} step={step} value={draft}
    onPointerDown={e=>{dragging.current=true;e.currentTarget.setPointerCapture?.(e.pointerId);}}
    onPointerUp={e=>release(e.currentTarget)} onLostPointerCapture={e=>release(e.currentTarget)}
    onPointerCancel={e=>release(e.currentTarget)} onBlur={e=>release(e.currentTarget)}
    onChange={e=>{const n=e.target.valueAsNumber;setDraft(n);if(!dragging.current)save(n);}}/>
    {draft}{step<1?'×':''}</label>;
}

export function AquariumEditor({preferences,collection,onSave,initialPane,localPreview=false,studyControls=false,english=false,equipped=[],profileId,revisit=false,data,day}:Props) {
  const [settings,setSettings]=useState(preferences.aquarium);
  const latest=useRef(settings),sequence=useRef(0);
  const [failed,setFailed]=useState(false);
  const [chapter,setChapter]=useState(''),[page,setPage]=useState(0);
  const [query,setQuery]=useState(''),[scope,setScope]=useState<Scope>('all');
  const [sea,updateSea]=useSeaSettings(profileId);
  const [desk,openDesk]=useState<'edit'|'share'>();
  const [pane,setPane]=useState<Pane>(initialPane??'fish');
  const [isolate,isolateLife]=useState(false);
  const [date,seek]=useState<string>();
  const reef=useReef(profileId);
  const meeting=useMeeting();
  const journal=!localPreview&&data?.reef&&profileId?data.reef:undefined;
  const reading=pane==='reef'&&!!journal;
  const canIsolate=reading&&!!journal.timeline.length&&reef.visible&&!meeting;
  const solo=canIsolate&&isolate;
  const historical=reading&&!!date&&reef.visible&&!meeting;
  const growth=historical?(journal.timeline.find(s=>s.date===date)?.look??null):undefined;
  useLayoutEffect(()=>{seek(undefined);isolateLife(false);},[pane,profileId,localPreview,reef.visible,meeting]);
  const [switching,setSwitching]=useState(false);
  const [focus,setFocus]=useState<{id:string;serial:number}>();
  useLayoutEffect(()=>{
    if(!focus)return;
    const timer=window.setTimeout(()=>setFocus(undefined),3600);
    return ()=>window.clearTimeout(timer);
  },[focus]);
  const [replay,setReplay]=useState<Replay>();
  const observed=useObservations(profileId);
  const seen=SYMBIOSIS.filter(entry=>observed.has(entry.id)).map(entry=>entry.id);
  const zone=data?.timezone??'Asia/Shanghai';
  const today=day??journalDay(Date.now(),zone);
  const holidays=festivalMemories(data,today);
  const recorded=seen.length+[...wonders,...dailyLife].filter(m=>observed.has(m.id)).length+holidays.filter(m=>m.available).length;
  const total=SYMBIOSIS.length+wonders.length+dailyLife.length+holidays.length;
  const t=(cn:string,en:string)=>english?en:cn;
  useLayoutEffect(()=>{
    latest.current=preferences.aquarium;
    setSettings(preferences.aquarium);
  },[preferences.aquarium]);
  useLayoutEffect(()=>{setPage(0);setChapter('');setQuery('');setScope('all');setReplay(undefined);},[localPreview]);
  const study=useStudyChoice(),variant=localPreview&&studyControls?study:'pixel';
  const config=localPreview?preferences.aquarium:settings;
  const available=new Set(collection.unlockedDecor);
  const unlocked=allSpecies.filter(id=>available.has(id));
  const residents=new Set(settledFish(config));
  const selected=new Set(config.selected);
  const newFish=new Set(collection.chapters.filter(c=>c.unlocked&&c.completedAt!==undefined&&c.completedAt>=Date.now()-7*86400000).flatMap(c=>c.rewards));
  const name=(id:string)=>(english?fieldGuide(id)?.[0]:undefined)??pieces.get(id)?.name??id;
  const scopes:[Scope,string][]=[['all',t('全部生物','All fish')],['unlocked',t('已解锁','Unlocked')],['displayed',t('已展示','Displayed')],['settled',t('已安家','Settled')],['recent',t('新获得 · 7 天','New · 7 days')]];
  const lights:[TimeOfDay,string][]=[['auto',t('跟随时间','Automatic')],['dawn',t('晨曦','Dawn')],['day',t('白昼','Day')],['dusk',t('黄昏','Dusk')],['night',t('夜晚','Night')]];
  const panes:[Pane,string][]=[['fish',t('生物','Fish')],['scenes',t('我的布景','Scenes')],['encounters',t('观察手册','Field journal')]];
  if(journal)panes.splice(1,0,['reef',t('生长记','Reef journal')]);
  if(data&&profileId)panes.push(['album',t('时光相册','Time album')]);
  const browsing=pane==='album'&&!localPreview&&data&&profileId;
  const filter={all:undefined,unlocked:available,displayed:selected,settled:residents,recent:newFish}[scope];
  const keyword=query.trim().toLowerCase();
  const match=searchSpecies(keyword);
  const inventory=(CHAPTERS.find(c=>c.id===chapter)?.rewards??allSpecies).filter(id=>
    (!filter||filter.has(id))&&match(id));
  const pages=Math.ceil(inventory.length/pageSize);
  const index=Math.min(page,Math.max(0,pages-1));
  const group=inventory.filter(id=>available.has(id));
  const allShown=group.every(id=>selected.has(id));
  const grouped=!!(keyword||scope!=='all'||chapter);
  const toSettle=unlocked.filter(id=>!residents.has(id));
  const scenes=config.presets??[];
  const active=scenes.find(s=>sceneMatches(config,equipped,s,sea.weather));
  const placed=furnishings.filter(p=>equipped.includes(p.id));
  async function applyLook(id:string){
    const scene=scenes.find(s=>s.id===id);
    if(!scene||switching||localPreview)return;
    setSwitching(true);
    setFocus(undefined);
    try{if(await patch(loadScene(latest.current,scene),scene.equipped)&&scene.weather)updateSea({weather:scene.weather});}
    finally{setSwitching(false);}
  }
  async function patch(change:Partial<Settings>,items?:string[]) {
    if(localPreview)return false;
    const next=changeTank(latest.current,change);
    const rev=++sequence.current;
    latest.current=next;setSettings(next);setFailed(false);
    try{
      await onSave({...preferences,aquarium:next},items);
      return true;
    }catch{
      if(sequence.current===rev){setFailed(true);latest.current=preferences.aquarium;setSettings(preferences.aquarium);}
      return false;
    }
  }
  function display(ids:string[],remove:boolean) {
    const tank=latest.current;
    void patch(showFish(tank,remove?tank.selected.filter(id=>!ids.includes(id)):[...tank.selected,...ids]));
  }
  return <div className="wt-editor" style={albumStyle}>
    {!localPreview&&<VisibilitySwitch label={t('在新对话页显示水族馆','Show aquarium in new conversations')} checked={config.enabled}
      help={t('同时启用像素风输入框和打字气泡。','Also enables the pixel composer and typing bubbles.')}
      onChange={enabled=>void patch({enabled,visibilityChosen:true})}/>}
    {!browsing&&<div className="wt-aquarium-stage" data-tank-mode={localPreview?'preview':'earned'}>
      <Aquarium growth={growth} pure={solo||undefined} profile={localPreview?undefined:profileId} timezone={zone} preferences={{...config,...(solo&&{selected:[],layout:[],timeOfDay:'night' as const}),enabled:true,reducedMotion:!!replay||config.reducedMotion}} mode="preview" variant={variant} equipped={solo?equipped.filter(id=>id.startsWith('water-')):equipped}
        revisit={revisit} onEncounter={localPreview||replay||reading?undefined:id=>{
          if(data?.preferences?.aquarium)captureFirstEncounter(id,profileId,zone,data.preferences.aquarium,data.economy?.equipped);
          rememberEncounter(id,profileId);
        }}/>
      <span>{solo&&!historical?t('夜间预览','Night preview'):historical?(date==='start'?t('初始海域','Before growth'):date):variant==='pixel'?config.selected.length:variant==='spatial'?4:36} {historical||solo?'':localPreview?t('种生物','species'):'/ '+allSpecies.length+t(' 种展示',' displayed')}</span>
      {!localPreview&&!reading&&focus&&equipped.includes(focus.id)&&<TrialMarker key={focus.serial} id={focus.id} items={equipped} layout={config.layout} still={config.reducedMotion}/>}
      {!localPreview&&!reading&&(scenes.length>0||placed.length>0)&&<div className="wt-tank-quick">
        {scenes.length>0&&<select aria-label={t('快速切换布景','Switch scene')} disabled={switching} value={active?.id??''}
          onChange={e=>void applyLook(e.currentTarget.value)}>
          <option value="" disabled>{t('切换布景','Switch scene')}</option>
          {scenes.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
        </select>}
        {placed.length>0&&<select aria-label={t('定位已布置陈设','Locate a placed item')} value=""
          onChange={e=>setFocus({id:e.currentTarget.value,serial:(focus?.serial??0)+1})}>
          <option value="" disabled>{t('定位陈设','Locate item')}</option>
          {placed.map(g=><option key={g.id} value={g.id}>{english?g.enName:g.name}</option>)}
        </select>}
      </div>}
    </div>}
    {localPreview&&studyControls&&<details className="wt-water-options"><summary>{t('本机样片','Local studies')}</summary>
      <label>{t('水族馆视图','Aquarium view')} <select value={variant} onChange={e=>selectStudy(storedView(e.target.value))}>
        <option value="pixel">{t('二维像素鱼箱','Pixel aquarium')}</option><option value="spatial">{t('三维样片','3D study')}</option><option value="illustration">{t('原版插画','Original illustrations')}</option>
      </select></label></details>}
    {!localPreview&&<>
      <div className="wt-habitat-bar">
        <div className="wt-habitat-tabs" role="group" aria-label={t('水族馆管理','Tank management')}>
          {panes.map(([id,label])=><button type="button" key={id} aria-pressed={pane===id} onClick={()=>{setReplay(undefined);setPane(id);}}>{label}
            {id==='encounters'&&<><small>{recorded}/{total}</small><span className="wt-journal-sr">{t('含共栖图鉴、海洋奇观和节日记忆','Includes encounters, wonders and holidays')}</span></>}</button>)}
        </div>
        {canIsolate&&<label className="wt-reef-isolate"><input type="checkbox" checked={solo} onChange={e=>isolateLife(e.currentTarget.checked)}/>{t('夜间只看生长','Night preview · growth only')}</label>}
        {!browsing&&!reading&&<><label>{t('光照','Light')}<select value={config.timeOfDay??'auto'} onChange={e=>void patch({timeOfDay:e.target.value as TimeOfDay})}>
          {lights.map(([id,label])=><option key={id} value={id}>{label}</option>)}
        </select></label>
        {!localPreview&&data&&pane!=='scenes'&&<button type="button" className="wt-visit-open" onClick={()=>openDesk('share')}>{t('分享','Share')}</button>}
        <WaterControls profile={profileId} english={english} tank={config} equipped={equipped} data={data} revisit={revisit}/>
        <details className="wt-water-options"><summary>{t('动效','Motion')}</summary>
          <div className="wt-editor-controls">
            <label><input type="checkbox" checked={config.reducedMotion} onChange={e=>void patch({reducedMotion:e.target.checked})}/>{t('静水模式','Still water')}</label>
            <MotionRange label={t('生物密度','Density')} min={1} max={100} value={config.density} save={density=>void patch({density})}/>
            <MotionRange label={t('游动速度','Speed')} min={.1} max={3} step={.1} value={config.speed} save={speed=>void patch({speed})}/>
          </div></details></>}
      </div>
      {reading&&<ReefJournal isolated={solo} history={journal} date={date} seek={seek} profile={profileId!} english={english}/>}
      {browsing&&<TankAlbum key={profileId} profile={profileId!} data={data!} name={name} day={today} english={english}/>}
      {failed&&<p className="wt-warning" role="alert">{t('保存失败，请重试。','Could not save. Try again.')}</p>}
      {pane==='scenes'&&<>
        {data&&<div className="wt-scene-entrance">
          <button className="wt-sea-action" type="button" onClick={()=>openDesk('edit')}>{t('自由布景','Scene studio')}</button>
          <button type="button" onClick={()=>openDesk('share')}>{t('分享与导入','Share or import')}</button>
          <small>{t('拖动陈设、调整景深，试试不同的光影。','Move pieces, set depth and try different lighting.')}</small>
        </div>}
        <HabitatScenes tank={config} equipped={equipped} english={english} save={patch} weather={sea.weather} onWeather={weather=>updateSea({weather})}/>
      </>}
      {desk&&data&&<SceneDesk key={data.profileId} tank={config} equipped={equipped} data={data} english={english} weather={sea.weather}
        share={desk==='share'} close={()=>openDesk(undefined)} save={async(changes,goods,weather)=>{
          const ok=await patch(changes,goods);
          if(ok)updateSea({weather});
          return ok;
        }}/>}
      {pane==='encounters'&&<HabitatEncounters tank={config} equipped={equipped} english={english} name={name} seen={seen} holidays={holidays} observed={observed} zone={zone} day={today} revisit={revisit} replay={replay} onReplay={entry=>{if(entry&&'fish' in entry&&!localPreview&&profileId)rememberReplay(profileId,zone,entry.id);setReplay(entry);}}/>}
      {pane==='fish'&&<div className="wt-settlement">
        <div><strong>{t('已安家 ','Settled ')}{residents.size} / {unlocked.length}</strong> · {rateText(tankCoinRate([...residents]),english)} {t('枚/时','coins/h')}
          <small>{t('首次展示自动安家，收起后照常产币。','First display settles a fish. Hidden residents still earn.')}</small>
        </div>
        {toSettle.length>0&&<button type="button" className="wt-sea-action" onClick={()=>void patch(settle(latest.current,unlocked))}>{t('全部安家','Settle all')} +{toSettle.length}</button>}
        {group.length>0&&<button type="button" onClick={()=>display(group,allShown)}>{grouped?(allShown?t('收起本组','Hide group'):t('展示本组','Show group')):allShown?t('全部收起','Hide all'):t('全部展示','Display all')}</button>}
      </div>}
    </>}
    {(localPreview||pane==='fish')&&<>
      <div className="wt-album-toolbar">
        <input type="search" value={query} placeholder={t('搜索生物或章节 · 中 / 英','Species or chapter · EN / 中文')} aria-label={t('搜索生物','Search species')} onChange={e=>{setQuery(e.target.value);setPage(0);}}/>
        {!localPreview&&<select aria-label={t('生物状态','Fish status')} value={scope} onChange={e=>{setScope(e.target.value as Scope);setPage(0);}}>
          {scopes.map(([id,label])=><option key={id} value={id}>{label}</option>)}
        </select>}
        <select aria-label={t('浏览航程','Browse')} value={chapter} onChange={e=>{setChapter(e.target.value);setPage(0);}}>
          <option value="">{t('全部章节','All chapters')}</option>
          {CHAPTERS.map((c,i)=><option key={c.id} value={c.id}>{String(i+1).padStart(2,'0')} · {chapterName(c,english)}</option>)}
        </select>
        <span role="status">{grouped?inventory.length+t(' 种匹配',' matches'):localPreview?t('全图鉴展示','Full collection'):t('已解锁 ','Unlocked ')+unlocked.length+' / '+allSpecies.length}</span>
      </div>
      {!inventory.length&&<div className="wt-no-fish">{t('没有符合条件的生物。','No matching species.')} <button type="button" onClick={()=>{setChapter('');setQuery('');setScope('all');setPage(0);}}>{t('清除筛选','Clear filters')}</button></div>}
      <div className="wt-decor-grid">{inventory.slice(index*pageSize,(index+1)*pageSize).map(id=>{
        const item=pieces.get(id)!;
        const unlocked=available.has(id),shown=selected.has(id),settled=residents.has(id);
        const label=localPreview?t('图鉴展示','On display'):!unlocked?t('第','Ch. ')+ordinals.get(item.chapterId)+t('章解锁',''):shown?t('已展示','Displayed'):settled?t('已安家','Settled'):t('点选展示','Display');
        return <div key={id} className="wt-occupant">
          <button type="button" className="wt-decor-item" data-selected={!localPreview&&shown} data-locked={!localPreview&&!unlocked}
            disabled={localPreview||!unlocked} aria-pressed={shown} title={name(id)+' · '+label} onClick={()=>display([id],shown)}>
            <DecorPortrait id={id}/><strong>{name(id)}</strong><span>{label}</span>
          </button>
          {!localPreview&&unlocked&&!settled&&<button type="button" className="wt-settle-one" aria-label={t('仅安家 · ','Settle only · ')+name(id)}
            onClick={()=>void patch(settle(latest.current,[id]))}>{t('仅安家','Settle only')}</button>}
        </div>;
      })}</div>
      {pages>1&&<nav className="wt-fish-pages" aria-label={t('生物分页','Specimen pages')}>
        <button type="button" disabled={!index} onClick={()=>setPage(index-1)}>{t('上一页','Previous')}</button>
        <span>{index+1} / {pages}</span><button type="button" disabled={index+1>=pages} onClick={()=>setPage(index+1)}>{t('下一页','Next')}</button>
      </nav>}
    </>}
  </div>;
}
