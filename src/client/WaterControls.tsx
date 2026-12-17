import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import type {Snapshot} from './BadgeDialog.tsx';
import type {Settings} from './habitat.ts';
import type {TimeOfDay} from '../collection.ts';
import {Aquarium} from './Aquarium.tsx';
import {useModalLayer} from './platform.tsx';
import {useSeaSettings,useSeason} from './sea-settings.ts';
import type {WeatherMode} from '../pixel/weather.ts';
import type {FestivalKind} from '../pixel/festivals.ts';
import {skies,festivals} from './seasons.ts';
import {usePartner} from './partner-store.ts';
import {PlaybackOptions} from './PlaybackOptions.tsx';
import {oceanPhoto,oceanMovie} from './ocean-photo.ts';
import {recordingAvailable} from './ocean-capture.ts';

interface Pane {
  profile?:string;
  timezone?:string;
  english?:boolean;
  tank:Settings;
  equipped?:readonly string[];
  revisit?:boolean;
  data?:Snapshot;
}
function Sky({english,value,select}:{english?:boolean;value:WeatherMode;select:(m:WeatherMode)=>void}){
  const label=english?'Weather':'天气';
  return <label>{label}<select aria-label={label} value={value} onChange={e=>select(e.target.value as WeatherMode)}>
    {Object.entries(skies).map(([key,name])=><option key={key} value={key}>{name[english?1:0]}</option>)}
  </select></label>;
}
const marks={
  watch:'M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5M7 12c3-5 7-5 10 0-3 5-7 5-10 0ZM12 12h.1',
  close:'M5 5l14 14M5 19 19 5',pause:'M8 5v14M16 5v14',play:'M6 4v16l13-8Z',
  film:'M3 6h12v12H3ZM15 10l6-4v12l-6-4M8 9h2m-2 6h2',
  photo:'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  wave:'M3 8q2-3 6 0t6 0 6 0M3 13q2-3 6 0t6 0 6 0M3 18q2-3 6 0t6 0 6 0',
  tune:'M4 6h8m4 0h4M4 12h3m4 0h9M4 18h9m4 0h3M12 4v4m-5 2v4m6 2v4'
};
function Icon({kind}:{kind:keyof typeof marks}){
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={marks[kind]}/></svg>;
}
export function WaterControls(props:Pane){
  const [config,patch]=useSeaSettings(props.profile);
  const en=props.english;
  const {active}=usePartner(props.profile);
  return <>
    <Sky english={en} value={config.weather} select={weather=>patch({weather})}/>
    <WatchButton {...props}/>
    <PlaybackOptions profile={props.profile} english={en} compact/>
    <div className="wt-window-options">
      <label><input type="checkbox" disabled={active} checked={config.pure||active} onChange={e=>patch({pure:e.target.checked})}/>{en?'Water only · hide floor and companions':'纯水景 · 隐藏地面和伙伴'}</label>
      <label><input type="checkbox" checked={config.seasonal} onChange={e=>patch({seasonal:e.target.checked})}/>{en?'Seasonal scenes':'节日场景'}</label>
    </div>
  </>;
}
export function WatchButton(props:Pane&{home?:boolean}){
  const [watching,set]=useState(false);
  const title=props.english?'View aquarium':'沉浸观赏';
  return <>
    <button type="button" className={props.home?'wt-watch-home':'wt-watch-open'} aria-label={title} title={title} onClick={()=>set(true)}>
      <Icon kind="watch"/><span>{title}</span>
    </button>
    {watching&&createPortal(<Watching {...props} onClose={()=>set(false)}/>,document.body)}
  </>;
}

