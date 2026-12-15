import type {Vivarium} from '../vivarium/scene.ts';
import {createResidents, getResidentAspect} from './residents.ts';
import {createScenery} from './scenery.ts';
import {createEcosystem, type Inhabitant} from './ecosystem.ts';

import {createEncounters,type PixelTankOptions} from './encounters.ts';
export type {PixelTankOptions} from './encounters.ts';
import {createWeather} from './weather.ts';
import {createTypingWater} from './typing-water.ts';

const maxOutputPixels = 2048 * 2048;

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
  const scenery = createScenery(doc,equipped,options.lighting);
  // Reorder only the paint list. The simulation keeps stable neighbours across frames.
  const paint=encounters.residents.slice();
  let residents: ReturnType<typeof createResidents> | undefined;
  let disposed = false, ready = false;
  let w = 0, h = 0;
  // Aquarium owns clock refreshes so system motion changes share one timer.
  canvas.dataset.panoramaRenderer = 'canvas2d-pixel';
  canvas.style.imageRendering = 'pixelated';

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
      const shadowWidth=Math.max(1,Math.round(width*.33));
      ctx!.globalAlpha=.09+p.z*.09;
      ctx!.fillStyle='#235971';
      ctx!.fillRect(Math.round(x-shadowWidth),Math.round(y)-1,shadowWidth*2,2);
      if(p.exposed<.998) {
        ctx!.beginPath();
        ctx!.rect(0,0,w,Math.ceil(y));
        ctx!.clip();
      }
    }
    ctx!.globalAlpha=.56+.44*p.z;
    residents!.draw(ctx!,p.kind,x,y-lift+height*(1-p.exposed),width,p.phase,p.facing,p.tilt + (current?.bank??0) - p.facing*liftFromBubbles*.045, camera.scale>1);
    ctx!.restore();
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
      // In a close-up, give the pictured animal the same pixel pitch as its reef.
      // A single sample grid avoids ultra-fine stipple against enlarged background blocks.
      const pitch=camera.scale===1?1:Math.max(1,Math.round(camera.scale*cssH/726));
      const outputScale = Math.min(camera.scale===1?dpr:1/pitch, 4096 / Math.max(cssW, cssH), Math.sqrt(maxOutputPixels / (cssW * cssH)));
      const outputWidth = Math.max(1, Math.floor(cssW * outputScale));
      const outputHeight = Math.max(1, Math.floor(cssH * outputScale));
      if (canvas.width !== outputWidth) canvas.width = outputWidth;
      if (canvas.height !== outputHeight) canvas.height = outputHeight;
      ctx.setTransform(outputWidth / w, 0, 0, outputHeight / h, 0, 0);
      ctx.imageSmoothingEnabled = false;
    },
    advance(dt,screenSeconds=dt) {
      if (!w || !h) return;
      motion.advance(dt,w/h,screenSeconds);
      encounters.update(motion.time,dt,screenSeconds,w/h,motion.food.age);
      typingWater.advance(screenSeconds,w/h);
      weather.advance(screenSeconds,motion.food.age);
    },
    draw() {
      if (!ready || !residents || !w || !h) return;
      ctx.save();
      ctx.scale(camera.scale,camera.scale);
      ctx.translate(-camera.x*w,-camera.y*h);
      scenery.back(ctx, w, h, motion.time);
      if(canvas.dataset.tankLight!==scenery.light.period)canvas.dataset.tankLight=scenery.light.period;
      weather.back(ctx,w,h,scenery.light.period);
      if(canvas.dataset.tankWeather!==weather.kind)canvas.dataset.tankWeather=weather.kind;
      paint.sort((a,b)=>a.z-b.z);
      let i=0;
      while(i<paint.length&&paint[i].z<.385)drawResident(paint[i++]);
      scenery.shelf(ctx,w,h,motion.time);
      while(i<paint.length&&paint[i].z<.58)drawResident(paint[i++]);
      scenery.mid(ctx,w,h,motion.time);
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
      scenery.dispose();
      weather.dispose();
      delete canvas.dataset.tankWeather;
      delete canvas.dataset.panoramaRenderer;
      delete canvas.dataset.tankLight;
    },
  };
}
