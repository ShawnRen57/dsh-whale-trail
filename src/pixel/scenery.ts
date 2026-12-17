import {createShopSetting} from './shop-setting.ts';

import {nightPlankton,tankLight} from './tides.ts';
import type {TimeOfDay} from '../collection.ts';

type Context = CanvasRenderingContext2D;
const waterRatio = .93;
const unit = (height: number) => Math.max(1, Math.round(height / 480));

/** Sparse moving highlights leave the residents and the native composer easy to read. */
function waterLight(ctx: Context, w: number, water: number, time: number) {
  ctx.fillStyle = '#edffe3';
  const pixel = unit(water);
  for (let i = 0; i < 18; i++) {
    const phase = i * 2.409;
    ctx.globalAlpha = .11 + .13 * (1 + Math.sin(time * .68 + phase));
    const x = Math.round(((i * .3781) % 1) * w + Math.sin(time * .31 + phase) * 4);
    const y = Math.round(water * (.011 + (i % 4) * .004));
    ctx.fillRect(x, y, pixel * (2 + i % 8), pixel);
  }
  ctx.fillStyle = '#c4fff1';
  for (let i = 0; i < 16; i++) {
    const phase = (time / (7.4 + (i % 3) * .9) + i * .173) % 1;
    const root = i < 10 ? .925 : .086;
    const x = Math.round(w * (root + .017 * Math.sin(i * 2.13 + phase * 9)) + Math.sin(i + time * .8) * 2);
    const y = Math.round(water * (.90 - phase * (i < 10 ? .68 : .42)));
    ctx.globalAlpha = .55 * Math.min(1, phase * 10, (1 - phase) * 8);
    ctx.fillRect(x, y - pixel, 2 * pixel, pixel);
    if (i % 3 === 0) {
      ctx.fillRect(x - pixel, y, pixel, 2 * pixel);
      ctx.fillRect(x + 2 * pixel, y, pixel, 2 * pixel);
      ctx.fillRect(x, y + 2 * pixel, 2 * pixel, pixel);
    }
  }
  ctx.globalAlpha = 1;
}

/** Enamel glazing bead and pale terrazzo on the dry visitor side, drawn on the tank's own pixel grid. */
function galleryWindow(ctx: Context, w: number, h: number, water: number) {
  const u = unit(h);
  const fill = (ink: string, x: number, y: number, width: number, height: number) => {
    ctx.fillStyle = ink;
    ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(width), Math.ceil(height));
  };
  const foot = h - water;
  fill('#26344c',0,0,w,2*u);
  fill('#a9cfd1',0,2*u,w,u);
  for (const right of [false,true]) {
    const edge = (distance: number, thick: number) => right ? w-(distance+thick)*u : distance*u;
    fill('#303d53',edge(0,2),0,2*u,water);
    fill('#65859b',edge(2,1),0,u,water);
    fill('#bedcd1',edge(3,1),0,u,water);
    fill('#82abbb',edge(4,1),3*u,u,water-3*u);
  }
  fill('#293950',0,water,w,2*u);
  fill('#6e8791',0,water+2*u,w,u);
  fill('#f4dfb7',0,water+3*u,w,2*u);
  fill('#c39273',0,water+5*u,w,u);
  fill('#796b76',0,water+6*u,w,u);
  fill('#e0cbb7',0,water+7*u,w,Math.max(1,foot-7*u));
  fill('#f2e0c4',0,water+7*u,w,2*u);
  const seam = water + Math.max(9 * u, Math.round(foot * .64));
  fill('#b8aeb1',0,seam,w,u);
  fill('#eddbc4',0,seam+u,w,u);
  const tile = Math.max(40, Math.round(h * .226));
  for (let i = -1; i * tile < w + tile; i++) {
    const a = i * tile;
    for (let y = water + 8*u; y < h; y++) {
      const offset = y > seam ? tile * .55 : tile * .12;
      const j = a + offset + ((a + offset) / w - .5) * (y-water) * .64;
      fill('#c8b8b2',j,y,u,1);
    }
    const sx = a + tile * .52;
    fill('#c59a6d',sx,water+3*u,3*u,u);
    fill('#f9eed2',sx+u,water+3*u,u,u);
    // Keep the walking surface quiet. Flat glass reflections gather next to the side mullions.
    const side = Math.abs(sx / w - .5) * 2;
    if (side > .52) {
      const span = Math.round(tile * (.06 + .13 * side));
      const t = water + 9*u + (Math.abs(i) % 3)*u;
      fill('#d4c9ba',sx-span,t,span,u);
      fill('#dfd5c4',sx-span-3*u,t+u,span*.65,u);
      fill('#e9dfc8',sx+tile*.29,t+2*u,span*.5,u);
    }
    fill('#d4c0b1',a+tile*.34,seam+6*u,3*u,u);
    fill('#f2dfc5',a+tile*.34+u,seam+5*u,2*u,u);
  }
  // Angled, stepped brass corner joints suggest the physical rim even in a narrow editor preview.
  for (let i = 0; i < 5; i++) {
    fill('#efd3a9',i*u,water-(5-i)*u,(5-i)*u,u);
    fill('#efd3a9',w-5*u,water-(5-i)*u,(5-i)*u,u);
    fill('#829caa',i*u,3*u+i*u,Math.max(1,5-i)*u,u);
    fill('#829caa',w-5*u,3*u+i*u,Math.max(1,5-i)*u,u);
  }
}

