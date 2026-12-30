import {VoyageLog} from './VoyageLog.tsx';
import type {ReturnVoyage} from '../return-voyage.ts';
import {useState} from 'react';
import {albumStyle, DecorPortrait} from './DecorPortrait.tsx';
import {fieldGuide} from './field-guide.ts';
import {chapterName,searchSpecies} from './species-search.ts';
import {settledFish,type CollectionView,type Preferences} from '../collection.ts';
import {species,changeTank,settle,showFish,type SaveHabitat} from './habitat.ts';
import {DECOR} from '../aquarium.ts';
import {FriendEntry,FriendShelf,useFishBook} from './FishFriends.tsx';
import type {DialogueDays} from './fish-friends.ts';

const names = new Map(DECOR.map(item => [item.id, item.name]));
interface Props {initialPage?:0|1|2;voyage?:ReturnVoyage; profile?:string;timezone?:string;dialogueDays?:DialogueDays;preferences?:Preferences; onSave?:SaveHabitat; collection: CollectionView; localPreview?: boolean; english?: boolean; onAquarium: () => void}

export function VoyageCollection(props:Props){
  const [page,show]=useState<number>(props.initialPage??0);
  const en=!!props.english,route=props.voyage;
  if(!route)return <SpeciesAlbum key={props.profile} {...props}/>;
  return <div className="wt-navbook" style={albumStyle}>
    <nav aria-label={en?'Voyage pages':'收藏册栏目'}>
      {(en?['Field guide','Return routes','Rare forms']:['生物图鉴','回游航线','特殊形态']).map((title,i)=>
        <button type="button" key={i} aria-pressed={i===page} onClick={()=>show(i)}>{title}</button>)}
    </nav>
    {page===0?<SpeciesAlbum key={props.profile} {...props}/>:<VoyageLog page={page} show={show} en={en} route={route} collection={props.collection} profile={props.profile} still={props.preferences?.aquarium.reducedMotion} displayed={props.preferences?.aquarium.selected} onAquarium={props.onAquarium}/>}
  </div>;
}

