/**
 * Registered wardrobe layers, shared by the tank and the small desktop window.
 * The drawing units match the 320px source sprites. All edges, including diagonals,
 * are cut into 2px steps and snapped to final backing pixels after scaling.
 */
import {tailor,headwear,charm,fieldGear,occlusion} from './wardrobe-tailoring.ts';

export const suitIds=['rain','winter','star','researcher','captain','coffee','beach','polar','astro','spring','surf','pearl','sakura','navigator'] as const;
export type Suit=typeof suitIds[number];
const idSet=new Set<string>(suitIds);
export function isSuit(value:string|undefined):value is Suit {
  return typeof value==='string'&&idSet.has(value);
}
const ink='#24213f', cream='#fff4d8', white='#fffde9', peach='#e7b388';
const amber='#ce762f',yellow='#f9b940',lemon='#ffe389',umber='#914333';
const azure='#307987',mint='#6ee4d0',aqua='#bef9e3',sea='#224760';
const red='#bd354d',berry='#90214a',ruby='#651c40',coral='#ed6463',rose='#ff9f84';
const plum='#513c7d',violet='#7358b2',lilac='#bf9fed';
type Pair=readonly [number,number];

// Use integer primitive runs rather than stroking Canvas paths. This avoids blurry
// joins on non-integer DPRs without ever reading sprite pixels back from the GPU.
function brush(c:CanvasRenderingContext2D,size:number) {
  const scale=size/320;
  let last='';
  let cuts:readonly number[][]|undefined;
  function mask(lines?:readonly number[][]){cuts=lines;}
  function box(color:string,x:number,y:number,w:number,h:number){
    if(last!==color){c.fillStyle=color;last=color;}
    const a=Math.round(scale*x), b=Math.round(scale*y);
    const dw=Math.round((x+w)*scale)-a,dh=Math.round((y+h)*scale)-b;
    if(!dw||!dh)return;
    if(!cuts||y>=226||y+h<64){c.fillRect(a,b,dw,dh);return;}
    // Hardware clipping antialiases diagonal edges. Intersect in sprite space
    // so each stepped cuff stays crisp at both 1x and high-DPI scales.
    const end=x+w;
    for(let yy=y;yy<y+h;){
      const line=Math.floor(yy/2),next=Math.min(y+h,(line+1)*2);
      const top=Math.round(scale*yy),height=Math.round(scale*next)-top;
      if(height){
        const holes=cuts[line];
        let left=a;
        if(holes)for(let j=0;j<holes.length;j+=2){
          if(holes[j]>=end)break;
          const edge=Math.round(holes[j]*scale);
          if(edge>left)c.fillRect(left,top,edge-left,height);
          left=Math.max(left,Math.round(holes[j+1]*scale));
        }
        if(left<a+dw)c.fillRect(left,top,a+dw-left,height);
      }
      yy=next;
    }
  }
  function fill(color:string,...path:number[]){
    let top=Infinity,bottom=-Infinity;
    for(let i=1;i<path.length;i+=2){
      top=Math.min(top,path[i]);bottom=Math.max(bottom,path[i]);
    }
    const edges:number[]=[];
    for(let y=Math.round(top/2)*2; y<bottom; y+=2){
      edges.length=0;
      for(let i=0,j=path.length-2;i<path.length;j=i,i+=2){
        const a=path[i+1],b=path[j+1];
        if((a>y+1)!==(b>y+1)){
          const x=path[i]+(y+1-a)*(path[j]-path[i])/(b-a);
          edges.push(Math.round(x/2)*2);
        }
      }
      edges.sort((a,b)=>a-b);
      for(let i=0;i+1<edges.length;i+=2)box(color,edges[i],y,edges[i+1]-edges[i],2);
    }
  }
  function disk(color:string,x:number,y:number,r:number){
    for(let j=-r;j<r;j+=2){
      const dx=Math.round(Math.sqrt(Math.max(0,r*r-(j+1)*(j+1)))/2)*2;
      box(color,x-dx,y+j,dx*2,2);
    }
  }
  function seam(color:string,width:number,...path:number[]){
    for(let i=2;i<path.length;i+=2){
      const x=path[i-2],y=path[i-1],dx=path[i]-x,dy=path[i+1]-y;
      const count=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/2));
      for(let k=0;k<=count;k++)box(color,x+Math.round(dx*k/count/2)*2-width/2,y+Math.round(dy*k/count/2)*2-width/2,width,width);
    }
  }
  return {box,fill,disk,seam,mask};
}
export type Brush=ReturnType<typeof brush>;

