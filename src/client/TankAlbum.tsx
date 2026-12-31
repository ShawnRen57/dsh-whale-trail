import {useEffect,useMemo,useRef,useState,useSyncExternalStore} from 'react';
import type {Snapshot} from './BadgeDialog.tsx';
import {frameOf} from '../frames.ts';
import {paintFrame} from './frame-art.ts';
import {seasonPainter} from './season-painter.ts';
import {SYMBIOSIS} from '../symbiosis.ts';
import {DecorPortrait} from './DecorPortrait.tsx';
import {
  albumLimit,addPhoto,cleared,readAlbum,sameWater,subscribeAlbum,tankSample,writeAlbum,
  type Album,type PhotoKind,type TankPhoto
} from './tank-album.ts';

type Water=Pick<TankPhoto,'abyss'|'scene'|'forms'|'festival'|'encounter'|'reef'>;

// No session, observation hooks, live counters or animation loop in this renderer.
// Rebuild two stills only, even if the timeline contains dozens of entries.
function Still({water,label}:{water:Water;label:string}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const [failed,error]=useState(false);
  useEffect(()=>{
    const el=canvas.current;
    if(!el)return;
    let stopped=false;
    error(false);
    async function render(target:HTMLCanvasElement){
      const ctx=target.getContext('2d');
      if(!ctx)throw Error('Canvas unavailable');
      const {createPixelTank}=await import('../pixel/scene.ts');
      if(stopped)return;
      const {scene,abyss,forms,festival,encounter}=water;
      const doc=target.ownerDocument;
      const layer=doc.createElement('canvas'),w=target.width,h=target.height;
      const tank=createPixelTank(layer,scene.selected,scene.density,undefined,scene.equipped,{
        reef:()=>water.reef,reducedMotion:true,lighting:scene.timeOfDay,weather:scene.weather,layout:scene.layout,abyss,
        rarities:new Set(forms),newYear:festival==='new-year',revisit:encounter==='return'
      });
      try{
        tank.resize(680,284);
        await tank.prepare();
        if(stopped)return;
        tank.draw();
        ctx.imageSmoothingEnabled=false;
        const crop=1/1.0776;
        ctx.drawImage(layer,0,0,layer.width,Math.floor(layer.height*crop),0,0,w,h);
        if(festival){
          const sky=doc.createElement('canvas');
          seasonPainter(sky,festival,undefined,true)(w,h/crop,0,true);
          ctx.drawImage(sky,0,0,sky.width,Math.floor(sky.height*crop),0,0,w,h);
        }
        const frame=frameOf(scene.equipped);
        if(frame){
          const edge=doc.createElement('canvas');edge.width=528;edge.height=204;
          const pen=edge.getContext('2d');
          if(pen){paintFrame(pen,528,204,frame.id);ctx.drawImage(edge,0,0,w,h);}
        }
      }finally{tank.dispose();}
    }
    void render(el).catch(()=>{if(!stopped)error(true);});
    return ()=>{stopped=true;};
  },[water]);
  return <>
    <canvas ref={canvas} width={1360} height={528} aria-label={label} role="img"/>
    {failed&&<span className="wt-tank-folio-missing">{label}</span>}
  </>;
}

