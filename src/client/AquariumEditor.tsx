import {DecorPortrait} from './DecorPortrait.tsx';
import {useEffect,useState} from 'react';
import type {Preferences,CollectionView} from '../collection.ts';
import {DECOR} from '../aquarium.ts';
import {Aquarium} from './Aquarium.tsx';
export function AquariumEditor({preferences,collection,onSave,localPreview=false,english=false}:{preferences:Preferences;collection:CollectionView;onSave:(p:Preferences)=>Promise<void>;english?:boolean;localPreview?:boolean}) {
 const [draft,setDraft]=useState(preferences),[busy,setBusy]=useState(false),[error,setError]=useState(''),[saved,setSaved]=useState(false);
 useEffect(()=>{setDraft(preferences);},[preferences]);const config=draft.aquarium;
 const patch=(v:Partial<Preferences['aquarium']>)=>{setDraft(p=>({...p,aquarium:{...p.aquarium,...v}}));setSaved(false);};
 const save=async()=>{setBusy(true);setError('');try{await onSave(draft);setSaved(true);}catch{setError(english?'Could not save. Try again.':'保存失败，请重试。');}finally{setBusy(false);}};
 const available=new Set(localPreview?DECOR.map(item=>item.id):collection.unlockedDecor);
 const availability=localPreview?(english?`Local preview · ${available.size} pieces available`:`本地调试 · ${available.size} 件可布置`):(english?`${available.size} pieces unlocked`:`已解锁 ${available.size} 件装饰`);
 return <div className="wt-editor"><div className="wt-tab-intro"><span className="wt-eyebrow">YOUR LITTLE OCEAN</span><h2>{english?'An ocean that grows with you.':'把喜欢的海洋，留在身边。'}</h2><p>{english?'A panoramic aquarium for new conversations. Click open water to gather small fish and guide your whale companion.':'新对话里的一整面海洋。点击空白处，小鱼聚拢，鲸鱼娘陪你散步。'}</p></div>
 <div className="wt-aquarium-stage"><Aquarium preferences={{...config,enabled:true}} mode="preview"/><span>{config.selected.length?(english?'Live preview':'动态预览'):(english?'Choose your first ocean residents below':'从下方选择已解锁的海洋居民')}</span></div>
 <div className="wt-editor-controls"><label className="wt-checkbox"><input type="checkbox" checked={config.enabled} onChange={e=>patch({enabled:e.target.checked})}/>{english?'Show my aquarium in Harness':'在 Harness 页面显示水族馆'}</label><label className="wt-checkbox"><input type="checkbox" checked={config.reducedMotion} onChange={e=>patch({reducedMotion:e.target.checked})}/>{english?'Still water (reduced motion)':'静水模式（减少动态）'}</label><label>{english?'Density':'生物密度'} <input type="range" min="1" max="100" value={config.density} onChange={e=>patch({density:+e.target.value})}/></label><label>{english?'Speed':'游动速度'} <input type="range" min="0.1" max="3" step="0.1" value={config.speed} onChange={e=>patch({speed:+e.target.value})}/></label></div>
 <div className="wt-save-row"><button className="wt-primary" disabled={busy} onClick={()=>void save()}>{busy?(english?'Saving…':'保存中…'):(english?'Save aquarium':'保存水族馆')}</button><span role="status">{error|| (saved?(english?'Saved':'已保存'):availability)}</span></div>
 <div className="wt-decor-grid">{DECOR.map(item=>{const unlocked=available.has(item.id),checked=config.selected.includes(item.id);return <button key={item.id} type="button" className="wt-decor-item" data-selected={checked} data-locked={!unlocked} disabled={!unlocked||busy} aria-pressed={checked} onClick={()=>patch({selected:checked?config.selected.filter(id=>id!==item.id):[...config.selected,item.id]})}><DecorPortrait id={item.id}/><strong>{item.name}</strong><span>{unlocked?(checked?(english?'In aquarium':'已放入'):(english?'Add':'放入水族馆')):(english?`Chapter ${item.chapterId.slice(1)}`:`第 ${item.chapterId.slice(1)} 章解锁`)}</span></button>;})}</div></div>;
}
