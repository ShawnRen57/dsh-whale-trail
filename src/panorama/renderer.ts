import type {OceanState,OceanEntity} from './model.ts';
import type {AtlasArt} from '../client/panorama-art.ts';
export interface SceneArt {marine:Record<string,AtlasArt>;habitat:string;}
export interface SceneImages {habitat?:HTMLImageElement;marine:Map<string,HTMLImageElement>;}
interface Blend {canvas:HTMLCanvasElement;stamp:number;}
/** Each cache belongs to one mounted scene and is released with it. */
export class PanoramaPainter {
 private blends=new Map<string,Blend>();
 constructor(private doc:Document,private art:SceneArt,private images:SceneImages,private paintHabitat=true){}
 dispose(){this.blends.clear();this.images.marine.clear();this.images.habitat=undefined;}
 private pose(e:OceanEntity,art:AtlasArt,image:HTMLImageElement,time:number,reduced:boolean):CanvasImageSource {
  const cycle=reduced?0:((time/e.placement.period+e.phase)%1)*6;
  const current=Math.floor(cycle),next=(current+1)%6,mix=Math.round((cycle-current)*6)/6,stamp=current*16+Math.round(mix*6);
  let entry=this.blends.get(e.key);if(!entry){const canvas=this.doc.createElement('canvas');canvas.width=art.cell;canvas.height=art.cell;entry={canvas,stamp:-1};this.blends.set(e.key,entry);}
  if(entry.stamp===stamp)return entry.canvas;
  const ctx=entry.canvas.getContext('2d');if(!ctx)return image;
  entry.stamp=stamp;ctx.clearRect(0,0,art.cell,art.cell);
  // Align corresponding anatomy before blending adjacent generated poses.
  // Vertical strips follow the measured body centreline, including the changing tail.
  const curves=art.curves,steps=20,c=art.cell;
  if(e.fixed||e.width<150){ctx.globalCompositeOperation='lighter';for(const[index,weight]of[[current,1-mix],[next,mix]]){ctx.globalAlpha=weight;ctx.drawImage(image,index%3*c,Math.floor(index/3)*c,c,c,0,0,c,c);}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';return entry.canvas;}
  for(const [index,weight] of [[current,1-mix],[next,mix]]){
   if(!weight)continue;ctx.globalAlpha=weight;ctx.globalCompositeOperation='lighter';
   for(let strip=0;strip<steps;strip++){
    const x=strip*c/steps,w=c/steps,ca=curves[current]?.[strip]??.5,cb=curves[next]?.[strip]??.5,cc=curves[index]?.[strip]??.5;
    const shift=((ca*(1-mix)+cb*mix)-cc)*c;
    ctx.drawImage(image,index%3*c+x,Math.floor(index/3)*c,w,c,x,shift,w,c);
   }
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';return entry.canvas;
 }
 draw(ctx:CanvasRenderingContext2D,w:number,h:number,state:OceanState,reduced=false){
  ctx.clearRect(0,0,w,h);const bg=this.images.habitat;
  if(!this.paintHabitat){}else if(bg){const sw=bg.naturalWidth,sh=bg.naturalHeight;ctx.drawImage(bg,0,0,sw,sh*.85,0,0,w,h*.875);ctx.drawImage(bg,0,sh*.85,sw,sh*.07,0,h*.875,w,h*.045);ctx.drawImage(bg,0,sh*.92,sw,sh*.08,0,h*.92,w,h*.08);}
  else {ctx.fillStyle='#e7f1f2';ctx.fillRect(0,0,w,h);}
  for(const e of [...state.entities].sort((a,b)=>a.depth-b.depth)){
   const a=this.art.marine[e.id],image=this.images.marine.get(e.id);if(!a||!image)continue;
   const size=e.width*w/1600/Math.max(.1,a.bounds[2]!),pose=this.pose(e,a,image,state.seconds,reduced);
   ctx.save();ctx.translate(e.x/1600*w,e.y/1000*h);
   if(!e.fixed){ctx.rotate(e.angle);const nativeLeft=['c4-moonfish','c8-oarfish'].includes(e.id)?-1:1;ctx.scale((e.facing<0?-1:1)*nativeLeft*(.8+.2*Math.abs(e.facing)),1);}
   ctx.globalAlpha=e.fixed?1:.78+e.depth*.22;
   ctx.drawImage(pose,-size*a.anchor[0]!,-size*a.anchor[1]!,size,size);ctx.restore();
  }
 }
}
