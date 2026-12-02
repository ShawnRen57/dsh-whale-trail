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

export const starterWater=base;
const waters:Record<string,string>={
  'water-sunlit':sunlit,'water-moon':moon,'water-ice':ice,'water-harbour':harbour,
};
export function waterPoster(equipped:readonly string[]) {
  return waters[equipped.find(id=>Object.hasOwn(waters,id)) ?? ''] ?? starterWater;
}
type Layer='far'|'mid'|'near';
interface Anchor {x:number;foot:number;size:number;layer:Layer;}
function at(x:number,foot:number,size:number,layer:Layer):Anchor {return {x,foot,size,layer};}
// A sandbar and two offset ridges share the view. Distances are normalized to water height,
// so a shell cannot grow to the size of a rock arch on a wide desktop.
const anchors:Record<string,Anchor>={
  'west-grass':at(.066,.942,.158,'mid'), 'west-sand':at(.175,.977,.054,'near'),
  'west-coral':at(.181,.947,.201,'near'), 'anemone-bed':at(.325,.941,.101,'mid'),
  'star-bed':at(.364,.979,.068,'near'), 'west-tower':at(.235,.865,.147,'far'),
  'west-shelf':at(.137,.88,.33,'mid'), 'east-fan':at(.861,.897,.162,'mid'),
  'east-wreck':at(.640,.873,.244,'far'), 'vent-bed':at(.932,.930,.138,'mid'),
  'central-station':at(.462,.885,.164,'mid'), 'cowrie-bed':at(.621,.981,.041,'near'),
  'clam-bed':at(.765,.963,.108,'near'), 'sanddollar-bed':at(.444,.982,.056,'near'),
  'east-pot':at(.798,.954,.082,'near'), 'worm-bed':at(.572,.947,.087,'mid'),
  'east-coral':at(.972,.972,.177,'near'), 'east-arch':at(.797,.876,.33,'mid'),
  'west-crystal':at(.036,.913,.178,'mid'), 'east-cache':at(.684,.960,.105,'near'),
  'festival-west':at(.273,.924,.153,'mid'), 'festival-east':at(.900,.946,.145,'near'),
  'trophy':at(.520,.957,.103,'near'),
};
const flowing = new Set(['c1-kelp','c2-anemone','c6-seafan','sea-lily','c15-tubeworm']);
interface Placed {id:string;anchor:Anchor;source:[number,number,number,number];}
export function placedShopItems(ids:readonly string[]):Placed[] {
  const selected=new Set(ids);
  const slots=new Set<string>();
  const placed:Placed[]=[];
  for(const item of SHOP_ITEMS) {
    const a=anchors[item.slot];
    if(!selected.has(item.id)||!a||slots.has(item.slot))continue;
    const cell=tiles[item.id];
    if(!cell)continue;
    slots.add(item.slot);
    placed.push({id:item.id,anchor:a,source:[cell[1],cell[2],cell[3],cell[4]]});
  }
  return placed.sort((a,b)=>a.anchor.foot-b.anchor.foot);
}
export function createShopSetting(doc:Document,equipped:readonly string[]) {
  const theme=equipped.find(id=>Object.hasOwn(waters,id))??'base';
  const plate=doc.createElement('img');
  plate.decoding='async';plate.src=artUrl(waterPoster(equipped));
  const placed=placedShopItems(equipped);
  const props=placed.length?doc.createElement('img'):undefined;
  if(props){props.decoding='async';props.src=artUrl(atlas);}
  let ready=false, disposed=false, lastW=0, lastH=0;
  const plates = new Map<Layer,HTMLCanvasElement>();
  const plants:Record<Layer,Placed[]>={far:[],mid:[],near:[]};

  function position(p:Placed,w:number,h:number) {
    const [, , sw,sh]=p.source;
    const scale=Math.min(h*p.anchor.size, w*(p.anchor.size>.21?.37:.25))/Math.max(sw,sh);
    const width=Math.max(2,Math.round(sw*scale)),height=Math.max(2,Math.round(sh*scale));
    const x=Math.round(Math.max(-width*.15,Math.min(w-width*.85,p.anchor.x*w-width/2)));
    return {x,y:Math.round(p.anchor.foot*h)-height,width,height};
  }
  function drawPlant(ctx:CanvasRenderingContext2D,p:Placed,w:number,h:number,t:number) {
    const {x,y,width,height}=position(p,w,h);
    ctx.save();ctx.translate(x,y+height);
    // In still mode t stays fixed. Bottom vertices remain rooted through the whole tidal cycle.
    const skew=.023*Math.sin(t*.94+p.anchor.x*24)+.012*Math.sin(t*1.71+p.anchor.foot*16);
    ctx.transform(1,0,skew,1,0,0);
    ctx.drawImage(props!,...p.source,0,-height,width,height);
    ctx.restore();
  }
  function fit(w:number,h:number) {
    if(!ready||disposed||(w===lastW&&h===lastH))return;
    lastW=w;lastH=h;
    for(const layer of ['far','mid','near'] as const){
      const canvas=plates.get(layer)??doc.createElement('canvas');
      const top=layer==='far'?0:Math.max(0,Math.floor(h*.12));
      canvas.width=w;canvas.height=h-top;
      const ctx=canvas.getContext('2d');if(!ctx)continue;
      plates.set(layer,canvas);ctx.imageSmoothingEnabled=false;
      ctx.translate(0,-top);plants[layer].length=0;
      drawWaterLayer(ctx,plate,theme,layer,w,h);
      for(const p of placed) {
        // Draw remote furnishings just after the middle rock cutout so their anchors stay visible.
        const pass=p.anchor.layer==='far'?'mid':p.anchor.layer;
        if(pass!==layer)continue;
        const {x,y,width,height}=position(p,w,h);
        ctx.fillStyle=p.anchor.layer==='far'?'#35657138':'#35435938';
        ctx.beginPath();ctx.ellipse(x+width*.51,y+height-1,width*.42,Math.max(1,height*.032),0,0,2*Math.PI);ctx.fill();
        if(flowing.has(p.id)){plants[layer].push(p);continue;}
        ctx.globalAlpha=p.anchor.layer==='far'?.82:1;
        ctx.drawImage(props!,...p.source,x,y,width,height);
        ctx.globalAlpha=1;
      }
    }
  }
  return {
    async prepare(){await Promise.all([plate.decode(),...(props?[props.decode()]:[])]);ready=!disposed;},
    draw(ctx:CanvasRenderingContext2D,layer:Layer,w:number,h:number,t:number){
      fit(w,h);const canvas=plates.get(layer);
      if(canvas)ctx.drawImage(canvas,0,layer==='far'?0:Math.max(0,Math.floor(h*.12)));
      for(const p of plants[layer])drawPlant(ctx,p,w,h,t);
    },
    dispose(){ disposed=true;for(const layer of plates.values())layer.width=layer.height=0;plates.clear(); },
  };
}
