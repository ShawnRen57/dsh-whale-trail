import {createPortal} from 'react-dom';
import {useEffect,useRef} from 'react';
import type {AquariumMode,AquariumPreferences} from '../aquarium.ts';
import {createOcean,advanceOcean,attractFish} from '../panorama/model.ts';
import {createCompanion,advanceCompanion,sendCompanion,reactCompanion,type CompanionState} from '../panorama/companion.ts';
import {mapSceneClick} from '../panorama/interaction.ts';
import {PanoramaPainter,type SceneImages} from '../panorama/renderer.ts';
import {MARINE_ATLASES,PET_ATLASES,HABITAT_ART} from './panorama-art.ts';
import {Companion} from './Companion.tsx';
import type {SurfaceRegion} from './platform.tsx';
export interface AquariumProps {preferences:AquariumPreferences;mode:AquariumMode;className?:string;region?:SurfaceRegion;backgroundHost?:HTMLElement;}
/** One scene owns its image cache, simulation, observers and input listeners. No frame RPC. */
export function Aquarium({preferences,mode,className,region,backgroundHost}:AquariumProps){
 const canvas=useRef<HTMLCanvasElement>(null),pet=useRef<HTMLButtonElement>(null),petState=useRef<CompanionState>();
 const latestRegion=useRef(region);latestRegion.current=region;
 const react=()=>{if(petState.current)reactCompanion(petState.current);};
 useEffect(()=>{
  const element=canvas.current,button=pet.current;if(!element||!button||!preferences.enabled||mode==='composer')return;
  const ctx=element.getContext('2d'),doc=element.ownerDocument,view=doc.defaultView;if(!ctx||!view)return;
  let disposed=false,raf=0,width=0,height=0,last=0,painted=0,loaded=false;
  const media=view.matchMedia?.('(prefers-reduced-motion: reduce)');let systemReduced=media?.matches??false;
  const reduced=()=>preferences.reducedMotion||systemReduced;
  const ocean=createOcean(preferences.selected,preferences.density),images:SceneImages={marine:new Map()},pets=new Map<string,HTMLImageElement>();
  const painter=new PanoramaPainter(doc,{marine:MARINE_ATLASES,habitat:HABITAT_ART},images,false);
  const load=(src:string)=>new Promise<HTMLImageElement>((resolve,reject)=>{const image=new view.Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('aquarium image unavailable'));image.src=src;});
  let previousAction='';
  const updatePet=()=>{const s=petState.current;if(!s)return;const a=PET_ATLASES[s.action],visual=button.firstElementChild as HTMLElement|null;if(!a||!visual||!pets.has(s.action))return;const size=s.height/Math.max(.1,PET_ATLASES.idle!.bounds[3]!);button.style.width=`${size*a.bounds[2]!}px`;button.style.height=`${size*a.bounds[3]!}px`;button.style.left=`${s.x-size*a.anchor[0]!+size*a.bounds[0]!}px`;button.style.top=`${s.footY-size*a.anchor[1]!+size*a.bounds[1]!}px`;visual.style.width=visual.style.height=`${size}px`;visual.style.left=`${-size*a.bounds[0]!}px`;visual.style.top=`${-size*a.bounds[1]!}px`;if(previousAction!==s.action){visual.style.backgroundImage=`url("${a.src}")`;previousAction=s.action;}visual.style.backgroundPosition=`${s.frame%3*50}% ${Math.floor(s.frame/3)*100}%`;button.style.transform=`scaleX(${s.action==='walk'||s.action==='run'?s.facing:1})`;button.dataset.action=s.action;button.dataset.frame=String(s.frame);};
  const render=()=>{if(!disposed&&loaded){painter.draw(ctx,width,height,ocean,reduced());updatePet();}};
  const stop=()=>{if(raf)view.cancelAnimationFrame(raf);raf=0;last=0;};
  const tick=(now:number)=>{raf=0;if(disposed||doc.hidden||reduced())return;if(!last)last=now;const dt=Math.min(100,now-last);last=now;advanceOcean(ocean,dt*preferences.speed);if(petState.current)advanceCompanion(petState.current,dt,width,height);if(now-painted>=32){painted=now;render();}raf=view.requestAnimationFrame(tick);};
  const start=()=>{stop();render();if(loaded&&!disposed&&!doc.hidden&&!reduced())raf=view.requestAnimationFrame(tick);};
  const resize=()=>{const r=element.getBoundingClientRect();width=Math.max(1,Math.min(4096,r.width));height=Math.max(1,Math.min(2160,r.height));const dpr=Math.min(1.25,view.devicePixelRatio||1);element.width=Math.round(width*dpr);element.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);if(!petState.current)petState.current=createCompanion(width,height);else advanceCompanion(petState.current,0,width,height,reduced());render();};
  const visibility=()=>doc.hidden?stop():start();const motion=(event:MediaQueryListEvent)=>{systemReduced=event.matches;if(petState.current&&systemReduced){petState.current.action='idle';petState.current.frame=0;}start();};
  let down:{x:number;y:number;id:number}|undefined;
  const point=(event:PointerEvent)=>{if(disposed||!loaded||reduced()||doc.hidden)return;const r=latestRegion.current??element.getBoundingClientRect();return mapSceneClick(event.target,event.clientX,event.clientY,r);};
  const pointerDown=(event:PointerEvent)=>{if(event.button===0&&event.isPrimary!==false&&point(event))down={x:event.clientX,y:event.clientY,id:event.pointerId};else down=undefined;};
  const pointerUp=(event:PointerEvent)=>{const previous=down;down=undefined;if(!previous||previous.id!==event.pointerId||Math.hypot(event.clientX-previous.x,event.clientY-previous.y)>6)return;const p=point(event);if(!p)return;attractFish(ocean,p.x,p.y);if(petState.current)sendCompanion(petState.current,p.x*width);};
  const pointerCancel=()=>{down=undefined;};
  const Resize=view.ResizeObserver,observer=Resize?new Resize(resize):undefined;observer?.observe(element);view.addEventListener('resize',resize);doc.addEventListener('visibilitychange',visibility);media?.addEventListener?.('change',motion);doc.addEventListener('pointerdown',pointerDown,true);doc.addEventListener('pointerup',pointerUp,true);doc.addEventListener('pointercancel',pointerCancel,true);
  resize();
  void Promise.all([load(HABITAT_ART).then(image=>{if(!disposed)images.habitat=image;}),...Array.from(new Set(preferences.selected)).filter(id=>MARINE_ATLASES[id]).map(id=>load(MARINE_ATLASES[id]!.src).then(image=>{if(!disposed)images.marine.set(id,image);})),...Object.entries(PET_ATLASES).map(([id,a])=>load(a.src).then(image=>{if(!disposed)pets.set(id,image);}))]).then(()=>{if(disposed)return;loaded=true;start();}).catch(error=>{if(!disposed)console.warn('[whale-trail] scene assets unavailable',error);});
  return()=>{disposed=true;stop();observer?.disconnect();view.removeEventListener('resize',resize);doc.removeEventListener('visibilitychange',visibility);media?.removeEventListener?.('change',motion);doc.removeEventListener('pointerdown',pointerDown,true);doc.removeEventListener('pointerup',pointerUp,true);doc.removeEventListener('pointercancel',pointerCancel,true);painter.dispose();pets.clear();petState.current=undefined;ctx.clearRect(0,0,width,height);};
 },[preferences.enabled,preferences.selected.join('\0'),preferences.density,preferences.speed,preferences.reducedMotion,mode,backgroundHost]);
 if(!preferences.enabled||mode==='composer')return null;
 const background = <>
  <img src={HABITAT_ART} alt="" aria-hidden="true" draggable={false} style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}/>
  <canvas ref={canvas} aria-hidden="true" data-aquarium-mode={mode} style={{position:'absolute',inset:0,width:'100%',height:'100%',display:'block',pointerEvents:'none'}}/>
 </>;
 // The habitat sits behind native content. The pet keeps its own overlay hit target.
 return <div className={className} data-panorama-scene="" style={{position:'absolute',inset:0,pointerEvents:'none',overflow:'hidden'}}>
  {backgroundHost && region ? createPortal(
   <div data-whale-trail-backdrop="" aria-hidden="true" style={{position:'fixed',left:region.left,top:region.top,width:region.width,height:region.height,zIndex:-1,pointerEvents:'none',overflow:'hidden'}}>
    {background}
   </div>,backgroundHost) : background}
  <Companion ref={pet} onReact={react}/>
 </div>;
}
