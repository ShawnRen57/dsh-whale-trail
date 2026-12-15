import type {DailyOptions} from '../daily.ts';
import {ink,blue,berry,rose,gold,copper,pearl,cyan,aqua,pen} from './daily-brush.ts';
type Coat=DailyOptions['coat'];
type Pattern='brown'|'ginger'|'black'|'white'|'charcoal';
const shades:Record<Pattern,number[]>={
  ginger:[0x754337,0xb77043,0xdc945a,0xefba7a,0xf5d39a],
  white:[0x887482,0xbba69e,0xe4d2bd,0xffebcb,0xfff2d9],
  brown:[0x42313e,0x705053,0xa47c68,0xc59f7e,0xe8c097],
  charcoal:[0x261e32,0x413342,0x624353,0x8f6559,0xb79677],
  black:[0x181729,0x232238,0x32324a,0x4b4b66,0x676686],
};
const palette=new Map<number,number>();
for(const [i,list] of [
 [0x8e5239,0x54353a,0x765951],[0xb77043,0x9c735b],[0xdc945a,0xba956c,0xe39881],
 [0xefba7a,0xddb780,0xf2b393],[0xf5d39a,0xffd0aa,0xf6d9a0],
].entries())for(const color of list)palette.set(color,i);
const ivory=new Set([0xffebcb,0xf3e3cb,0xfff2d9,0xe4d2bd,0xd3bdaf,0xffdfbd]);
const cached=new WeakMap<HTMLImageElement,Map<Coat,HTMLCanvasElement>>();
/** Keep hands/face out of the two cuddle-frame colour masks. These runs include the ears. */
const carried=[
  [122,183,214, 128,176,216, 134,177,216, 140,180,218, 146,179,220, 150,173,219,
   154,171,216, 158,171,212, 162,171,212, 166,174,210, 169,179,195],
  [112,173,183, 115,172,191, 118,172,205, 121,172,205, 126,174,207, 130,176,210,
   134,176,210, 138,179,209, 142,179,205, 146,184,203, 149,181,212, 152,181,212,
   154,183,208, 157,190,194]
];
function inside(y:number,x:number,edge:number[]){
  for(let i=edge.length-3;i>=0;i-=3)if(y>=edge[i])return x>=edge[i+1]&&x<=edge[i+2];
  return false;
}
function pattern(coat:Coat,x:number,y:number,frame:number,held:boolean):Pattern{
  if(coat==='black'||coat==='ginger')return coat;
  const head=held?(frame===1?202:194):[182,193,193,195][frame];
  const scale=held?2:1;
  const a=(x-head)*scale,b=(y-(held?(frame===1?142:131):[77,79,80,75][frame]))*scale;
  const body=b>17||a<-24;
  if(coat==='tabby'){
    const stripes=body?Math.sin((a+b*.42)*.31):Math.sin((a-b*.5)*.52);
    return stripes>.5?'charcoal':'brown';
  }
  if(coat==='cow'){
    const patch=(a+36)**2+(b-39)**2<290;
    return a< -61||patch||b<8&&a<4||a>5&&b< -8?'black':'white';
  }
  if(a< -76||a< -28&&b>19||b<4&&a>0&&a<17)return 'black';
  if(a< -9||a>10&&b< -4)return 'ginger';
  return 'white';
}
/** Only read back an offscreen copy of the four source cells once per coat. No readback
 * of the water, desktop, or the CSS-scaled output surface. */
export function kittenCoat(sheet:HTMLImageElement,coat:Coat|undefined,owner:Document):CanvasImageSource{
  if(!coat||coat==='ginger'||!sheet.naturalWidth||!owner?.createElement)return sheet;
  let list=cached.get(sheet);
  if(!list){list=new Map();cached.set(sheet,list);}
  const rendered=list.get(coat);if(rendered)return rendered;
  const atlas=owner.createElement('canvas');
  atlas.width=sheet.naturalWidth;atlas.height=sheet.naturalHeight;
  const c=atlas.getContext('2d',{willReadFrequently:true});
  if(!c)return sheet;
  c.drawImage(sheet,0,0);
  const img=c.getImageData(0,0,atlas.width,atlas.height),bytes=img.data;
  function paint(i:number,x:number,y:number,f:number,held:boolean){
    if(!bytes[i+3])return;
    const key=(bytes[i]<<16)|(bytes[i+1]<<8)|bytes[i+2];
    let tint=palette.get(key);
    if(tint===undefined){
      if(!ivory.has(key)||coat!=='black')return;
      if(!held&&y>68&&y<89&&x>178||held&&x>201&&y<147)return;
      tint=key===0xfff2d9?4:3;
    }
    const color=shades[pattern(coat!,x,y,f,held)][tint];
    bytes[i]=color>>16;bytes[i+1]=(color>>8)&255;bytes[i+2]=color&255;
  }
  for(let f=0;f<4;f++){
    for(let y=34;y<150;y++)for(let x=88;x<250;x++)paint(4*((y+320)*atlas.width+f*320+x),x,y,f,false);
    if(f===1||f===2)for(let y=111;y<(f===1?170:158);y++)for(let x=170;x<221;x++){
      if(inside(y,x,carried[f-1]))paint(4*(y*atlas.width+f*320+x),x,y,f,true);
    }
  }
  c.putImageData(img,0,0);
  list.set(coat,atlas);
  return atlas;
}
export function catAdornment(c:CanvasRenderingContext2D,collar:DailyOptions['collar'],size:number,frame:number,held:boolean,dx=0,dy=0){
  if(collar==='none')return;
  const {box,line,oval}=pen(c,size);
  const x=dx+(held?(frame===1?202:194):[182,193,193,195][frame]);
  const y=dy+(held?(frame===1?142:131):[77,79,80,75][frame]);
  const r=held?.51:1;
  const cy=y+24*r;
  if(collar==='hat'){
    const ty=y-24*r;
    oval(ink,x,ty,33*r,10*r);oval(blue,x,ty,31*r,7*r);
    box(ink,x-21*r,ty-19*r,42*r,18*r);
    oval(ink,x,ty-19*r,21*r,8*r);oval(cyan,x,ty-18*r,18*r,6*r);
    box(blue,x-18*r,ty-16*r,36*r,14*r);
    box(aqua,x-16*r,ty-8*r,34*r,5*r);oval(copper,x+11*r,ty-4*r,7*r);oval(gold,x+11*r,ty-5*r,5*r);
    return;
  }
  line(ink,11*r,x-25*r,cy-6*r,x-6*r,cy+3*r,x+10*r,cy);
  line(collar==='collar'?cyan:rose,6*r,x-25*r,cy-7*r,x-6*r,cy+2*r,x+10*r,cy-1*r);
  if(collar==='bow')for(const side of [-1,1]){
    oval(ink,x+side*13*r,cy+2*r,12*r,15*r);
    oval(berry,x+side*13*r,cy+2*r,10*r,12*r);
    line(rose,5*r,x+side*18*r,cy-6*r,x+side*6*r,cy);
  }
  const end=cy+(collar==='bow'?2:9)*r;
  oval(ink,x,end,10*r);oval(copper,x,end,8*r);oval(gold,x,end-2*r,7*r);
  box(pearl,x-4*r,end-6*r,4*r,4*r);
  if(!held&&collar==='collar')box(ink,x-2,end+2,4,6);
}