function SpeciesAlbum({preferences,onSave,collection,profile,timezone,dialogueDays, localPreview = false, english = false, onAquarium}: Props) {
  const [filter, setFilter] = useState('');
  const [query,setQuery]=useState('');
  const [specimen, setSpecimen] = useState('');
  const [reading,setReading]=useState('');
  const book=useFishBook(collection,english,profile,timezone,dialogueDays);
  const [saving,setSaving]=useState(false);
  const [failed,setFailed]=useState('');
  const chapters = collection.chapters;
  const tank=preferences?.aquarium;
  const displayed=new Set(tank?.selected);
  const residents=new Set(tank?settledFish(tank):[]);
  const t=(cn:string,en:string)=>english?en:cn;
  async function add(ids:string[],display:boolean,chapter:string) {
    if(!tank||!onSave||saving)return;
    const next=display?showFish(tank,[...tank.selected,...ids]):settle(tank,ids);
    setSaving(true);
    setFailed('');
    try {await onSave({...preferences,aquarium:changeTank(tank,next)});}
    catch {setFailed(chapter);}
    finally {setSaving(false);}
  }
  const total = chapters.reduce((sum, c) => sum + c.rewards.length, 0);
  const matches=searchSpecies(query);
  const nicknames=new Map(book?.friends.map(f=>[f.id,f.nickname]));
  const results=chapters.map(c=>filter&&filter!==c.id?[]:c.rewards.filter(id=>matches(id)||
    nicknames.get(id)?.toLowerCase().includes(query.trim().toLowerCase())));
  const count=results.reduce((n,list)=>n+list.length,0);
  function name(id: string) {
    return (english ? fieldGuide(id)?.[0] : names.get(id)) ?? id;
  }

  function portrait(id: string, unlocked: boolean, chapterName?: string) {
    return <button className="wt-mini-reward" type="button" key={id}
      data-locked={!localPreview && !unlocked} aria-pressed={specimen === id}
      onClick={() => {setReading('');setSpecimen(id === specimen ? '' : id);}}>
      <DecorPortrait id={id}/><span>{nicknames.has(id)&&<span className="wt-friend-mark" aria-hidden="true">✦ </span>}{name(id)}</span>{chapterName && <small>{chapterName}</small>}
    </button>;
  }

  return <div className="wt-voyage" style={albumStyle}>
    <div className="wt-tab-intro"><h2>{english ? 'Voyage field guide' : '航海收藏册'}</h2>
      <p>{english ? total + ' exhibits across ' + chapters.length + ' chapters. Select a specimen to read its field note.' :
        chapters.length + ' 段航程，' + total + ' 件收藏。章节达成后自动解锁，点开图像可读观察笔记。'}</p>
    </div>
    {book&&<FriendShelf book={book} name={name} open={reading} pick={id=>{setSpecimen('');setReading(id);}}/>}
    <div className="wt-album-toolbar">
      <input type="search" aria-label={t('搜索生物','Search species')} value={query}
        placeholder={nicknames.size?t('搜索生物、昵称或章节','Species, nickname or chapter'):t('搜索生物或章节 · 中 / 英','Species or chapter · EN / 中文')}
        onChange={e=>{setQuery(e.target.value);setSpecimen('');}}/>
      <label>{english ? 'Browse' : '浏览航程'}
      <select value={filter} onChange={event => {setFilter(event.target.value); setSpecimen('');}}>
        <option value="">{english ? 'All chapters' : '全部章节'}</option>
        {chapters.map((c, i) => <option key={c.id} value={c.id}>{String(i + 1).padStart(2, '0')} · {chapterName(c,english)}</option>)}
      </select>
    </label><span role="status">{query.trim()?count+t(' 种匹配',' matches'):localPreview ? (english ? 'Full collection on view' : '全图鉴可预览') :
        (english ? 'Collected ' : '已收藏 ') + collection.unlockedDecor.length + ' / ' + total}</span></div>
    {!count&&<div className="wt-no-fish">{t('没有符合条件的生物。','No matching species.')} <button type="button"
      onClick={()=>{setFilter('');setQuery('');setSpecimen('');}}>{t('清除筛选','Clear filters')}</button></div>}
    <div className="wt-route">{chapters.map((c, i) => {
      if (!results[i].length) return null;
      const unlocked=c.unlocked&&tank&&onSave?c.rewards.filter(id=>species.has(id)&&collection.unlockedDecor.includes(id)):[];
      const note = c.rewards.includes(specimen) ? fieldGuide(specimen) : undefined;
      return <section className="wt-chapter" data-completed={c.unlocked} key={c.id}>
        <div className="wt-chapter-no">{String(i + 1).padStart(2, '0')}<span>{c.unlocked ? '✓' : '·'}</span></div>
        <div className="wt-chapter-body">
          <div className="wt-chapter-heading"><h3>{chapterName(c,english)}</h3><span>{c.unlocked ? (english ? 'Completed' : '已完成') : (english ? 'In progress' : '航行中')}</span></div>
          <div className="wt-chapter-progress">
            <label>{english ? 'Active days' : '累计使用'} <b>{c.progress.days} / {c.days} {english ? 'days' : '天'}</b><progress value={c.progress.days} max={c.days}/></label>
            <label>{english ? 'Dialogue rounds' : '完整对话'} <b>{c.progress.dialogues} / {c.dialogues} {english ? 'rounds' : '轮'}</b><progress value={c.progress.dialogues} max={c.dialogues}/></label>
          </div>
          <div className="wt-reward-row">{results[i].map(id => portrait(id,c.unlocked))}</div>
          {note&&<div className="wt-field-note" aria-live="polite">
            <p><strong>{name(specimen)}</strong>　{note[english?2:1]}</p>
            {unlocked.includes(specimen)&&<div className="wt-chapter-actions">
              {displayed.has(specimen)?<small>{t('已在鱼缸中展示','On display')}</small>:
              <button type="button" className="wt-sea-action" disabled={saving} onClick={()=>void add([specimen],true,c.id)}>{t('放入鱼缸','Show in tank')}</button>}
              {residents.has(specimen)?<small>{t('已安家','Settled')}</small>:
              <button type="button" disabled={saving} onClick={()=>void add([specimen],false,c.id)}>{t('仅安家','Settle only')}</button>}
            </div>}
            {book?.allowed.has(specimen)&&<FriendEntry key={specimen} id={specimen} book={book} speciesName={name(specimen)}/>}
          </div>}
          {(c.unlocked||localPreview)&&<div className="wt-chapter-actions">
            {!query.trim()&&unlocked.length>0&&(unlocked.every(id=>displayed.has(id))?<small>{t('本章已全部展示','All on display')}</small>:
              <button type="button" disabled={saving} onClick={()=>void add(unlocked,true,c.id)}>{t('整章放入鱼缸','Display chapter')}</button>)}
            <button type="button" className="wt-text-button" onClick={onAquarium}>{t('布置我的水族馆 →','Decorate my aquarium →')}</button>
            {failed===c.id&&<small role="alert">{t('保存失败，请重试。','Could not save. Try again.')}</small>}
          </div>}
        </div>
      </section>;
    })}</div>
  </div>;
}
