import {drawHorizon} from './horizons.ts';
import type {Vivarium} from '../vivarium/scene.ts';
import {createResidents, getResidentAspect} from './residents.ts';
import {createScenery} from './scenery.ts';
import {createEcosystem, type Inhabitant} from './ecosystem.ts';

import {createEncounters,type PixelTankOptions} from './encounters.ts';
export type {PixelTankOptions} from './encounters.ts';
import {passingPod} from './weather-art.ts';
import {createWeather} from './weather.ts';
import {createTypingWater} from './typing-water.ts';

import {contact,outputSize} from './light-ink.ts';
import {createLivingReef,drawFriend} from './living-reef.ts';
import {placedShopItems,fittingRect} from './shop-setting.ts';

/** The spatial study has no independent observation clock to suspend. */
export interface AquariumPlayback extends Vivarium {
  suspend?():void;
}

export function createPixelTank(canvas: HTMLCanvasElement, selected: readonly string[], density: number, render?:()=>void, equipped:readonly string[]=[],options:PixelTankOptions={}): AquariumPlayback {
  const ctx = canvas.getContext('2d', {alpha: false});
  if (!ctx) throw Error('Canvas 2D is unavailable');
  const doc = canvas.ownerDocument;
  const typingWater = createTypingWater();
  const motion=createEcosystem(selected,density);
  const encounters=createEncounters(motion.residents,selected,equipped,options);
  const {camera}=encounters;
  const weather=createWeather(doc,options,encounters.residents,motion.projectedWidth);
  const scenery = createScenery(doc,equipped,options.lighting,options);
  const reef=!options.replay&&options.reef ? createLivingReef(doc,
    equipped.find(id=>id.startsWith('water-'))??'base',
    (w,h)=>placedShopItems(equipped,w/h,options.layout).map(p=>fittingRect(p,w,h))) : undefined;
  // A school has one identity. Mark its lead swimmer even when the paint order changes.
  const leaders=new Map<Inhabitant,string>();
  if(!options.replay&&options.friends)for(const id of selected){
    const kind=id.slice(id.indexOf('-')+1);
    const lead=encounters.residents.find(p=>p.kind===kind);
    if(lead)leaders.set(lead,id);
  }
  let friends:ReadonlyMap<string,number>|undefined;
  // Reorder only the paint list. The simulation keeps stable neighbours across frames.
  const paint=encounters.residents.slice();
  let residents: ReturnType<typeof createResidents> | undefined;
  let disposed = false, ready = false;
  let w = 0, h = 0;
  // Aquarium owns clock refreshes so system motion changes share one timer.
  canvas.dataset.panoramaRenderer = 'canvas2d-pixel';
  canvas.style.imageRendering = 'pixelated';

  let cssWidth=0,cssHeight=0,pixelRatio=1,light=false;
  function fitOutput(){
    light=!!options.economical;
    const size=outputSize(cssWidth,cssHeight,pixelRatio,camera.scale,light);
    if(canvas.width!==size.width)canvas.width=size.width;
    if(canvas.height!==size.height)canvas.height=size.height;
    ctx!.setTransform(size.width/w,0,0,size.height/h,0,0);
    ctx!.imageSmoothingEnabled=false;
  }
  let nextPass=10;
  function drawResident(p:Inhabitant) {
    // Perspective is expressed through projected width, softened colour in distant water and occlusion.
    const width=motion.projectedWidth(p,w,h);
    if(options.onPass&&motion.time>=nextPass&&!p.anchored&&width>w*.17&&p.x>.17&&p.x<.83&&p.y>.06&&p.y<.76){
      options.onPass(p.x);nextPass=motion.time+42;
    }
    const liftFromBubbles = p.anchored || p.z < .38 || p.width > .13 ? 0 : typingWater.lift(p.x,p.y,w/h);
    const current=weather.pose(p,w/h);
    const x=(p.x+(current?.x??0))*w, y=(p.y+(current?.y??0) - liftFromBubbles*.009)*h;
    const height=p.anchored ? width*getResidentAspect(p.kind) : 0;
    const lift=p.anchored ? height*.5 : 0;
    ctx!.save();
    if(p.anchored) {
      contact(ctx!,x,y,width*.74,Math.min(h/390,width*.032),.19+p.z*.18);
      if(p.exposed<.998) {
        ctx!.beginPath();
        ctx!.rect(0,0,w,Math.ceil(y));
        ctx!.clip();
      }
    }
    ctx!.globalAlpha=.56+.44*p.z;
    residents!.draw(ctx!,p.kind,x,y-lift+height*(1-p.exposed),width,p.phase,p.facing,p.tilt + (current?.bank??0) - p.facing*liftFromBubbles*.045, camera.scale>1,options.rarities?.has(p.kind)?motion.time:undefined);
    ctx!.restore();
    if(friends?.size){
      const id=leaders.get(p);
      const level=id?friends.get(id):undefined;
      if(level!==undefined)drawFriend(ctx!,level,x,y-lift,width,p.anchored?0:p.facing,p.phase,w,h,motion.food,!!options.reducedMotion);
    }
  }
  function drawFood() {
    const f = motion.food;
    if (f.age > 3.6) return;
    const x = f.x * w, y = f.y * h;
    ctx!.save();
    ctx!.globalAlpha = Math.min(1, (3.6 - f.age) * 1.4);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4;
      const spread = (1 - Math.exp(-f.age * 3)) * h * .032;
      const px = Math.round(x + Math.cos(a) * spread + Math.sin(f.age + i) * f.age);
      const py = Math.round(y + Math.sin(a) * spread * .53 + f.age * h * (.009 + (i % 3) * .0015));
      ctx!.fillStyle = '#885347';
      ctx!.fillRect(px, py, 2, 2);
      ctx!.fillStyle = '#ffe292';
      ctx!.fillRect(px, py, 2, 1);
    }
    ctx!.restore();
  }
  return {
    async prepare() {
      const art=createResidents(doc,[...new Set(motion.residents.map(p=>p.kind))]);
      residents=art;
      await Promise.all([scenery.prepare(),art.prepare()]);
      ready=!disposed;
    },
    resize(cssW, cssH) {
      const dpr = Math.min(4, doc.defaultView?.devicePixelRatio || 1);
      // Keep the painted terrain, food and plants on their established pixel grid.
      // Animals are sampled directly into the display buffer through the transform below.
      const sceneryDensity=Math.max(dpr,Math.min(camera.scale*dpr,1600/cssW,950/cssH));
      const sceneryStride=Math.max(1,Math.ceil(Math.max(cssW*sceneryDensity/1600,cssH*sceneryDensity/950)));
      w=Math.max(1,Math.round(cssW*sceneryDensity/sceneryStride));
      h=Math.max(1,Math.round(cssH*sceneryDensity/sceneryStride));
      motion.reframe(w/h);
      encounters.update(motion.time,0,0,w/h,motion.food.age);
      cssWidth=cssW;cssHeight=cssH;pixelRatio=dpr;
      fitOutput();
    },
    advance(dt,screenSeconds=dt) {
      if (!w || !h) return;
      const swim=motion.food.age<4?dt:dt*weather.pace;
      motion.advance(swim,w/h,screenSeconds);
      encounters.update(motion.time,swim,screenSeconds,w/h,motion.food.age);
      typingWater.advance(screenSeconds,w/h);
      weather.advance(screenSeconds,motion.food.age);
    },
    draw() {
      if (!ready || !residents || !w || !h) return;
      // A quality change affects only the output buffer. Never reload sheets or reset paths.
      if(light!==!!options.economical)fitOutput();
      ctx.save();
      ctx.scale(camera.scale,camera.scale);
      ctx.translate(-camera.x*w,-camera.y*h);
      scenery.back(ctx, w, h, motion.time,light);
      if(canvas.dataset.tankLight!==scenery.light.period)canvas.dataset.tankLight=scenery.light.period;
      weather.back(ctx,w,h,scenery.light.period);
      if(options.abyss)drawHorizon(ctx,w,h,motion.time,options.abyss,light);
      if(options.newYear&&weather.kind!=='whales'&&weather.kind!=='aurora'){
        ctx.save();passingPod(ctx,w,h*.93,motion.time,.87,light?2:3);ctx.restore();
      }
      if(canvas.dataset.tankWeather!==weather.kind)canvas.dataset.tankWeather=weather.kind;
      reef?.back(ctx,w,h*.93,options.reef?.(),options.reducedMotion?0:motion.time,scenery.light.night,light);
      if(leaders.size)friends=options.friends?.();
      paint.sort((a,b)=>a.z-b.z);
      let i=0;
      while(i<paint.length&&paint[i].z<.385)drawResident(paint[i++]);
      scenery.shelf(ctx,w,h,motion.time);
      reef?.school(ctx);
      while(i<paint.length&&paint[i].z<.58)drawResident(paint[i++]);
      scenery.mid(ctx,w,h,motion.time);
      reef?.roots(ctx,options.layout);
      while(i<paint.length&&paint[i].z<.884)drawResident(paint[i++]);
      scenery.front(ctx,w,h,motion.time);
      for(;i<paint.length;i++)drawResident(paint[i]);
      scenery.glass(ctx,w);
      weather.front(ctx,w,h);
      encounters.draw(ctx,w,h,motion.time);
      typingWater.draw(ctx,w,h);
      drawFood();
      if(camera.scale===1)scenery.frame(ctx,w,h);
      ctx.restore();
    },
    suspend:weather.suspend,
    typingBubble(x,y) { typingWater.release(x,y); },
    feed(x,y) { if(w && h) motion.feed(camera.x+x/camera.scale,camera.y+y/camera.scale,w/h); },
    dispose() {
      disposed = true;ready=false;
      residents?.dispose();
      reef?.dispose();
      scenery.dispose();
      weather.dispose();
      delete canvas.dataset.tankWeather;
      delete canvas.dataset.panoramaRenderer;
      delete canvas.dataset.tankLight;
    },
  };
}
