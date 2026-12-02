import type {Vivarium} from '../vivarium/scene.ts';
import {createResidents, getResidentAspect} from './residents.ts';
import {createScenery} from './scenery.ts';
import {createEcosystem, type Inhabitant} from './ecosystem.ts';

import {createTypingWater} from './typing-water.ts';

const maxOutputPixels = 2048 * 2048;

export function createPixelTank(canvas: HTMLCanvasElement, selected: readonly string[], density: number, _render?:()=>void, equipped:readonly string[]=[]): Vivarium {
  const ctx = canvas.getContext('2d', {alpha: false});
  if (!ctx) throw Error('Canvas 2D is unavailable');
  const doc = canvas.ownerDocument;
  const typingWater = createTypingWater();
  const motion=createEcosystem(selected,density);
  const scenery = createScenery(doc,equipped);
  let residents: ReturnType<typeof createResidents> | undefined;
  let disposed = false, ready = false;
  let w = 0, h = 0;
  canvas.dataset.panoramaRenderer = 'canvas2d-pixel';
  canvas.style.imageRendering = 'pixelated';

  function drawResident(p:Inhabitant) {
    // Perspective is expressed through projected width, softened colour in distant water and occlusion.
    const width=motion.projectedWidth(p,w,h);
    const liftFromBubbles = p.anchored || p.z < .38 || p.width > .13 ? 0 : typingWater.lift(p.x,p.y,w/h);
    const x=p.x*w, y=(p.y - liftFromBubbles*.009)*h;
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
    ctx!.globalAlpha=.42+.58*p.z;
    residents!.draw(ctx!,p.kind,x,y-lift+height*(1-p.exposed),width,p.phase,p.facing,p.tilt - p.facing*liftFromBubbles*.045);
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
      const sceneryStride = Math.max(1, Math.ceil(Math.max(cssW*dpr/1600, cssH*dpr/950)));
      w = Math.max(1, Math.round(cssW*dpr / sceneryStride));
      h = Math.max(1, Math.round(cssH*dpr / sceneryStride));
      motion.reframe(w/h);
      const outputScale = Math.min(dpr, 4096 / Math.max(cssW, cssH), Math.sqrt(maxOutputPixels / (cssW * cssH)));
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
      typingWater.advance(screenSeconds,w/h);
    },
    draw() {
      if (!ready || !residents || !w || !h) return;
      scenery.back(ctx, w, h, motion.time);
      const residentsByDepth=motion.residents.sort((a,b)=>a.z-b.z);
      let i=0;
      while(i<residentsByDepth.length && residentsByDepth[i].z<.58) {
        drawResident(residentsByDepth[i++]);
      }
      scenery.mid(ctx,w,h,motion.time);
      for(;i<residentsByDepth.length;i++) drawResident(residentsByDepth[i]);
      typingWater.draw(ctx,w,h);
      drawFood();
      scenery.front(ctx, w, h, motion.time);
    },
    typingBubble(x,y) { typingWater.release(x,y); },
    feed(x,y) { if(w && h) motion.feed(x,y,w/h); },
    dispose() {
      disposed = true;ready=false;
      residents?.dispose();
      scenery.dispose();
      delete canvas.dataset.panoramaRenderer;
    },
  };
}
