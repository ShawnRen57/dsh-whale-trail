import type {Layout} from '../placements.ts';
import {contact} from './light-ink.ts';
import {finishSheet} from './inks.ts';
import {anchorFor,type Anchor,type WaterLayer} from './reef-layout.ts';
import {glaze,tankLight,type Lighting} from './tides.ts';
import {drawWaterLayer} from './reef-depth.ts';
import {artUrl} from '../client/art-url.ts';
import {SHOP_ITEMS} from '../shop-catalog.ts';
import {tiles} from './art/shop/index.ts';
import atlas from './art/shop/items.webp';
import base from './art/shop/water-base.webp';
import sunlit from './art/shop/water-sunlit.webp';
import moon from './art/shop/water-moon.webp';
import ice from './art/shop/water-ice.webp';
import harbour from './art/shop/water-harbour.webp';

type Layer=WaterLayer|'shelf';
export const starterWater=base;
const waters:Record<string,string>={
  'water-sunlit':sunlit,'water-moon':moon,'water-ice':ice,'water-harbour':harbour,
};
export function waterPoster(equipped:readonly string[]) {
  return waters[equipped.find(id=>Object.hasOwn(waters,id)) ?? ''] ?? starterWater;
}
// A narrow pane can cut away the very shelf that carried a lighthouse. Reuse a cutout
// from that painting, traced around a real rock lip. The profile steps back into the bank.
const ledges:Record<string, [number,number,number,number]>={
  base:[.055,.585,.192,.260], 'water-ice':[.754,.757,.241,.239],
  'water-harbour':[.015,.591,.145,.275], 'water-moon':[.021,.531,.265,.221],
  'water-sunlit':[.050,.531,.255,.212],
};
function paintShelf(ctx:CanvasRenderingContext2D,plate:HTMLImageElement,theme:string,a:Anchor,w:number,h:number,width:number) {
  const [sx,sy,sw,sh]=ledges[theme]??ledges.base;
  const iw=plate.naturalWidth,ih=plate.naturalHeight;
  const x=Math.round(a.x*w), y=Math.round(a.foot*h);
  const east=a.x>.5, run=east?w-x:x;
  const span=run+width*.55;
  const depth=Math.min(h-y,Math.max(.27*h,span*.98));
  const u=Math.max(1,Math.round(h/375));
  ctx.save();ctx.translate(x,y);ctx.scale(east?1:-1,1);
  ctx.beginPath();ctx.moveTo(run+1,-3*u);
  for(let i=0;i<=20;i++){
    ctx.lineTo(Math.round(run-span*i/20),Math.round(Math.sin(i*1.87)*.86-1)*u);
  }
  for(let i=0;i<=40;i++){
    const j=i/40;
    const edge=span*(1-.72*j*j+.047*Math.cos(j*16)+.013*Math.sin(i*14));
    ctx.lineTo(Math.round((run-edge)/u)*u,Math.round(j*depth));
  }
  ctx.lineTo(run+1,depth);ctx.closePath();ctx.clip();
  const left=run-span*1.08;
  if(theme!=='water-ice'){ctx.translate(run+left,0);ctx.scale(-1,1);}
  ctx.drawImage(plate,iw*sx,ih*sy,iw*sw,ih*sh,left,-3*u,run-left+2,depth+3*u);
  ctx.restore();
}
const flowing = new Set(['c1-kelp','c2-anemone','c6-seafan','sea-lily','c15-tubeworm']);
interface Placed {id:string;anchor:Anchor;source:[number,number,number,number];}
export function placedShopItems(ids:readonly string[],aspect=16/9,layout?:Layout):Placed[] {
  const theme=ids.find(id=>Object.hasOwn(waters,id))??'base';
  const selected=new Set(ids);
  const slots=new Set<string>();
  const placed:Placed[]=[];
  for(const item of SHOP_ITEMS) {
    if(!selected.has(item.id))continue;
    const a=anchorFor(item.id,item.slot,theme,aspect,layout?.find(p=>p.id===item.id));
    if(!a||slots.has(item.slot))continue;
    const cell=tiles[item.id];
    if(!cell)continue;
    slots.add(item.slot);
    placed.push({id:item.id,anchor:a,source:[cell[1],cell[2],cell[3],cell[4]]});
  }
  return placed.sort((a,b)=>a.anchor.foot-b.anchor.foot);
}
export function fittingRect(p:Placed,w:number,h:number) {
  const [, , sw,sh]=p.source;
  const scale=h*p.anchor.size/Math.max(sw,sh);
  const width=Math.max(2,Math.round(sw*scale)),height=Math.max(2,Math.round(sh*scale));
  const x=Math.round(Math.max(-width*.15,Math.min(w-width*.85,p.anchor.x*w-width/2)));
  return {x,y:Math.round(p.anchor.foot*h)-height,width,height};
}
// Normalised light sources on the hand-painted cutouts, not on their bounding boxes.
const lamps:Record<string,[number,number,number,string]>={
  'c4-lighthouse':[.49,.24,.37,'#ffe099'], 'horn-beacon-2027':[.51,.31,.46,'#ffc977'],
  'spring-lamp':[.56,.46,.46,'#ff8d46'], 'pumpkin-beacon':[.54,.36,.43,'#ffaf55'],
  'pearl-throne':[.47,.5,.38,'#fef4ca'], 'lotus-lamp':[.51,.18,.38,'#ffbb87'],
  'moon-rabbit':[.50,.34,.49,'#ffd89c'], 'paper-boat-lantern-2027':[.45,.40,.49,'#ffc878'],
  'c9-observatory':[.25,.54,.22,'#58efff'], 'crescent-pavilion-2027':[.57,.53,.34,'#ffce7e'],
};
function lightPoint(ctx:CanvasRenderingContext2D,x:number,y:number,r:number,ink:string,t:number,light:Lighting) {
  ctx.save();
  const strength=.16+light.night*.71+light.dusk*.40;
  ctx.globalAlpha=strength*(.91+.09*Math.sin(2.1*t));
  ctx.globalCompositeOperation='lighter';
  const halo=ctx.createRadialGradient(x,y,0,x,y,r);
  halo.addColorStop(0,ink);halo.addColorStop(.32,ink+'70');halo.addColorStop(1,ink+'00');
  ctx.fillStyle=halo;ctx.fillRect(x-r,y-r,r*2,r*2);
  ctx.restore();
}
export function createShopSetting(doc:Document,equipped:readonly string[],options:{layout?:Layout}={}) {
  const theme=equipped.find(id=>Object.hasOwn(waters,id))??'base';
  const plate=doc.createElement('img');
  plate.decoding='async';plate.src=artUrl(waterPoster(equipped));
  let lastLayout=options.layout;
  let placed=placedShopItems(equipped,16/9,lastLayout);
  const props=placed.length?doc.createElement('img'):undefined;
  if(props){props.decoding='async';props.src=artUrl(atlas);}
  let ready=false, disposed=false, lastW=0, lastH=0;
  const plates = new Map<Layer,HTMLCanvasElement>();
  const plants:Record<Layer,Placed[]>={far:[],shelf:[],mid:[],near:[]};
  const fronds=new Map<string,HTMLCanvasElement>();
  const plateOf=(p:Placed)=>p.anchor.layer==='far'?'shelf':p.anchor.layer;

  let lastLight:Lighting|undefined;
  function drawPlant(ctx:CanvasRenderingContext2D,p:Placed,w:number,h:number,t:number) {
    const {x,y,width,height}=fittingRect(p,w,h);
    ctx.save();ctx.translate(x,y+height);
    // In still mode t stays fixed. Bottom vertices remain rooted through the whole tidal cycle.
    const skew=.023*Math.sin(t*.94+p.anchor.x*24)+.012*Math.sin(t*1.71+p.anchor.foot*16);
    ctx.transform(1,0,skew,1,0,0);
    const frond=fronds.get(p.id);
    if(frond)ctx.drawImage(frond,0,-height);
    ctx.restore();
  }
  function fit(w:number,h:number,light:Lighting) {
    if(!ready||disposed||(w===lastW&&h===lastH&&light===lastLight&&lastLayout===options.layout))return;
    // During drag, reuse the water and every plane that does not contain a moved prop.
    const incremental=w===lastW&&h===lastH&&light===lastLight;
    const old=placed;
    lastLayout=options.layout;
    lastW=w;lastH=h;lastLight=light;
    placed=placedShopItems(equipped,w/h,lastLayout);
    for(const layer of ['far','shelf','mid','near'] as const){
      const pieces=placed.filter(p=>plateOf(p)===layer);
      if(incremental){
        const prior=old.filter(p=>plateOf(p)===layer);
        if(prior.length===pieces.length&&pieces.every((p,i)=>{
          const a=prior[i].anchor,b=p.anchor;
          return p.id===prior[i].id&&a.x===b.x&&a.foot===b.foot&&a.size===b.size&&a.flip===b.flip&&a.ledge===b.ledge;
        }))continue;
      }
      if(layer==='mid'&&!pieces.length){
        const obsolete=plates.get(layer);
        if(obsolete)obsolete.width=obsolete.height=0;
        plates.delete(layer);plants[layer].length=0;continue;
      }
      const canvas=plates.get(layer)??doc.createElement('canvas');
      // High ledges and floating pieces may extend above the usual cropped band.
      const top=Math.max(0,Math.floor(h*Math.min(({far:0,shelf:0,mid:.22,near:.36}[layer]),
        ...pieces.map(p=>p.anchor.foot-p.anchor.size-.012))));
      canvas.width=w;canvas.height=h-top;
      const ctx=canvas.getContext('2d');if(!ctx)continue;
      plates.set(layer,canvas);ctx.imageSmoothingEnabled=false;
      ctx.translate(0,-top);plants[layer].length=0;
      if(layer!=='mid')drawWaterLayer(ctx,plate,theme,layer==='shelf'?'mid':layer,w,h);
      for(const p of pieces) {
        const {x,y,width,height}=fittingRect(p,w,h);
        if(p.anchor.ledge)paintShelf(ctx,plate,theme,p.anchor,w,h,width);
        contact(ctx,x+width*.5,y+height,width*.84,Math.min(h/352,height*.019),
          p.anchor.layer==='far'?.32:.43,'sand',theme==='water-sunlit'?-1:1);
        const frond=fronds.get(p.id)??doc.createElement('canvas');
        frond.width=width;frond.height=height;
        const brush=frond.getContext('2d',{willReadFrequently:true})!;
        brush.imageSmoothingEnabled=false;
        brush.save();
        if(p.anchor.flip){brush.translate(width,0);brush.scale(-1,1);}
        brush.drawImage(props!,...p.source,0,0,width,height);
        brush.restore();
        finishSheet(brush,width,height);
        if(flowing.has(p.id)){
          brush.save();brush.translate(-x,-y);glaze(brush,w,h,theme,light,false);brush.restore();
          fronds.set(p.id,frond);plants[layer].push(p);continue;
        }
        ctx.globalAlpha=p.anchor.layer==='far'?.88:p.anchor.layer==='mid'?.97:1;
        ctx.drawImage(frond,x,y);
        frond.width=frond.height=0;
        ctx.globalAlpha=1;
      }
      glaze(ctx,w,h,theme,light,layer==='far'||layer==='shelf');
    }
  }
  return {
    async prepare(){await Promise.all([plate.decode(),...(props?[props.decode()]:[])]);ready=!disposed;},
    draw(ctx:CanvasRenderingContext2D,layer:Layer,w:number,h:number,t:number,light:Lighting=tankLight()){
      fit(w,h,light);const canvas=plates.get(layer);
      if(canvas)ctx.drawImage(canvas,0,h-canvas.height);
      for(const p of plants[layer])drawPlant(ctx,p,w,h,t);
      for(const p of placed) {
        if(plateOf(p)!==layer)continue;
        const spot=lamps[p.id];
        if(!spot && p.id!=='c8-vent')continue;
        const {x,y,width,height}=fittingRect(p,w,h);
        if(spot)lightPoint(ctx,x+width*(p.anchor.flip?1-spot[0]:spot[0]),y+height*spot[1],width*spot[2],spot[3],t+p.anchor.x*13,light);
        if(p.id==='c8-vent'){
          ctx.save();ctx.fillStyle='#bdfcff';
          for(let i=0;i<9;i++){
            const u=(t*.34+i*.131)%1;
            ctx.globalAlpha=(1-u)*.84;
            ctx.fillRect(Math.round(x+width*((p.anchor.flip?.58:.42)+.09*Math.sin(i+t*2))),Math.round(y+height*(.20-u*.86)),2,2);
          }
          ctx.restore();
        }
      }
    },
    dispose(){
      disposed=true;
      for(const layer of [...plates.values(),...fronds.values()])layer.width=layer.height=0;
      plates.clear();fronds.clear();
    },
  };
}