// The keeper bends to catch the cat, leans further forward while running and
// straightens when greeting. Anchor the crown, neckline and satchel separately.
interface Pose {crown:Pair;neck:Pair;pocket:Pair}
const walkPockets:Pair[]=[[168,170],[161,176],[164,172],[160,174]];
const runPockets:Pair[]=[[156,180],[150,165],[144,184],[152,164]];
function pose(row:number,frame:number,hands:boolean):Pose{
  if(hands)return frame===3
    ? {crown:[192,56],neck:[192,136],pocket:[148,184]}
    : {crown:[178,44],neck:[178,120],pocket:[146,180]};
  if(row===1)return {crown:[180,54],neck:[180,120],pocket:walkPockets[frame]};
  if(row===2){
    const lift=[0,-8,2,-8][frame];
    return {crown:[198,58+lift],neck:[194,124+lift],pocket:runPockets[frame]};
  }
  const dy=row===0&&frame!==0?-2:0;
  return {crown:[165,45+dy],neck:[169,118+dy],pocket:row===3&&frame>0?[145,181]:[178,197+dy]};
}

function sparkle(p:Brush,x:number,y:number,r:number,color:string){
  p.fill(color,x,y-r,x+3,y-3,x+r,y,x+3,y+3,x,y+r,x-3,y+3,x-r,y,x-3,y-3);
  p.box(white,x-2,y-2,4,4);
}

function souWester(p:Brush,x:number,y:number){
  // Folded oilskin crown and an overhanging split brim, with a sea glass clasp.
  const {fill,box,disk,seam}=p;
  fill(ink,x-45,y+12,x-37,y-11,x-24,y-20,x-6,y-23,x+20,y-20,x+32,y-13,x+41,y+8,x+52,y+12,x+53,y+19,x+41,y+22,x+7,y+19,x-41,y+26,x-54,y+23,x-54,y+18);
  fill(amber,x-42,y+14,x-34,y-9,x-24,y-17,x-8,y-20,x+20,y-17,x+30,y-10,x+38,y+12);
  fill(yellow,x-34,y+7,x-27,y-13,x-15,y-17,x+14,y-17,x+29,y-10,x+36,y+7);
  fill(lemon,x-14,y+3,x-9,y-15,x+10,y-16,x+24,y-12,x+30,y+2);
  box(cream,x+8,y-13,10,3);box(white,x+19,y-10,5,4);box(lemon,x-25,y-11,8,3);
  seam(umber,3,x-38,y+6,x-7,y,x+21,y-2,x+36,y+2);
  fill(sea,x-38,y+6,x-4,y+1,x+22,y-1,x+36,y+3,x+39,y+10,x-40,y+16);
  seam(azure,4,x-38,y+9,x-2,y+4,x+20,y+3,x+36,y+5);
  seam(mint,2,x-9,y+5,x+19,y+2,x+31,y+4);
  fill(umber,x-51,y+20,x-36,y+12,x+2,y+7,x+32,y+7,x+50,y+13,x+50,y+17,x+39,y+20,x+4,y+17,x-36,y+24,x-49,y+22);
  fill(yellow,x-50,y+20,x-36,y+12,x+2,y+7,x+32,y+7,x+50,y+13,x+42,y+16,x+6,y+14,x-35,y+20);
  seam(lemon,3,x-16,y+12,x+9,y+9,x+31,y+9,x+44,y+13);
  disk(ink,x-20,y+6,9);disk(amber,x-20,y+6,7);disk(lemon,x-20,y+5,6);
  fill(azure,x-20,y-1,x-15,y+6,x-20,y+10,x-25,y+6);
  box(white,x-22,y+3,3,3);
}

