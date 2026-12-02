import {useLayoutEffect, useRef, useState} from 'react';
import {CHAPTERS, type CollectionView, type Preferences} from '../collection.ts';
import {tankCoinRate,rateText} from '../economy.ts';
import {DECOR} from '../aquarium.ts';
import {Aquarium} from './Aquarium.tsx';
import {albumStyle, DecorPortrait} from './DecorPortrait.tsx';
import {fieldGuide} from './field-guide.ts';
import {useStudyChoice,selectStudy,storedView} from './study-choice.ts';
import {VisibilitySwitch} from './VisibilitySwitch.tsx';

const pieces = new Map(DECOR.map(item => [item.id, item]));
const allIds = CHAPTERS.flatMap(c => c.rewards);
const ordinals = new Map(CHAPTERS.map((c,i) => [c.id,i+1]));
const pageSize = 32;
type Settings = Preferences['aquarium'];
interface Props {
  preferences: Preferences;
  collection: CollectionView;
  onSave: (p: Preferences) => Promise<void>;
  localPreview?: boolean;
  studyControls?: boolean;
  english?: boolean;
  equipped?: readonly string[];
}

export function AquariumEditor({preferences, collection, onSave, localPreview = false, studyControls = false, english = false, equipped}: Props) {
  const [settings,setSettings]=useState(preferences.aquarium);
  const latest=useRef(settings), sequence=useRef(0);
  const [failed,setFailed]=useState(false);
  const [chapter,setChapter]=useState(''), [page,setPage]=useState(0);
  const t=(cn:string,en:string)=>english?en:cn;
  useLayoutEffect(()=>{
    latest.current=preferences.aquarium;
    setSettings(preferences.aquarium);
  },[preferences.aquarium]);
  const study=useStudyChoice(), variant=localPreview && studyControls?study:'pixel';
  const config=localPreview?preferences.aquarium:settings;
  const available=new Set(collection.unlockedDecor);
  const currentRate=tankCoinRate(config.selected);
  const inventory=CHAPTERS.find(c=>c.id===chapter)?.rewards??allIds;
  const pages=Math.ceil(inventory.length/pageSize);
  function patch(change:Partial<Settings>){
    if(localPreview)return;
    const before=latest.current;
    // In older profiles, a stocked but hidden tank already represents a visibility choice.
    const hiddenLegacyTank=!before.enabled && before.selected.length>0 && !before.visibilityChosen;
    const next={...before,...(hiddenLegacyTank && {visibilityChosen:true}),...change};
    const revision=++sequence.current;
    latest.current=next;setSettings(next);setFailed(false);
    void onSave({...preferences,aquarium:next}).catch(()=>{
      if(sequence.current===revision){setFailed(true);latest.current=preferences.aquarium;setSettings(preferences.aquarium);}
    });
  }
  return <div className="wt-editor" style={albumStyle}>
    {!localPreview&&<VisibilitySwitch label={t('在新对话页显示水族馆','Show aquarium in new conversations')} checked={config.enabled}
      help={t('同时启用像素风输入框和打字气泡。','Also enables the pixel composer and typing bubbles.')}
      onChange={enabled=>patch({enabled,visibilityChosen:true})}/>}
    <div className="wt-aquarium-stage" data-tank-mode={localPreview?'preview':'earned'}>
      <Aquarium preferences={{...config,enabled:true}} mode="preview" variant={variant} equipped={equipped}/>
      <span>{variant==='pixel'?config.selected.length:variant==='spatial'?4:36} {t('种生物','species')}</span>
    </div>
    {localPreview&&studyControls&&<details className="wt-water-options"><summary>{t('本机样片','Local studies')}</summary>
      <label>{t('水族馆视图','Aquarium view')} <select value={variant} onChange={e=>selectStudy(storedView(e.target.value))}>
        <option value="pixel">{t('二维像素鱼箱','Pixel aquarium')}</option><option value="spatial">{t('三维样片','3D study')}</option><option value="illustration">{t('原版插画','Original illustrations')}</option>
      </select></label></details>}
    {!localPreview&&<details className="wt-water-options"><summary>{t('显示与动效','Display and motion')}</summary>
      <div className="wt-editor-controls">
        <label><input type="checkbox" checked={config.reducedMotion} onChange={e=>patch({reducedMotion:e.target.checked})}/>{t('静水模式（减少动态）','Still water (reduced motion)')}</label>
        <label>{t('生物密度','Density')}<input type="range" min="1" max="100" value={config.density} onChange={e=>patch({density:Number(e.target.value)})}/></label>
        <label>{t('游动速度','Speed')}<input type="range" min=".1" max="3" step=".1" value={config.speed} onChange={e=>patch({speed:Number(e.target.value)})}/></label>
      </div></details>}
    <div className="wt-album-toolbar"><label>{t('浏览航程','Browse')}<select value={chapter} onChange={e=>{setChapter(e.target.value);setPage(0);}}>
      <option value="">{t('全部章节','All chapters')}</option>
      {CHAPTERS.map((c,i)=><option key={c.id} value={c.id}>{String(i+1).padStart(2,'0')} · {c.name}</option>)}
    </select></label><span role="status">{failed?t('保存失败，请重试。','Could not save. Try again.'):localPreview?t('全图鉴展示','Full collection'):t('已解锁 ','Unlocked ')+available.size+' / '+allIds.length}</span></div>
    <div className="wt-decor-grid">{inventory.slice(page*pageSize,(page+1)*pageSize).map(id=>{
      const item=pieces.get(id)!;
      const name=english?(fieldGuide(id)?.[0]??item.name):item.name;
      const unlocked=available.has(id),selected=config.selected.includes(id);
      const label=localPreview?t('图鉴展示','On display'):unlocked?(selected?t('已放入','Placed'):t('点选放入','Add')):t('第','Ch. ')+ordinals.get(item.chapterId)+t('章解锁','');
      const adjusted=localPreview||!unlocked?currentRate:tankCoinRate(selected?config.selected.filter(key=>key!==id):[...config.selected,id]);
      const delta=rateText(Math.abs(currentRate-adjusted),english);
      const production=localPreview||!unlocked?'': ' · '+(selected?t('移出 −','Remove −'):t('加入 +','Add +'))+delta+t(' 金币/时',' coins/h');
      return <button key={id} type="button" className="wt-decor-item" data-selected={!localPreview&&selected} data-locked={!localPreview&&!unlocked}
        disabled={localPreview||!unlocked} aria-pressed={selected} title={name+' · '+label+production}
        onClick={()=>{
          const tank=latest.current;
          const selected=tank.selected.includes(id)?tank.selected.filter(x=>x!==id):[...tank.selected,id];
          const firstPlacement=selected.length===1 && !tank.selected.length && !tank.visibilityChosen;
          patch(firstPlacement?{selected,enabled:true}:{selected});
        }}>
        <DecorPortrait id={id}/><strong>{name}</strong><span>{label}</span>
      </button>;
    })}</div>
    {pages>1&&<nav className="wt-fish-pages" aria-label={t('生物分页','Specimen pages')}>
      <button disabled={!page} onClick={()=>setPage(page-1)}>{t('上一页','Previous')}</button>
      <span>{page+1} / {pages}</span><button disabled={page+1>=pages} onClick={()=>setPage(page+1)}>{t('下一页','Next')}</button>
    </nav>}
  </div>;
}
