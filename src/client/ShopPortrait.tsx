import {artUrl} from './art-url.ts';
import {useLayoutEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {useModalLayer} from './platform.tsx';
import sheets from '../pixel/art/shop/postcards.webp';
import {CloseIcon} from './HeaderIcons.tsx';
import sheet from '../pixel/art/shop/items.webp';
import {tiles,columns,rows} from '../pixel/art/shop/index.ts';
import type {Preferences} from '../collection.ts';
import {Aquarium} from './Aquarium.tsx';
import {placedShopItems,fittingRect,waterPoster} from '../pixel/shop-setting.ts';
import {ReefFrame} from './ReefFrame.tsx';
import {frameOf} from '../frames.ts';

// Attach once to the shelf. Expanding the embedded atlas URL in every product style would
// make a densely populated shop allocate and parse tens of megabytes of repeated CSS.
export const shopSheetStyle={'--wt-shop-sheet':'url("'+artUrl(sheet)+'")','--wt-water-cards':'url("'+artUrl(sheets)+'")'} as CSSProperties;
const waterCards=['water-sunlit','water-moon','water-ice','water-harbour'];

/** The swatch and the placed ornament share the same artist registration. */
export function ShopPortrait({id}:{id:string}) {
  if(frameOf([id])){
    const theme=id==='frame-amber'?'water-sunlit':id==='frame-laurel'?'water-moon':'water-ice';
    return <span className="wt-frame-card" aria-hidden="true" data-shop-portrait={id}>
      <img alt="" src={artUrl(waterPoster([theme]))}/><ReefFrame equipped={[id]}/>
    </span>;
  }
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
    backgroundImage:'var(--wt-print-objects,var(--wt-shop-sheet))',backgroundRepeat:'no-repeat',
    backgroundSize:columns*100+'% '+rows*100+'%',
    backgroundPosition:(i%columns)*100/(columns-1)+'% '+Math.floor(i/columns)*100/(rows-1)+'%',
  }}/>;
}

/** Use the renderer's own crop and footing, including on unusually shallow panes. */
export function TrialMarker({id,items,still,layout}:{layout?:Preferences['aquarium']['layout'];id:string;items:readonly string[];still:boolean}) {
  const marker=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const dot=marker.current, root=dot?.parentElement;
    if(!dot||!root)return;
    const position=()=>{
      const w=root.clientWidth, h=(root.querySelector<HTMLElement>('[data-ocean-frame]')?.clientHeight||root.clientHeight)*.93;
      if(!w||!h)return;
      if(frameOf([id])||waterCards.includes(id)){
        Object.assign(dot.style,{left:'50%',top:'50%',width:'calc(100% - 12px)',height:'calc(100% - 12px)'});
        return;
      }
      const prop=placedShopItems(items,w/h,layout).find(p=>p.id===id);
      if(!prop)return;
      const {x,y,width,height}=fittingRect(prop,w,h);
      Object.assign(dot.style,{left:x+width/2+'px',top:y+height/2+'px',
        width:Math.max(width+14,30)+'px',height:Math.max(height+14,30)+'px'});
    };
    position();
    if(typeof ResizeObserver==='undefined')return;
    const observer=new ResizeObserver(position);
    observer.observe(root);
    const water=root.querySelector('[data-ocean-frame]');
    if(water)observer.observe(water);
    return ()=>observer.disconnect();
  },[id,items,layout]);
  return <div className="wt-focus-prop" data-still={still} data-focus-item={id} ref={marker} aria-hidden="true"/>;
}

/** One canvas only, on demand. Comparing layouts never writes to the host. */
export function ShopTrial({id,name,preferences,equipped,trial,english,placed,onClose,children}:{
  id:string;
  name:string;
  preferences:Preferences['aquarium'];
  equipped:string[];
  trial:string[];
  placed:boolean;
  english:boolean;
  onClose:()=>void;
  children:ReactNode;
}) {
  const [compare,setCompare]=useState(placed);
  const [spot,setSpot]=useState(0);
  const panel=useRef<HTMLDivElement>(null);
  useModalLayer(panel,true,onClose);
  const fittings=compare?equipped:trial;
  return createPortal(<div className="wt-overlay wt-gallery-lightbox">
    <div className="wt-mask" onClick={onClose}/>
    <div ref={panel} role="dialog" aria-modal="true" aria-label={name} className="wt-gallery-print wt-shop-trial">
      <header><h2>{name}</h2>
        <button type="button" onClick={onClose} aria-label={english?'Close preview':'关闭试摆'}><CloseIcon/></button>
      </header>
      <div className="wt-trial-scene" data-trial-items={fittings.join(' ')}>
        <Aquarium preferences={{...preferences,enabled:true}} mode="preview" variant="pixel" equipped={fittings}/>
        {fittings.includes(id)&&!waterCards.includes(id)&&!frameOf([id])&&<TrialMarker key={spot} id={id} items={fittings} layout={preferences.layout} still={preferences.reducedMotion}/>}
      </div>
      <div className="wt-trial-tools">
        <div role="group" aria-label={english?'Compare':'对比布景'}>
          <button type="button" aria-pressed={compare} onClick={()=>setCompare(true)}>{english?'Current':'当前鱼缸'}</button>
          <button type="button" aria-pressed={!compare} onClick={()=>setCompare(false)}>{placed?(english?'After removal':'收起后'):(english?'Preview':'试摆效果')}</button>
          {!waterCards.includes(id)&&!frameOf([id])&&<button type="button" onClick={()=>{setCompare(placed);setSpot(n=>n+1);}}>{english?'Locate':'定位陈设'}</button>}
        </div>
        {children}
      </div>
    </div>
  </div>,document.body);
}