function rainCape(p:Brush,x:number,y:number,row:number,frame:number,hands:boolean){
  const {fill,seam,disk,box}=p;
  // Cape tails open for a raised arm, kick back in a sprint and shorten by the kitten's face.
  const midStride=row===1,fast=row===2,waving=row===3;
  const left=x-(fast?62:midStride?50:hands?46:waving&&frame===1?19:48);
  const hem=y+(fast?[10,6,7,12][frame]:waving&&frame===2?2:waving&&frame===1?27:midStride?24:34);
  const right=x+(fast?28:midStride?23:hands?30:44);
  const knot=x+(fast?11:midStride?12:8);
  const carrying=hands&&(frame===1||frame===2);
  if(!carrying){
    fill(ink,knot-8,y-2,right-11,y+4,right-1,y+22,right+4,y+33,right-13,y+38,knot,y+21);
    fill(amber,knot-4,y+2,right-12,y+6,right-4,y+21,right+1,y+31,right-12,y+34,knot+1,y+18);
    fill(yellow,knot-4,y+2,right-14,y+6,right-6,y+21,right-11,y+28,knot+1,y+17);
    seam(cream,3,knot+6,y+22,right-10,y+31,right-3,y+29);
  }
  const neckEnd=carrying?knot-9:knot, high=waving&&frame===2;
  fill(ink,left-3,hem,left+14,y+6,x-13,y-4,neckEnd+1,y+3,neckEnd,y+23,x-15,y+42,left+11,hem+8);
  fill(amber,left+2,hem-1,left+17,y+7,x-12,y-1,neckEnd-2,y+6,neckEnd-3,y+21,x-16,y+38,left+14,hem+4);
  fill(yellow,left+3,hem-1,left+17,y+7,x-13,y-1,neckEnd-2,y+5,x-14,y+33,left+18,hem-3);
  fill(lemon,left+16,high?hem+7:hem-7,x-22,y+7,x-11,y+4,x-21,y+20);
  fill(amber,x-26,y+7,left+14,hem-1,left+20,hem-1);
  seam(cream,3,left+6,hem-2,left+18,hem+1,x-15,y+33,neckEnd-5,y+20);
  seam(umber,2,left+5,hem+2,x-16,y+37,neckEnd-4,y+23);
  box(cream,x-22,y+6,5,3);
  const end=carrying?x-1:knot+5;
  seam(ink,11,x-16,y+2,end,y+10);
  seam(amber,8,x-16,y+2,end,y+10);
  seam(lemon,5,x-16,y+1,end,y+8);
  disk(sea,end-1,y+12,6);disk(mint,end-1,y+11,4);box(white,end-3,y+9,3,3);
}

function earFluff(p:Brush,x:number,y:number){
  const {disk,seam,box}=p;
  // The velvet ear band follows the outer arc of the hair, leaving the fringe and eyes clear.
  const arc=[x-38,y+42,x-33,y+21,x-22,y+7,x-6,y,x+12,y+2,x+20,y+8];
  seam(ink,9,...arc);seam(berry,6,...arc);
  seam(coral,3,x-37,y+41,x-32,y+20,x-21,y+6,x-6,y-1,x+12,y+1,x+19,y+6);
  for(const [dx,dy] of [[-31,19],[-19,6],[-5,0],[10,1]])box(cream,x+dx,y+dy,4,4);
  const left=x-35,cy=y+46;
  disk(ink,left,cy,16);disk(peach,left,cy,14);disk(cream,left+2,cy-3,12);
  for(let i=0;i<8;i++){
    const a=Math.PI*i/4;
    disk(i<4?peach:cream,left+Math.round(Math.cos(a)*12),cy+Math.round(Math.sin(a)*12),4);
  }
  disk(berry,left,cy,9);disk(red,left,cy-1,8);
  sparkle(p,left,cy-1,8,white);
}

