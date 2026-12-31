import {createPixelTank,type AquariumPlayback} from '../src/pixel/scene.ts';
import {createFrameClock} from '../src/pixel/frame-clock.ts';
import {pixelCompanionPainter,pixelCompanionSheet,pixelKittenSheet,pixelPersonaSheet} from '../src/pixel/companion-art.ts';
import {advanceCompanion,createCompanion,reactCompanion,sendCompanion,setDaily} from '../src/panorama/companion.ts';
import {accessory,type Outfit} from '../src/partner.ts';
import {isPersonaOutfit} from '../src/partner-catalog.ts';
import {frameOf} from '../src/frames.ts';
import {paintFrame} from '../src/client/frame-art.ts';
import {seasonPainter} from '../src/client/season-painter.ts';
import type {ReefLook} from '../src/reef.ts';
import type {Visit} from '../src/visit.ts';
import type {scenes, Light} from './scenes.ts';

type Look=NonNullable<Visit['look']>;
const defaultLook:Look={outfit:'base',coat:'ginger',collar:'hat',toy:'yarn'};
const sleep=matchMedia('(prefers-reduced-motion: reduce)');
const stage=document.querySelector<HTMLElement>('#ocean')!;
const pet=document.querySelector<HTMLButtonElement>('#keeper')!;
const catLayer=document.querySelector<HTMLCanvasElement>('#kitten')!;
const shadow=document.querySelector<HTMLElement>('#shadow')!;
const glass=document.querySelector<HTMLElement>('#water')!;
const modal=document.querySelector('dialog')!;
let width=stage.clientWidth,height=stage.clientHeight;
const girl=createCompanion(width,height,91,true);

// No account settings, timers, rewards or visit history are read in this viewer.
let clock=createFrameClock(18);
let playing=!sleep.matches,frame=0,active:AquariumPlayback|undefined;
let speed=1,elapsed=0,look:Look|undefined;
let sampleReef:ReefLook|undefined;
export function showGrowth(reef?:ReefLook){
  sampleReef=reef;
  render(); // Compare the same fish positions, including with reduced motion.
}
let festival:Visit['festival'],mural:HTMLCanvasElement|undefined;
let paintSeason:ReturnType<typeof seasonPainter>|undefined;
let border:HTMLCanvasElement|undefined;
let sheet:HTMLImageElement|undefined,cat:HTMLImageElement|undefined,types:HTMLImageElement|undefined;
const paint=pixelCompanionPainter(pet,()=>sheet,()=>cat,()=>types);
pet.hidden=true;
const cached=new Map<string,Promise<HTMLImageElement>>();
function load(url:string){
  const found=cached.get(url);
  if(found)return found;
  const image=new Image();
  image.src=url;
  const pending=image.decode().then(()=>image,err=>{cached.delete(url);throw err;});
  cached.set(url,pending);
  return pending;
}
export async function keepers(){
  [sheet,cat]=await Promise.all([load(pixelCompanionSheet),load(pixelKittenSheet)]);
}
async function prepareLook(style:Outfit){
  await Promise.all([keepers(),isPersonaOutfit(style)&&!types
    ?load(pixelPersonaSheet).then(img=>{types=img;}):undefined]);
}
function dress(next?:Look){
  look=next;
  pet.hidden=!next;
  if(next)setDaily(girl,{coat:next.coat,collar:next.collar,toy:next.toy,days:365});
  else shadow.hidden=catLayer.hidden=true;
}
export function keeperVisible(){return !!look;}
export function currentLook(){return look&&{...look};}