function Watching({tank,equipped,profile,data,timezone,revisit,english:en,onClose}:Pane&{onClose:()=>void}){
  const panel=useRef<HTMLDivElement>(null);
  const stage=useRef<HTMLDivElement>(null);
  const [settings]=useSeaSettings(profile);
  const zone=timezone??data?.timezone;
  const [preset,setPreset]=useState('');
  const scene=tank.presets?.find(p=>p.id===preset);
  const [light,setLight]=useState<TimeOfDay>(tank.timeOfDay??'auto');
  const [weather,setWeather]=useState(settings.weather);
  const [festival,setFestival]=useState<FestivalKind|'none'|'today'>(settings.seasonal?'today':'none');
  const today=useSeason(zone,festival==='today');
  const {active}=usePartner(profile);
  const [pure,setPure]=useState(settings.pure);
  const [held,setHeld]=useState(false);
  const [options,setOptions]=useState(false);
  const [hud,show]=useState(true);
  const [notice,announce]=useState('');
  const recording=useRef<AbortController>();
  const [clip,setClip]=useState<number>();
  const [saving,setSaving]=useState(false);
  const [supported]=useState(recordingAvailable);
  useEffect(()=>()=>{recording.current?.abort();recording.current=undefined;},[]);
  const filming=clip!==undefined;
  const [pulse,touch]=useState(0);
  const t=(zh:string,english:string)=>en?english:zh;
  useModalLayer(panel,true,()=>{
    if(recording.current)recording.current.abort();
    else if(options)setOptions(false);
    else onClose();
  });
  const lastShown=useRef(0);
  const wake=()=>{
    const now=Date.now();
    if(now-lastShown.current>400||!hud){lastShown.current=now;show(true);touch(x=>x+1);}
  };
  useEffect(()=>{
    if(options||notice||held||filming)return;
    const id=window.setTimeout(()=>show(false),3450);
    return ()=>window.clearTimeout(id);
  },[pulse,options,notice,held,filming]);
  useEffect(()=>{
    if(!notice)return;
    const timer=window.setTimeout(()=>announce(''),2400);
    return ()=>window.clearTimeout(timer);
  },[notice]);
  async function photo(){
    setSaving(true);
    try{await oceanPhoto(stage.current!);announce(t('已生成高清壁纸 · PNG','HD wallpaper ready · PNG'));}
    catch{announce(t('画面准备中，请稍后再试','Please wait for the water to load'));}
    finally{setSaving(false);}
  }
  async function film(){
    if(!stage.current||recording.current)return;
    if(!supported){announce(t('当前环境无法录制，可保存高清壁纸。','Recording unavailable. Save an HD wallpaper instead.'));return;}
    if(held){announce(t('请先继续播放。','Resume playback first.'));return;}
    if((scene??tank).reducedMotion||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
      announce(t('已开启减少动态，可保存高清壁纸。','Motion is reduced. Save an HD wallpaper instead.'));return;
    }
    const controller=new AbortController();
    recording.current=controller;
    setOptions(false);announce('');setClip(0);show(true);
    try{
      await oceanMovie(stage.current,{seconds:12,signal:controller.signal,onProgress:setClip});
      if(!controller.signal.aborted)announce(t('已生成 12 秒纯水景短片','12-second aquarium film ready'));
    }catch{
      if(!controller.signal.aborted)announce(t('录制中断，请保持窗口可见或改存壁纸。','Recording interrupted. Keep the viewer visible or save a wallpaper.'));
    }finally{
      if(recording.current===controller){
        if(controller.signal.aborted)announce(t('已取消录制','Recording cancelled'));
        recording.current=undefined;setClip(undefined);
      }
    }
  }
  const lighting:Record<TimeOfDay,string>={auto:t('跟随时间','Automatic'),dawn:t('晨曦','Dawn'),day:t('白昼','Day'),dusk:t('黄昏','Dusk'),night:t('夜晚','Night')};
  const exit=t('退出观赏','Exit viewer');
  const current=scene??tank;
  const effect=festival==='today'?today:festival==='none'?undefined:festival;
  const pause=held?t('继续播放','Resume'):t('暂停画面','Pause');
  const snap=t('保存高清图片','Save PNG');
  const movie=t('录制 12 秒纯水景短片','Record a 12-second water-only video');
  const label=t('调整布景','Scene options');
  return <div className="wt-overlay wt-watch" role="dialog" aria-label={t('沉浸观赏','View aquarium')} aria-modal="true" ref={panel}
    data-quiet={hud||options||held||filming||!!notice?'false':'true'} onPointerMove={wake} onPointerDown={wake} onKeyDown={wake}
    onFocusCapture={wake}>
    <div className="wt-aquarium-stage wt-watch-water" ref={stage}>
      <Aquarium variant="pixel" mode="preview" preferences={{...current,timeOfDay:light,enabled:true,color:tank.color}}
        equipped={scene?.equipped??equipped} revisit={revisit} pure={pure} frozen={held}
        profile={profile} timezone={zone} weather={weather} festival={effect??'none'} festivalPreview={festival!=='today'&&festival!=='none'}/>
    </div>
    <div className="wt-wake wt-watch-title">
      <span>WHALE TRAIL</span><strong>{scene?.name??t('我的鱼缸','My aquarium')}</strong>
    </div>
    <button type="button" className="wt-wake wt-watch-exit" title={exit+' (Esc)'} aria-label={exit} onClick={onClose}><Icon kind="close"/><span>Esc</span></button>
    <div className="wt-wake wt-watch-base">
      {notice&&<output>{notice}</output>}
      {options&&<div className="wt-watch-options">
        <h2>{label}<button type="button" onClick={()=>setOptions(false)} aria-label={t('收起面板','Close options')}><Icon kind="close"/></button></h2>
        <label>{t('布景','Scene')}<select value={preset} onChange={e=>{
          const next=tank.presets?.find(p=>p.id===e.target.value);setPreset(e.target.value);setLight((next??tank).timeOfDay??'auto');if(next?.weather)setWeather(next.weather);else setWeather(settings.weather);
        }}><option value="">{t('我的鱼缸','My aquarium')}</option>
          {tank.presets?.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label>
        <label>{t('光照','Lighting')}<select value={light} onChange={e=>setLight(e.target.value as TimeOfDay)}>
          {Object.entries(lighting).map(([id,text])=><option key={id} value={id}>{text}</option>)}
        </select></label>
        <Sky english={en} value={weather} select={setWeather}/>
        <label>{t('节日预览','Festivals')}<select value={festival} onChange={e=>setFestival(e.target.value as typeof festival)}>
          <option value="today">{t('跟随日历','Calendar')}</option>
          <option value="none">{t('关闭','Off')}</option>
          {Object.entries(festivals).map(([key,name])=><option key={key} value={key}>{name[en?1:0]}{key==='countdown'?t(' · 倒计时演示',' · Demo'):''}</option>)}
        </select></label>
        <p>{t('仅本次观赏生效，不改变鱼缸和收藏。','Temporary preview. Your aquarium and journal stay unchanged.')}</p>
      </div>}
      {filming?<div className="wt-watch-bar wt-film">
        <i aria-hidden="true"/>
        <div>
          <strong>{t('纯水景短片','Water only')} · {Math.floor(clip*12)} / 12 s</strong>
          <progress aria-label={t('录制进度','Recording progress')} value={clip} max={1}/>
        </div>
        <button type="button" autoFocus onClick={()=>recording.current?.abort()}>{t('取消录制','Cancel recording')}</button>
      </div>:<div className="wt-watch-bar">
        <button type="button" title={label} aria-label={label} aria-expanded={options} onClick={()=>setOptions(!options)}><Icon kind="tune"/><span>{t('布景','Scene')}</span></button>
        <button type="button" title={t('隐藏地面和伙伴','Hide the gallery floor and companions')} disabled={active} aria-pressed={pure||active} onClick={()=>setPure(!pure)}><Icon kind="wave"/>{t('纯水景','Water only')}</button>
        <button type="button" title={pause} aria-label={pause} aria-pressed={held} onClick={()=>setHeld(!held)}><Icon kind={held?'play':'pause'}/></button>
        <button type="button" title={snap} aria-label={snap} disabled={saving} onClick={photo}><Icon kind="photo"/><span>{t('壁纸','PNG')}</span></button>
        <button type="button" title={movie} aria-label={movie} disabled={saving} onClick={film}><Icon kind="film"/><span>{t('短片','Clip')}</span></button>
      </div>}
    </div>
  </div>;
}