function knitted(p:Brush,x:number,y:number,row:number,frame:number,hands:boolean){
  const {seam,box,disk}=p;
  const inArms=hands&&(frame===1||frame===2);
  const wind=row===2||row===1;
  const dx=row===2?58:row===1?36:row===3&&frame===1?17:26;
  const dy=row===2?[-2,-12,3,-6][frame]:row===1?19:35;
  const tailX=x-4-dx,tailY=y+dy+5;
  const trail=[x-8,y+7,x-21,y+12,tailX,tailY];
  seam(ink,16,...trail);seam(ruby,13,...trail);seam(red,11,...trail);
  seam(coral,4,x-9,y+4,x-23,y+9,tailX-1,tailY-4);
  if(wind){
    seam(cream,4,tailX+9,tailY-5,tailX+5,tailY+6);
    seam(rose,3,tailX+15,tailY-4,tailX+12,tailY+6);
  }else{
    box(cream,tailX-4,tailY-4,12,4);box(rose,tailX-2,tailY-10,11,3);
  }
  disk(ruby,tailX-(wind?6:2),tailY+(wind?0:6),8);
  disk(peach,tailX-(wind?6:2),tailY+(wind?0:6),6);
  disk(cream,tailX-(wind?7:3),tailY+(wind?1:4),5);
  const farX=x+(inArms?0:row===2?16:18);
  const scarf=[x-17,y+1,x-4,y+9,farX,y+7];
  seam(ink,16,...scarf);seam(ruby,13,...scarf);seam(red,10,...scarf);
  seam(coral,4,x-18,y-2,x-3,y+5,farX+1,y+3);
  for(const a of [-13,-6])seam(rose,3,x+a+1,y+2,x+a-3,y+10);
  if(!inArms){
    box(cream,farX-10,y+4,4,10);box(rose,farX-3,y+3,3,9);
  }
  disk(berry,x-15,y+9,9);disk(red,x-14,y+8,7);sparkle(p,x-14,y+8,7,cream);
}

function muff(p:Brush,x:number,y:number){
  const {box,disk}=p;
  // Rolled shearling cuffs, a quilted body, and a short leather hanging loop.
  disk(ink,x-10,y,12);disk(ink,x+10,y,12);
  box(ink,x-12,y-13,24,26);
  box(ruby,x-14,y-10,28,22);
  box(red,x-12,y-10,24,19);
  box(coral,x-12,y-10,24,5);
  box(rose,x-9,y-9,12,2);
  for(const dx of [-15,15]){
    box(peach,x+dx-3,y-9,6,19);
    box(cream,x+dx-3,y-9,6,15);disk(white,x+dx,y-5,4);
    box(cream,x+dx-5,y-2,8,5);box(cream,x+dx-2,y+6,4,3);
  }
  // A tiny ivory whale sewn onto the pocket.
  box(cream,x-7,y-2,10,7);box(cream,x-4,y+4,10,2);
  box(cream,x+1,y+1,6,4);box(cream,x+5,y-2,3,5);box(cream,x+3,y-3,6,3);
  box(ink,x-5,y,2,2);box(rose,x-5,y-6,3,2);
}

function ribbon(p:Brush,x:number,y:number,wide:boolean){
  const {fill,disk,box}=p;
  for(const side of [-1,1]){
    const w=side*(wide?21:16);
    if(wide){
      fill(ink,x+side*4,y+1,x+w*.95,y+19,x+w*.48,y+17,x+w*.41,y+22,x,y+6);
      fill(violet,x+side*4,y+3,x+w*.74,y+16,x+w*.44,y+14,x+w*.39,y+17,x,y+6);
    }
    fill(ink,x,y-6,x+w*.75,y-14,x+w,y-10,x+w,y+9,x+w*.76,y+12,x,y+6);
    fill(plum,x,y-4,x+w*.75,y-11,x+w-side*3,y-9,x+w-side*3,y+8,x,y+4);
    fill(violet,x,y-4,x+w*.75,y-11,x+w-side*3,y-9,x+w*.8,y-4,x,y+1);
    box(lilac,x+Math.round(w*.64)-1,y-8,4,3);
    box(yellow,x+Math.round(w*.7)-1,y+4,3,3);
  }
  disk(umber,x,y,8);disk(yellow,x,y-1,6);disk(cream,x-1,y-2,4);
}
function lantern(p:Brush,x:number,y:number,r:number){
  const {fill,box}=p;
  function star(color:string,radius:number){
    const points:number[]=[];
    for(let i=0;i<10;i++){
      const a=(i/5-.5)*Math.PI,d=i%2?.51*radius:radius;
      points.push(x+Math.cos(a)*d,y+Math.sin(a)*d);
    }
    fill(color,...points);
  }
  star(ink,r+4);star(amber,r+1);star(yellow,r-1);star(lemon,r-4);star(cream,r-8);
  box(white,x-3,y-4,5,6);
}
function comet(p:Brush,x:number,y:number){
  const {seam,box,disk}=p;
  const arc=[x-41,y+26,x-27,y+12,x-10,y+4,x+8,y+4,x+28,y+11];
  seam(ink,7,...arc);seam(amber,5,...arc);seam(lemon,3,...arc);
  for(const [dx,dy] of [[-11,1],[3,4],[20,9]]){
    disk(plum,x+dx,y+dy,5);disk(mint,x+dx,y+dy,3);
  }
  ribbon(p,x-34,y+24,true);
  lantern(p,x-33,y+23,15);
  sparkle(p,x-53,y+7,10,lemon);
  sparkle(p,x-15,y+10,6,white);
  box(mint,x-50,y+38,5,5);
}
function starlight(p:Brush,x:number,y:number,row:number,frame:number,hands:boolean){
  const {seam,disk}=p;
  const clasp:Pair=hands?[x-4,y+11]:[x+8,y+12];
  const hemX=x-(row===2?50:32),hemY=row===2?y+10:row===3&&frame===2?y+7:y+28;
  const garland=[hemX,hemY,x-18,y+30,x-8,y+27,...clasp];
  seam(plum,6,...garland);seam(yellow,3,...garland);
  disk(violet,hemX,hemY,6);sparkle(p,hemX,hemY,7,lemon);
  disk(amber,x-17,y+30,5);disk(aqua,x-17,y+29,3);
  ribbon(p,...clasp,!hands);
}
function pendant(p:Brush,x:number,y:number){
  const {seam,box}=p;
  seam(ink,6,x-7,y-15,x,y-22,x+7,y-15);
  seam(yellow,3,x-7,y-15,x,y-22,x+7,y-15);
  box(amber,x-6,y+11,12,7);box(cream,x-4,y+13,8,2);box(violet,x-3,y+17,6,9);
  lantern(p,x,y,20);sparkle(p,x-20,y+12,7,cream);sparkle(p,x+17,y-14,6,mint);
}

