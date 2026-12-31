import type {Snapshot} from './BadgeDialog.tsx';
import {getReef} from './reef-store.ts';
import {frameOf} from '../frames.ts';
import {paintFrame} from './frame-art.ts';
import {seasonPainter} from './season-painter.ts';
import {readSea,festivalToday} from './seasons.ts';
import {recordCanvas,downloadCapture,encodePng,type CaptureOptions} from './ocean-capture.ts';

// Use the same gallery crop as the "Water only" window. Offscreen export must never
// read an app screenshot or arbitrary DOM: these are the only allowed layers.
const visibleWater=1/1.0776;
const waterSelector='canvas[data-panorama-renderer="canvas2d-pixel"]';
const stamp=()=>new Date().toISOString().slice(0,19).replace(/[T:]/g,'-');

function target(doc:Document,width:number,height:number){
  const canvas=doc.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const c=canvas.getContext('2d',{alpha:false});
  if(!c)throw Error('Canvas unavailable');
  c.imageSmoothingEnabled=false;
  return {canvas,c};
}

/** Native aspect ratio with explicit pixel and edge budgets (including ultrawide screens). */
export function captureSize(width:number,height:number,wallpaper=false) {
  if(!Number.isFinite(width)||!Number.isFinite(height)||width<2||height<2)throw Error('Empty frame');
  const long=wallpaper?3840:1920;
  const scale=Math.min(long/Math.max(width,height),Math.sqrt(long*long*9/16/width/height));
  const even=(n:number)=>Math.max(2,Math.floor(n*scale/2)*2);
  return {width:even(width),height:even(height)};
}

function waterLayers(stage:HTMLElement,root=stage){
  const tank=Array.from(root.querySelectorAll<HTMLCanvasElement>(waterSelector))
    .find(item=>item.style.visibility==='visible'&&item.width&&item.height);
  if(!tank)throw Error('Aquarium is loading');
  const festival=tank.closest('[data-ocean-frame]')?.querySelector<HTMLCanvasElement>('canvas[data-whale-festival]');
  const frame=stage.querySelector<HTMLCanvasElement>('canvas[data-reef-frame]');
  return {tank,festival,frame};
}
type Layers=ReturnType<typeof waterLayers>;

/** Compositing a short clip reuses the running simulation. Nothing in the UI, including
 * the composer, floating HUD, session signals, username or pointer, is rendered here. */
function waterOnly(c:CanvasRenderingContext2D,{tank,festival,frame}:Layers){
  const {width:w,height:h}=c.canvas;
  if(!tank.width||!tank.height||tank.style.visibility!=='visible')throw Error('Water changed');
  for(const layer of [tank,festival]){
    if(layer?.width&&layer.height)c.drawImage(layer,0,0,layer.width,Math.floor(layer.height*visibleWater),0,0,w,h);
  }
  if(frame?.width&&frame.height)c.drawImage(frame,0,0,w,h);
}

export function invitationWater(stage:HTMLElement){
  const {canvas,c}=target(stage.ownerDocument,1600,900);
  waterOnly(c,waterLayers(stage));
  return canvas;
}

/** Capture from the active new-chat surface, never a shop, shelf or journal preview.
 * The host can portal the water behind the chat and keep just the frame above it. */
export function currentOceanFrame():HTMLCanvasElement|undefined{
  if(typeof document==='undefined')return;
  try{
    const surfaces=document.querySelectorAll<HTMLElement>('[data-whale-trail-surface="full"] [data-panorama-scene]');
    const backs=document.querySelectorAll<HTMLElement>('[data-whale-trail-backdrop]');
    if(surfaces.length!==1||backs.length>1)return;
    const stage=surfaces[0],root=backs[0]??stage;
    const layers=waterLayers(stage,root);
    const {width,height}=captureSize(layers.tank.width,layers.tank.height*visibleWater);
    const {canvas,c}=target(document,width,height);
    waterOnly(c,layers);
    return canvas;
  }catch{return;}
}

/** Render from the saved tank when the host is on a conversation or hasn't painted yet.
 * No discovery callbacks, activity tracking, idle earnings or unlocked preview assets. */
