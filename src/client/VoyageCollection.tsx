import {useState} from 'react';
import {albumStyle, DecorPortrait} from './DecorPortrait.tsx';
import {fieldGuide} from './field-guide.ts';
import type {CollectionView} from '../collection.ts';
import {DECOR} from '../aquarium.ts';

const names = new Map(DECOR.map(item => [item.id, item.name]));
interface Props {collection: CollectionView; localPreview?: boolean; english?: boolean; onAquarium: () => void}

export function VoyageCollection({collection, localPreview = false, english = false, onAquarium}: Props) {
  const [filter, setFilter] = useState('');
  const [specimen, setSpecimen] = useState('');
  const chapters = collection.chapters;
  const total = chapters.reduce((sum, c) => sum + c.rewards.length, 0);
  function name(id: string) {
    return (english ? fieldGuide(id)?.[0] : names.get(id)) ?? id;
  }

  function portrait(id: string, unlocked: boolean, chapterName?: string) {
    return <button className="wt-mini-reward" type="button" key={id}
      data-locked={!localPreview && !unlocked} aria-pressed={specimen === id}
      onClick={() => setSpecimen(id === specimen ? '' : id)}>
      <DecorPortrait id={id}/><span>{name(id)}</span>{chapterName && <small>{chapterName}</small>}
    </button>;
  }

  return <div className="wt-voyage" style={albumStyle}>
    <div className="wt-tab-intro"><h2>{english ? 'Voyage field guide' : '航海收藏册'}</h2>
      <p>{english ? total + ' exhibits across ' + chapters.length + ' chapters. Select a specimen to read its field note.' :
        chapters.length + ' 段航程，' + total + ' 件收藏。章节达成后自动解锁，点开图像可读观察笔记。'}</p>
    </div>
    <div className="wt-album-toolbar"><label>{english ? 'Browse' : '浏览航程'}
      <select value={filter} onChange={event => {setFilter(event.target.value); setSpecimen('');}}>
        <option value="">{english ? 'All chapters' : '全部章节'}</option>
        {chapters.map((c, i) => <option key={c.id} value={c.id}>{String(i + 1).padStart(2, '0')} · {c.name}</option>)}
      </select>
    </label><span>{localPreview ? (english ? 'Full collection on view' : '全图鉴可预览') :
        (english ? 'Collected ' : '已收藏 ') + collection.unlockedDecor.length + ' / ' + total}</span></div>
    <div className="wt-route">{chapters.map((c, i) => {
      if (filter && filter !== c.id) return null;
      const note = c.rewards.includes(specimen) ? fieldGuide(specimen) : undefined;
      return <section className="wt-chapter" data-completed={c.unlocked} key={c.id}>
        <div className="wt-chapter-no">{String(i + 1).padStart(2, '0')}<span>{c.unlocked ? '✓' : '·'}</span></div>
        <div className="wt-chapter-body">
          <div className="wt-chapter-heading"><h3>{c.name}</h3><span>{c.unlocked ? (english ? 'Completed' : '已完成') : (english ? 'In progress' : '航行中')}</span></div>
          <div className="wt-chapter-progress">
            <label>{english ? 'Active days' : '累计使用'} <b>{c.progress.days} / {c.days} {english ? 'days' : '天'}</b><progress value={c.progress.days} max={c.days}/></label>
            <label>{english ? 'Dialogue rounds' : '完整对话'} <b>{c.progress.dialogues} / {c.dialogues} {english ? 'rounds' : '轮'}</b><progress value={c.progress.dialogues} max={c.dialogues}/></label>
          </div>
          <div className="wt-reward-row">{c.rewards.map(id => portrait(id,c.unlocked))}</div>
          {note && <p className="wt-field-note" aria-live="polite"><strong>{name(specimen)}</strong>　{note[english ? 2 : 1]}</p>}
          {(c.unlocked || localPreview) && <button className="wt-text-button" onClick={onAquarium}>{english ? 'Decorate my aquarium →' : '布置我的水族馆 →'}</button>}
        </div>
      </section>;
    })}</div>
  </div>;
}