function catClothes(p:Brush,kind:Suit,x:number,y:number,held:boolean){
  const {fill,seam,box,disk}=p;
  if(kind==='rain'){
    const w=held?21:40,h=held?12:29;
    const top=y-h;
    fill(ink,x-w,y,x-w*.6,y-h*.4,x-w*.5,top+3,x-w*.25,top-2,x+w*.25,top-2,x+w*.5,top,x+w*.64,y-h*.42,x+w,y-h*.15,x+w,y+3,x-w,y+6);
    fill(amber,x-w+3,y,x-w*.54,y-h*.4,x-w*.42,top+4,x+w*.28,top+1,x+w*.44,top+3,x+w*.56,y-h*.42,x+w-3,y,x-w+4,y+3);
    fill(yellow,x-w*.39,y-4,x-w*.3,top+4,x+w*.3,top+1,x+w*.47,top+6,x+w*.56,y-4);
    seam(sea,held?4:7,x-w*.58,y-h*.29,x+w*.57,y-h*.35);
    seam(mint,held?2:3,x-w*.52,y-h*.32,x+w*.54,y-h*.38);
    seam(lemon,held?3:5,x-w*.87,y+1,x+w*.8,y-1);
    box(cream,x+w*.1,top+4,held?5:10,held?3:4);
    disk(sea,x-w*.32,y-h*.27,held?4:7);
    disk(mint,x-w*.32,y-h*.27,held?2:4);
  }else if(kind==='winter'){
    const w=held?11:20;
    seam(berry,held?9:15,x-w,y-4,x,y+4,x+w,y+1);
    seam(coral,held?5:9,x-w,y-6,x,y+1,x+w,y-2);
    seam(red,held?6:10,x-w,y,x-w-5,y+(held?7:16));
    disk(cream,x-w-6,y+(held?8:16),held?4:7);
    box(cream,x+3,y-(held?3:5),held?3:6,held?8:13);
  }else if(held){
    seam(violet,6,x-12,y-4,x+10,y);lantern(p,x+1,y,8);
  }else{
    seam(violet,11,x-19,y-7,x+10,y+3);
    ribbon(p,x+3,y+1,true);lantern(p,x+4,y+1,12);
  }
}
/** Match the cat's lion headdress to the face anchors in the standing and carried atlas. */
function lion(p:Brush,x:number,y:number,held:boolean){
  const r=held?5:9;
  p.seam(ruby,2*r,x-r,y-r,x+r,y-r);
  p.seam(red,r,x-r,y-r,x+r,y-r);
  for(const s of [-1,1]){
    const cheek=x+s*r;
    p.disk(ink,cheek,y-r,r);
    p.disk(cream,cheek,y-r,r-1);
    p.disk(ruby,cheek,y-r,r*.60);
    p.box(white,cheek-2,y-r-2,2,2);
    p.seam(coral,held?3:5,cheek-s*r*.8,y-1.7*r,cheek+s*r*.5,y-2*r,cheek+s*r,y-r*1.5);
    p.seam(amber,held?2:3,cheek+s*r,y-r*.5,cheek+s*r,y+r*.45);
    p.disk(yellow,cheek+s*r,y+r*.45,held?2:4);
  }
  p.disk(amber,x,y-2*r,held?3:5);
  p.disk(lemon,x,y-2*r,held?2:3);
  p.seam(cream,held?3:5,x-1.2*r,y,x,y-2,x+1.2*r,y);
  p.disk(red,x,y-2,held?3:5);
}

