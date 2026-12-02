import {artUrl} from './art-url.ts';
import {useRef,useState,type CSSProperties} from 'react';
import {createPortal} from 'react-dom';
import {useModalLayer} from './platform.tsx';
import sheets from '../pixel/art/shop/postcards.webp';
import {CloseIcon} from './HeaderIcons.tsx';
import sheet from '../pixel/art/shop/items.webp';
import {tiles,columns,rows} from '../pixel/art/shop/index.ts';
import {waterPoster} from '../pixel/shop-setting.ts';

// Attach once to the shelf. Expanding the embedded atlas URL in every product style would
// make a densely populated shop allocate and parse tens of megabytes of repeated CSS.
export const shopSheetStyle={'--wt-shop-sheet':'url("'+artUrl(sheet)+'")','--wt-water-cards':'url("'+artUrl(sheets)+'")'} as CSSProperties;
const waterCards=['water-sunlit','water-moon','water-ice','water-harbour'];

/** The swatch and the placed ornament share the same artist registration. */
export function ShopPortrait({id}:{id:string}) {
  const tile=tiles[id];
  if(!tile)return null;
  const water=waterCards.indexOf(id);
  if(water>=0)return <span data-shop-portrait={id} aria-hidden="true" style={{
    position:'absolute',inset:0,backgroundImage:'var(--wt-water-cards)',
    backgroundPosition:(water%2)*100+'% '+Math.floor(water/2)*100+'%',backgroundSize:'200% 200%',imageRendering:'pixelated',
  }}/>;
  const i=tile[0];
  return <span aria-hidden="true" data-shop-portrait={id} style={{
    display:'inline-block',width:'100%',maxWidth:'100%',aspectRatio:'1',imageRendering:'pixelated',
    backgroundImage:'var(--wt-shop-sheet)',backgroundRepeat:'no-repeat',
    backgroundSize:columns*100+'% '+rows*100+'%',
    backgroundPosition:(i%columns)*100/(columns-1)+'% '+Math.floor(i/columns)*100/(rows-1)+'%',
  }}/>;
}


export function WaterPostcard({id,name,english}:{id:string;name:string;english:boolean}){
  const [open,setOpen]=useState(false);
  const panel=useRef<HTMLDivElement>(null);
  useModalLayer(panel,open,()=>setOpen(false));
  const label=english?'Preview scenery':'预览缸景';
  return <><button type="button" className="wt-water-postcard" aria-label={label+' · '+name} aria-haspopup="dialog" onClick={()=>setOpen(true)}>
    <ShopPortrait id={id}/><span className="wt-water-zoom">{label} ↗</span>
  </button>
  {open&&createPortal(<div className="wt-overlay wt-gallery-lightbox">
    <div className="wt-mask" onClick={()=>setOpen(false)}/>
    <div ref={panel} role="dialog" aria-modal="true" aria-label={name} className="wt-gallery-print">
      <header><h2>{name}</h2><button type="button" onClick={()=>setOpen(false)} aria-label={english?'Close preview':'关闭缸景预览'}><CloseIcon/></button></header>
      <img alt={name} src={artUrl(waterPoster([id]))}/>
    </div></div>,document.body)}</>;
}