// The keeper stands on the gallery floor. Water-only visits crop that strip just
// like the plugin, including in exported pictures and pointer coordinates.
const waterOnly=1.0776;
const scaleY=()=>look?1:waterOnly;
function render(){
  if(!active||width<1||height<1)return;
  active.draw();
  paintSeason?.(width,height*scaleY(),elapsed,!playing);
  if(look&&sheet){
    const layer=glass.firstElementChild as HTMLCanvasElement;
    paint(girl,accessory(look.outfit,layer.dataset.tankWeather,festival),layer.dataset.tankLight,undefined,!playing);
  }
}
function resize(){
  width=stage.clientWidth;height=stage.clientHeight;
  if(width<1||height<1)return;
  clock.set({fps:width<700?30:60,lowPower:false});
  if(!active)return;
  const tank=glass.firstElementChild as HTMLCanvasElement;
  tank.style.height=scaleY()*100+'%';
  if(mural)mural.style.height=tank.style.height;
  active.resize(width,height*scaleY());
  if(look)advanceCompanion(girl,0,width,height,!playing);
  // The frame stays on the viewport edge even when the floor is cropped.
  if(border){
    const unit=Math.min(width/324,height/216);
    border.width=Math.min(2400,Math.round(width/unit));
    border.height=Math.min(1600,Math.round(height/unit));
    const ink=border.getContext('2d');
    if(ink)paintFrame(ink,border.width,border.height,border.dataset.reefFrame!);
  }
  render();
}
new ResizeObserver(resize).observe(stage);
function tick(now:number){
  frame=requestAnimationFrame(tick);
  const ms=clock.step(now);
  if(ms===undefined)return;
  const start=performance.now();
  elapsed+=ms/1000;
  active?.advance(ms/1000*speed,ms/1000);
  if(look)advanceCompanion(girl,ms,width,height);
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
export function wave(){if(look){reactCompanion(girl);render();}}
pet.onclick=wave;
export async function wear(style:Outfit){
  await prepareLook(style);
  const hadKeeper=!!look;
  dress({...(look??defaultLook),outfit:style});
  if(!hadKeeper)resize();
  wave();
}

// Compose the new scene off screen and keep the old water live until all
// decoded assets are ready. A failed request leaves the prior aquarium intact.
export async function change(scene:typeof scenes[number],lighting:Light,visit?:Visit){
  const draft=visit?.scene;
  const nextLook=visit?visit.look:(look??defaultLook);
  const fish=draft?.selected??scene.fish;
  const equipment=draft?.equipped??['water-'+scene.key,...scene.props];
  const canvas=document.createElement('canvas');
  const nextClock=createFrameClock(fish.length);
  nextClock.set({fps:width<700?30:60,lowPower:false});
  const next=createPixelTank(canvas,fish,draft?.density??32,undefined,equipment,{
    // A visit renders exactly the shared scene, regardless of query parameters.
    reef:visit?undefined:()=>sampleReef,
    lighting,weather:draft?.weather??'off',layout:draft?.layout,
    abyss:visit?.abyss,rarities:new Set(visit?.forms),newYear:visit?.festival==='new-year',
    get reducedMotion(){return !playing;},get economical(){return nextClock.economical;}
  });
  const nextSpeed=draft?.speed??1;
  try {
    await Promise.all([next.prepare(),nextLook&&prepareLook(nextLook.outfit)]);
    next.resize(Math.max(1,width),Math.max(1,height)*(nextLook?1:waterOnly));
    for(let i=0;i<30;i++)next.advance(.05*nextSpeed,.05);
    next.draw();
  }catch(e){next.dispose();throw e;}
  const previous=active;
  active=next;clock=nextClock;speed=nextSpeed;elapsed=0;
  dress(nextLook);
  glass.replaceChildren(canvas);
  festival=visit?.festival;
  mural=festival?document.createElement('canvas'):undefined;
  paintSeason=festival&&mural?seasonPainter(mural,festival,undefined,true):undefined;
  if(mural){
    mural.dataset.whaleFestival=festival;
    glass.append(mural);
  }
  const edge=frameOf(equipment);
  border=edge?document.createElement('canvas'):undefined;
  if(border&&edge){
    border.dataset.reefFrame=edge.id;
    glass.append(border);
  }
  previous?.dispose();
  resize();sync();
}
export function feed(x=.5,y=.38){
  if(!active)return;
  const line=Math.max(.08,Math.min(.90,y/scaleY()));
  active.feed(x,line);active.typingBubble?.(x,line);
  if(playing&&look)sendCompanion(girl,x*width);
  if(!playing)active.advance(.1*speed,.1);
  render();
}
export function photo(){
  const base=glass.querySelector('canvas')!;
  const result=document.createElement('canvas');
  result.width=base.width;result.height=Math.round(base.height/scaleY());
  const ctx=result.getContext('2d')!,bounds=stage.getBoundingClientRect();
  const sx=result.width/bounds.width,sy=result.height/bounds.height;
  ctx.imageSmoothingEnabled=false;
  // Only copy the water, artwork, and visible sprites. Never capture UI or QR codes.
  const layers=[base,mural,border,look&&pet.querySelector('canvas'),look&&catLayer];
  for(const c of layers){
    if(!c||c.hidden||!c.width||!c.height)continue;
    const b=c.getBoundingClientRect();
    ctx.drawImage(c,Math.round((b.x-bounds.x)*sx),Math.round((b.y-bounds.y)*sy),Math.round(b.width*sx),Math.round(b.height*sy));
  }
  return result;
}
