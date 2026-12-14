import {artUrl} from './art-url.ts';
import type {CSSProperties} from 'react';
import {marineFish} from '../marine-fish.ts';
import expedition from '../pixel/art/expedition-album.webp';
import album from '../pixel/art/album.webp';
import {ALBUM_KINDS} from '../pixel/art/album-index.ts';

const slots = new Map<string, number>(ALBUM_KINDS.map((kind, i) => [kind, i]));
const expansionSlots = new Map(marineFish.map((fish,i) => [fish.kind,i]));
const columns = 10;
const rows = Math.ceil(ALBUM_KINDS.length / columns);
export const albumStyle = {
  '--wt-specimen-sheet': 'url("' + artUrl(album) + '")',
  '--wt-expedition-sheet': 'url("'+artUrl(expedition)+'")',
  '--wt-specimen-size': columns * 100 + '% ' + rows * 100 + '%',
} as CSSProperties;

/** One transparent, offline sprite sheet for the album and the aquarium inventory. */
export function DecorPortrait({id}: {id: string}) {
  const kind = id.slice(id.indexOf('-') + 1);
  const addedSlot = expansionSlots.get(kind);
  const slot = addedSlot ?? slots.get(kind);
  const sheetRows = addedSlot === undefined ? rows : Math.ceil(marineFish.length / columns);
  const sheetStyle:CSSProperties = addedSlot === undefined ? {} :
    {backgroundImage:'var(--wt-print-expedition,var(--wt-expedition-sheet))', backgroundSize:columns*100+'% '+sheetRows*100+'%'};
  if (slot === undefined) return null;
  return <div className="wt-decor-portrait" aria-hidden="true" data-specimen={id}>
    <i style={{...sheetStyle, backgroundPosition: (slot % columns) * 100 / (columns - 1) + '% ' + Math.floor(slot / columns) * 100 / Math.max(1, sheetRows - 1) + '%'}}/>
  </div>;
}