export function christmasCoat(c:CanvasRenderingContext2D,size:number,row:number,frame:number,hands:boolean){
  const p=brush(c,size);
  const {neck}=pose(row,frame,hands),[x,y]=neck;
  p.mask(occlusion(row,frame,hands));
  tailor(p,'spring',row,frame,hands,neck);
  const fur=[x-24,y,x-13,y+7,x+9,y+9,x+20,y+3];
  p.seam(berry,14,...fur);
  p.seam(cream,9,...fur);
  p.disk(ruby,x+5,y+10,7);
  p.disk(yellow,x+5,y+10,5);
  p.box(white,x+3,y+7,3,3);
}

export function dressKitten(c:CanvasRenderingContext2D,kind:Suit,size:number,frame:number){
  const p=brush(c,size);
  if(kind==='spring')lion(p,[182,193,193,195][frame],[64,66,68,65][frame],false);
  if(kind!=='rain'&&kind!=='winter'&&kind!=='star')return charm(p,kind,[178,183,183,188][frame],[101,104,104,100][frame],false);
  if(kind==='rain')catClothes(p,kind,[182,193,193,195][frame],[64,66,68,65][frame],false);
  else catClothes(p,kind,[178,183,183,188][frame],[101,104,104,100][frame],false);
}
export function dressKeeper(c:CanvasRenderingContext2D,kind:Suit,size:number,row:number,frame:number,hands:boolean,styleCat=true){
  const p=brush(c,size);
  const {crown,neck,pocket}=pose(row,frame,hands);
  const held=hands&&(frame===1||frame===2);
  p.mask(occlusion(row,frame,hands));
  tailor(p,kind,row,frame,hands,neck);
  p.mask();
  if(kind!=='rain'&&kind!=='winter'&&kind!=='star'){
    headwear(p,kind,...crown);
    fieldGear(p,kind,row,frame,hands,pocket);
    if(held&&styleCat&&kind==='spring')lion(p,frame===1?202:194,frame===1?132:122,true);
    if(held&&styleCat)charm(p,kind,frame===1?202:194,frame===1?156:146,true);
    return;
  }
  if(kind!=='rain'&&(row!==0||hands)&&!(row===3&&frame===0)){
    const [x,y]=pocket;
    const root=row===2?x+17:x+7;
    const cord=[root,y-20,x-5,y-14,x,y-5];
    p.seam(ink,5,...cord);p.seam(kind==='winter'?peach:yellow,2,...cord);
    p.disk(ink,root,y-20,4);p.disk(yellow,root,y-20,2);
  }
  if(kind==='rain'){
    souWester(p,...crown);
    rainCape(p,...neck,row,frame,hands);
  }else if(kind==='winter'){
    earFluff(p,...crown);
    knitted(p,...neck,row,frame,hands);
    const front=!hands&&(row===0||row===3&&frame===0);
    muff(p,pocket[0],pocket[1]-(front?6:0));
  }else{
    comet(p,...crown);
    starlight(p,...neck,row,frame,hands);
    pendant(p,pocket[0],pocket[1]+(row===0||row===3&&frame===0?19:11));
  }
  if(held&&styleCat){
    const hat=kind==='rain';
    catClothes(p,kind,frame===1?202:194,frame===1?(hat?132:156):(hat?122:146),true);
  }
}