export function createScenery(doc: Document,equipped:readonly string[] = [],mode:TimeOfDay='auto',options:{layout?:import('../placements.ts').Layout}={}) {
  const setting=createShopSetting(doc,equipped,options);
  let rim:HTMLCanvasElement|undefined;
  let water=1;
  let minute=0, light=tankLight(mode);
  function fit(w:number,h:number) {
    if(rim?.width===w && rim.height===h)return;
    water=Math.max(1,Math.round(h*waterRatio));
    rim=doc.createElement('canvas');rim.width=w;rim.height=h;
    const brush=rim.getContext('2d');
    if(brush)galleryWindow(brush,w,h,water);
  }
  return {
    prepare:setting.prepare,
    get light(){return light;},
    back(ctx:Context,w:number,h:number,t:number,economical=false){
      fit(w,h);
      if(mode==='auto'){
        const tick=Math.floor(Date.now()/60000);
        if(tick!==minute){
          minute=tick;
          const next=tankLight(mode);
          if(next.night!==light.night||next.dawn!==light.dawn||next.dusk!==light.dusk||next.period!==light.period)light=next;
        }
      }
      setting.draw(ctx,'far',w,water,t,light);
      if(!economical||light.night<.5)waterLight(ctx,w,water,t);
      if(!economical||light.night>=.5)nightPlankton(ctx,w,water,t,light);
    },
    shelf(ctx:Context,w:number,h:number,t:number){
      fit(w,h);setting.draw(ctx,'shelf',w,water,t,light);
    },
    mid(ctx:Context,w:number,h:number,t:number){
      fit(w,h);setting.draw(ctx,'mid',w,water,t,light);
    },
    front(ctx:Context,w:number,h:number,t:number){
      fit(w,h);setting.draw(ctx,'near',w,water,t,light);
    },
    glass(ctx:Context,w:number){
      // One shared pane tints lit fish, their shadows and the hand-painted reef together.
      const darkness=light.night*.205+light.dawn*.055+light.dusk*.112;
      if(!darkness)return;
      ctx.save();ctx.fillStyle=light.night>=.36?'#101e53':light.dusk>0?'#7a244c':'#f8c579';
      ctx.globalAlpha=darkness;ctx.fillRect(0,0,w,water);ctx.restore();
    },
    frame(ctx:Context,w:number,h:number){
      if(rim)ctx.drawImage(rim,0,0);
      if(light.night+light.dusk+light.dawn>0) {
        ctx.save();ctx.fillStyle=light.night>.5?'#1b2849':'#bd6248';
        ctx.globalAlpha=light.night*.59+light.dawn*.10+light.dusk*.26;
        ctx.fillRect(0,water,w,h-water);ctx.restore();
      }
    },
    dispose(){setting.dispose();if(rim)rim.width=rim.height=0;rim=undefined;},
  };
}