export async function renderOceanFrame(data:Snapshot,signal?:AbortSignal):Promise<HTMLCanvasElement|undefined>{
  if(typeof document==='undefined'||signal?.aborted||!data.preferences?.aquarium)return;
  const prefs=data.preferences.aquarium;
  const existing=prefs.enabled?currentOceanFrame():undefined;
  if(existing)return existing;
  const equipment=data.economy?.equipped??[];
  let tank:import('../pixel/scene.ts').AquariumPlayback|undefined;
  try{
    const [{createPixelTank},{getAbyss,getRarities}]=await Promise.all([import('../pixel/scene.ts'),import('./voyage-store.ts')]);
    if(signal?.aborted)return;
    let encoded='';
    try{encoded=window.localStorage.getItem('whale-trail.seasons.v1.'+encodeURIComponent(data.profileId??'personal'))??'';}catch{}
    const sea=readSea(encoded);
    const event=sea.seasonal?festivalToday(data.timezone):undefined;
    const layer=document.createElement('canvas');
    const {width:w,height:h}=captureSize(16,9);
    const fullHeight=Math.round(h/visibleWater);
    tank=createPixelTank(layer,prefs.selected,prefs.density,undefined,equipment,{
      reducedMotion:true,lighting:prefs.timeOfDay??'auto',weather:sea.weather,
      newYear:event==='new-year',layout:prefs.layout,
      reef:()=>getReef(data.profileId).look,
      rarities:getRarities(data.profileId),abyss:getAbyss(data.profileId)
    });
    tank.resize(w,fullHeight);
    await tank.prepare();
    if(signal?.aborted)return;
    tank.draw();
    const {c,canvas}=target(document,w,h);
    c.drawImage(layer,0,0,layer.width,Math.floor(layer.height*visibleWater),0,0,w,h);
    if(event){
      const mural=document.createElement('canvas');
      seasonPainter(mural,event,data.timezone)(w,fullHeight,0,true);
      c.drawImage(mural,0,0,mural.width,Math.floor(mural.height*visibleWater),0,0,w,h);
    }
    const frame=frameOf(equipment);
    if(frame){
      const border=document.createElement('canvas');
      border.width=384;border.height=216;
      const ink=border.getContext('2d');
      if(ink){paintFrame(ink,384,216,frame.id);c.drawImage(border,0,0,w,h);}
    }
    return canvas;
  }catch{return;}
  finally{tank?.dispose();}
}

export async function oceanMovie(stage:HTMLElement,options:CaptureOptions={}){
  const layers=waterLayers(stage);
  const {width,height}=captureSize(layers.tank.width,layers.tank.height*visibleWater);
  const {canvas,c}=target(stage.ownerDocument,width,height);
  try{
    const blob=await recordCanvas(canvas,()=>{
      if(!stage.isConnected||!layers.tank.isConnected)throw Error('Scene closed');
      waterOnly(c,layers);
    },options);
    if(!options.signal?.aborted)downloadCapture(blob,'Whale-Trail-Sea-'+stamp(),stage.ownerDocument);
  }finally{canvas.width=canvas.height=0;}
}

export async function oceanPhoto(stage:HTMLElement) {
  const bounds=stage.getBoundingClientRect();
  const doc=stage.ownerDocument;
  const {width,height}=captureSize(bounds.width,bounds.height,true);
  const {canvas,c}=target(doc,width,height);
  const scaleX=width/bounds.width,scaleY=height/bounds.height;
  const {tank,festival,frame}=waterLayers(stage);
  try{
    for(const el of [tank,festival,frame,...Array.from(stage.querySelectorAll<HTMLCanvasElement>('canvas[data-whale-pixel-sprite],canvas[data-whale-kitten]'))]){
      if(!el||el.hidden||!el.width||!el.height)continue;
      const r=el.getBoundingClientRect();
      if(!r.width||!r.height)continue;
      c.drawImage(el,Math.round((r.left-bounds.left)*scaleX),Math.round((r.top-bounds.top)*scaleY),Math.ceil(r.width*scaleX),Math.ceil(r.height*scaleY));
    }
    const blob=await encodePng(canvas);
    downloadCapture(blob,'Whale-Trail-'+stamp(),doc);
  }finally{canvas.width=canvas.height=0;}
}