const labels:Record<PhotoKind,[string,string]>={
  growth:['海域生长','Reef growth'],first:['第一张留影','First photo'],year:['新年初见','New year'],hundred:['使用第 100 天','Day 100'],
  whale:['大鲸入镜','A great whale'],encounter:['初次共栖','First encounter'],fish:['新面孔','New faces'],
  scene:['水景焕新','A new scene'],manual:['手动留影','Saved by you']
};
interface Props {profile:string;data:Snapshot;english:boolean;name:(id:string)=>string;day:string}
export function TankAlbum({profile,data,english,name,day}:Props){
  const t=(cn:string,en:string)=>english?en:cn;
  const album=useSyncExternalStore(subscribeAlbum,()=>readAlbum(profile),()=>undefined);
  const [id,choose]=useState<number>();
  const [position,move]=useState(50);
  const [status,report]=useState('');
  const [confirm,ask]=useState<'all'|number>();
  const photos=album?.photos??[];
  const yearAgo=String(Number(day.slice(0,4))-1)+day.slice(4);
  const current=photos.find(p=>p.at===id)??photos.find(p=>p.day===yearAgo)??photos[0];
  const strip=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const rail=strip.current;
    const active=rail?.querySelector<HTMLButtonElement>('[aria-pressed=true]');
    if(rail&&active){
      const offset=active.getBoundingClientRect().left-rail.getBoundingClientRect().left;
      if(offset<0||offset+active.offsetWidth>rail.clientWidth)rail.scrollLeft+=offset-(rail.clientWidth-active.offsetWidth)/2;
    }
  },[current]);
  const today=useMemo(()=>{
    try{
      return tankSample(profile,data.timezone,data.preferences.aquarium,data.economy?.equipped??[]);
    }catch{return;}
  },[profile,data,day]);
  const count=(shot:Water)=>t(shot.scene.selected.length+' 种生物 · '+shot.scene.equipped.length+' 件陈设',
    shot.scene.selected.length+' species · '+shot.scene.equipped.length+' items');
  const title=(photo:TankPhoto)=>photo.tags.map(k=>labels[k][+english]).join(' · ');
  const matching=SYMBIOSIS.find(r=>r.id===current?.encounter);
  const arrivals=today?.scene.selected.filter(item=>!current?.scene.selected.includes(item))??[];
  const compare=!!current&&!!today&&!sameWater(today,current);
  const before=current??today;
  function save(next:Album,text:string){
    ask(undefined);
    const ok=writeAlbum(profile,next);
    report(ok?text:t('保存失败，请检查本机存储空间。','Could not save. Check your storage.'));
    return ok;
  }
  function capture(){
    const base=readAlbum(profile);
    if(!base||!today)return;
    const fresh=tankSample(profile,data.timezone,data.preferences.aquarium,data.economy?.equipped??[]);
    const next=addPhoto(base,fresh,'manual');
    const answer=next===base?t('这幅水景今天已经留过影。','Already saved today.'):t('已保存今天的水景。','Today’s scene saved.');
    if(next===base){report(answer);ask(undefined);}
    if(next===base||save(next,answer))choose(next.photos.at(-1)?.at);
  }
  function remove(){
    if(confirm==='all'){
      if(save(cleared,t('相册已清空，自动留影已暂停。','Album cleared. Automatic photos paused.')))choose(undefined);
      return;
    }
    const base=readAlbum(profile);
    if(!base)return;
    const keep=base.photos.filter(p=>p.at!==confirm);
    if(save({...base,photos:keep},t('已删除这张留影。','Photo removed.')))choose(undefined);
  }
  return <section className="wt-tank-folio" aria-label={t('鱼缸时光相册','Tank time album')}>
    <div className="wt-tank-folio-head">
      <div><strong>{current?.day===yearAgo&&t('一年前的今天 · ','One year ago · ')}{current?title(current):t('为今天的海留一张照片','Remember this ocean')}</strong>
        <small>{current?.day??day}{before&&'  ·  '+count(before)}{matching&&'  ·  '+(english?matching.enName:matching.name)}</small>
      </div>
      <button type="button" className="wt-sea-action" onClick={capture} disabled={!album||!today||(!today.scene.selected.length&&!today.scene.equipped.length)}>
        {t('留影此刻','Save today')}
      </button>
    </div>
    {before&&<div className="wt-tank-folio-water">
      {compare&&<Still water={today!} label={t('现在','Now')+' · '+count(today!)}/>}
      <div className="wt-tank-folio-prev" style={{clipPath:compare?'inset(0 '+(100-position)+'% 0 0)':undefined}}>
        <Still water={before} label={(current?.day??day)+' · '+count(before)}/>
      </div>
      {compare&&<>
        <b>{current.day}</b><b>{t('现在','Now')}</b>
        <span aria-hidden="true" className="wt-tank-folio-cursor" style={{left:position+'%'}}>‹ ›</span>
        <input type="range" aria-label={t('拖动对比过去和现在','Compare this memory with today')} min={0} max={100}
          value={position} onChange={e=>move(e.currentTarget.valueAsNumber)}/>
      </>}
    </div>}
    <p>{!album?t('无法读取本机相册。可以清空并重新开始。','Cannot read this album. Clear it to start over.')
      :!current?t('展示小鱼，留住第一片海。这里不补画过去的场景。','Display fish and save your first scene. Earlier days are not recreated.')
      :compare?t('拖动分界线，对照今天的鱼缸。','Slide to compare with today. '):t('这张留影和现在的布景相同。','This scene matches your tank today.')}
      {compare&&arrivals.length>0&&<span>{t('现在多了 ','Now featuring ')}{arrivals.slice(0,2).map(name).join(english?', ':'、')}{arrivals.length>2&&t(' 等 '+arrivals.length+' 种',' and '+(arrivals.length-2)+' more')}</span>}
    </p>
    {photos.length>0&&<div ref={strip} role="group" aria-label={t('留影时间轴','Photo timeline')} className="wt-tank-folio-line">
      {photos.map((photo,i)=>{
        const previous=photos[i-1]?.scene.selected;
        const entry=SYMBIOSIS.find(rule=>rule.id===photo.encounter)?.fish[0]??photo.scene.selected.find(item=>!previous?.includes(item))??photo.scene.selected[0];
        return <button key={photo.at} type="button" aria-pressed={current===photo}
          onClick={()=>{choose(photo.at);ask(undefined);report('');move(50);}}>
          {entry&&<DecorPortrait id={entry}/>}<time dateTime={photo.day}>{photo.day}</time><span>{title(photo)}</span>
        </button>;
      })}
    </div>}
    <div className="wt-tank-folio-tools">
      {album&&<label><input type="checkbox" checked={album.automatic} onChange={e=>{
        const latest=readAlbum(profile);
        if(latest)save({...latest,automatic:e.currentTarget.checked},'');
      }}/>{t('自动留影','Auto-save')}</label>}
      <small>{photos.length} / {albumLimit}</small>
      {confirm===undefined?<>
        {current&&<button type="button" onClick={()=>ask(current.at)}>{t('删除这张','Delete photo')}</button>}
        {(!album||current)&&<button type="button" onClick={()=>ask('all')}>{t('清空相册','Clear album')}</button>}
      </>:<>
        <span>{confirm==='all'?t('清空并暂停自动留影？','Clear and pause auto-save?'):t('永久删除这张留影？','Delete this photo permanently?')}</span>
        <button type="button" onClick={()=>ask(undefined)}>{t('取消','Cancel')}</button>
        <button type="button" onClick={remove}>{t('确认删除','Confirm delete')}</button>
      </>}
    </div>
    <div role="status">{status}</div>
    <small>{t('仅在本机保存布景，按当时的生物和光影重绘。首缸、共栖初遇和里程碑单独留影，同日普通变化合并。满 36 张后优先替换较早的普通留影。','Local only. Scenes are redrawn from recorded fish and lighting. Milestones stay separate, daily edits are grouped. At 36 photos, older routine shots are replaced first.')}</small>
  </section>;
}
