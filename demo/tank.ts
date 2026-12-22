import {createPixelTank,type AquariumPlayback} from '../src/pixel/scene.ts';
import {createFrameClock} from '../src/pixel/frame-clock.ts';
import {pixelCompanionPainter,pixelCompanionSheet,pixelKittenSheet,pixelPersonaSheet} from '../src/pixel/companion-art.ts';
import {advanceCompanion,createCompanion,reactCompanion,sendCompanion,setDaily} from '../src/panorama/companion.ts';
import {accessory,type Outfit} from '../src/partner.ts';
import {isPersonaOutfit} from '../src/partner-catalog.ts';

import type {scenes, Light} from './scenes.ts';
const sleep=matchMedia('(prefers-reduced-motion: reduce)');
const clock=createFrameClock(18);
const stage=document.querySelector<HTMLElement>('#ocean')!;
const pet=document.querySelector<HTMLButtonElement>('#keeper')!;
const glass=document.querySelector<HTMLElement>('#water')!;
const modal=document.querySelector('dialog')!;
let width=stage.clientWidth,height=stage.clientHeight;
const girl=createCompanion(width,height,91,true);
setDaily(girl,{coat:'ginger',collar:'hat',toy:'yarn',days:365});
const load=async (url:string)=>{const image=new Image();image.src=url;await image.decode();return image;};
let sheet:HTMLImageElement|undefined,cat:HTMLImageElement|undefined,types:HTMLImageElement|undefined;
let outfit:Outfit='base',playing=!sleep.matches,frame=0,active:AquariumPlayback|undefined;
const paint=pixelCompanionPainter(pet,()=>sheet,()=>cat,()=>types);
function render(){
  active?.draw();
  if(sheet&&active)paint(girl,accessory(outfit),glass.firstElementChild?.getAttribute('data-tank-light')||'day',undefined,!playing);
}
function resize(){
  width=stage.clientWidth;height=stage.clientHeight;
  if(width<1||height<1)return;
  clock.set({fps:width<700?30:60,lowPower:false});
  active?.resize(width,height);
  advanceCompanion(girl,0,width,height,!playing);
  render();
}
new ResizeObserver(resize).observe(stage);
function tick(now:number){
  frame=requestAnimationFrame(tick);
  const ms=clock.step(now);
  if(ms===undefined)return;
  const start=performance.now();
  active?.advance(ms/1000,ms/1000);
  advanceCompanion(girl,ms,width,height);
  render();
  clock.sample(now,performance.now()-start);
}
export function sync(){
  cancelAnimationFrame(frame);clock.reset();
  if(!active||!playing||modal.open||document.hidden)active?.suspend?.();
  else frame=requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange',sync);
modal.addEventListener('close',sync);
export function running(){return playing;}
export function pause(value:boolean){playing=!value;sync();}
export function wave(){reactCompanion(girl);render();}
pet.onclick=wave;
export async function wear(style:Outfit){
  if(isPersonaOutfit(style)&&!types)types=await load(pixelPersonaSheet);
  outfit=style;wave();
}
export async function keepers(){
  [sheet,cat]=await Promise.all([load(pixelCompanionSheet),load(pixelKittenSheet)]);
  render();
}
// Compose the new scene off screen. Keep the old water live until all sheets have decoded.
export async function change(scene:typeof scenes[number],lighting:Light){
  const canvas=document.createElement('canvas');
  const next=createPixelTank(canvas,scene.fish,32,undefined,['water-'+scene.key,...scene.props],{
    lighting,weather:'off',get reducedMotion(){return !playing;},get economical(){return clock.economical;}
  });
  try {
    await next.prepare();
    next.resize(width,height);
    for(let i=0;i<30;i++)next.advance(.05,.05);
    next.draw();
  }catch(e){next.dispose();throw e;}
  const previous=active;
  active=next;
  glass.replaceChildren(canvas);
  previous?.dispose();
  render();sync();
}
export function feed(x=.5,y=.38){
  if(!active)return;
  const line=Math.max(.08,Math.min(.90,y));
  active.feed(x,line);active.typingBubble?.(x,line);
  if(playing)sendCompanion(girl,x*width);
  else active.advance(.1,.1);
  render();
}
export function photo(){
  const base=glass.querySelector('canvas')!;
  const result=document.createElement('canvas');
  result.width=base.width;result.height=base.height;
  const ctx=result.getContext('2d')!,bounds=stage.getBoundingClientRect();
  const sx=base.width/bounds.width,sy=base.height/bounds.height;
  ctx.imageSmoothingEnabled=false;
  for(const c of stage.querySelectorAll('canvas')){
    if(c.hidden||!c.width||!c.height)continue;
    const b=c.getBoundingClientRect();
    ctx.drawImage(c,Math.round((b.x-bounds.x)*sx),Math.round((b.y-bounds.y)*sy),Math.round(b.width*sx),Math.round(b.height*sy));
  }
  return result;
}
