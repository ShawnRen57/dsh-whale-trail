import {outfitPersona,personaOutfits,type PersonaOutfit} from '../partner-catalog.ts';
import type {PersonaCode} from '../year-personas.ts';
import type {DailyState} from '../panorama/daily-motion.ts';
import {catAdornment} from './cat-coat.ts';
import type {DailyPose} from './keeper-scenes.ts';
import {pen,ink,gold,pearl,copper,type Brush} from './daily-brush.ts';

/** Registration on the four-by-four annual character atlas, in 320px cells.
 * The apprentice, ordinary wardrobe and environmental costumes use the other
 * sheet. This one has sixteen different head shapes, props and hem lengths. */
type Marks=[hem:number,centre:number,leftX:number,leftY:number,rightX:number,rightY:number,lightX:number,lightY:number,chin:number];
const register:Record<PersonaCode,Marks>={
 INTJ:[272,160,151,103,182,98,244,43,129],
 INTP:[276,149,159,111,187,106,269,112,139],
 ENTJ:[272,160,151,101,181,97,274,93,132],
 ENTP:[272,157,0,0,175,98,211,73,132],
 INFJ:[289,176,169,101,197,96,222,169,127],
 INFP:[294,163,0,0,0,0,221,95,127],
 ENFJ:[282,158,146,99,178,94,233,95,125],
 ENFP:[255,164,166,94,197,86,267,35,124],
 ISTJ:[274,167,166,99,195,93,245,137,121],
 ISFJ:[284,162,153,100,184,91,211,149,125],
 ESTJ:[280,171,159,97,189,95,242,110,120],
 ESFJ:[280,160,0,0,0,0,234,67,125],
 ISTP:[271,166,158,95,189,94,253,87,125],
 ISFP:[271,154,148,92,179,87,250,56,121],
 ESTP:[273,166,158,96,189,92,200,139,123],
 ESFP:[272,157,0,0,182,87,242,69,129]
};
const dyes=[
 ['#39295d','#7349a1','#cc9de7'],['#114352','#19887f','#7be0bd'],
 ['#1e3163','#355eac','#97ccff'],['#7e3730','#e27b1c','#ffd666']
];
const colors=(s:PersonaOutfit)=>dyes[Math.floor(personaOutfits.indexOf(s)/4)];
const skin='#ffddbb';
function blink(p:Brush,x:number,y:number){
 p.oval(skin,x,y,7,8);
 p.line(ink,4,x-7,y-1,x,y+2,x+6,y-2);
}

// Boots pivot from the knee on alternating contact and passing frames. A long
// gown hides the knee, but the supporting boot still meets the same floor.
function stride(p:Brush,mid:number,hem:number,frame:number,run:boolean,lift:number,dye:string[]){
 const {line,oval,box}=p;
 const reach=run?37:22;
 for(const dir of [-1,1]){
   const forward=dir>0;
   const planted=frame===(forward?1:3);
   const knee=mid+dir*13,ankle=mid+dir*[reach,6,-reach,2][frame];
   const y=frame%2&&!planted?(run?268:279):run&&frame%2?280:291;
   const b=Math.min(hem-6-lift,y-2),x=knee+dir*4;
   const dark=forward?dye[0]:ink,light=forward?dye[1]:dye[0];
   line(ink,22,x,b,ankle,y);line(dark,17,x,b,ankle,y);
   line(light,8,x+4,b,ankle+4,y);
   oval(ink,ankle+4,y+4,16,8);oval(dark,ankle+4,y+3,14,6);
   box(copper,ankle-7,y+8,23,2);box(dye[2],ankle+9,y,6,3);
   line(gold,3,ankle-5,y-7,ankle+6,y-3);box(pearl,ankle-3,y-8,4,4);
 }
}

function pin(p:Brush,x:number,y:number,scale:number,color:string){
 p.line(ink,11*scale,x-26*scale,y-5*scale,x-5*scale,y,x+9*scale,y-3*scale);
 p.line(color,6*scale,x-26*scale,y-5*scale,x-5*scale,y,x+9*scale,y-3*scale);
 p.oval(ink,x,y+5*scale,9*scale);p.oval(gold,x,y+5*scale,7*scale);
 p.oval(color,x,y+5*scale,4*scale);p.box(pearl,x-2*scale,y,3*scale,3*scale);
}
export function personaPin(c:CanvasRenderingContext2D,s:PersonaOutfit,size:number,frame:number){
 pin(pen(c,size),[182,193,193,195][frame],[101,103,104,99][frame],1,colors(s)[2]);
}

// Keep the hair, whale tail and hem unbroken. Curves along the right edge
// follow the outline behind each prop, e.g. the telescope's tripod and the
// pointing captain's sleeve. The middle layer is a short reversible cape.
const edges:Record<PersonaCode,number[]>={
 INTJ:[204,0,204,133,184,139,190,189,204,210,233,225,292,279],
 INTP:[271,0,271,105,209,122,197,149,198,193,184,255,172,293,181,320],
 ENTJ:[222,0,222,108,203,126,200,155,212,177,285,189],
 ENTP:[235,0,235,66,190,76,186,132,196,168,216,193,273,245],
 INFJ:[278,0,270,148,192,143,185,182,181,224,177,252,235,292],
 INFP:[232,0,232,91,205,126,193,142,186,174,196,217,234,243,268,262],
 ENFJ:[225,0,225,83,204,93,199,141,185,163,207,193,265,217,306,241],
 ENFP:[218,0,218,89,212,121,193,144,199,188,219,226,271,247],
 ISTJ:[237,0,237,116,196,126,167,139,182,186,208,204,257,229,283,269],
 ISFJ:[225,0,225,101,189,122,168,132,179,160,191,193,244,219,274,247],
 ESTJ:[233,0,233,103,212,111,201,157,189,178,223,215,260,243,283,273],
 ESFJ:[207,0,207,88,183,106,178,137,186,166,207,197,258,247],
 ISTP:[218,0,218,111,193,135,187,165,206,197,249,235,284,280],
 ISFP:[212,0,212,123,192,136,189,176,218,209,270,234],
 ESTP:[219,0,219,93,183,119,175,151,185,178,215,214,248,239],
 ESFP:[214,0,214,138,191,149,197,184,227,205,271,247]
};
function cut(c:CanvasRenderingContext2D,points:number[],scale:number,ox=0,oy=0){
 c.beginPath();
 for(let i=0;i<points.length;i+=2){
   const x=Math.round(ox+points[i]*scale),y=Math.round(oy+points[i+1]*scale);
   if(i===0)c.moveTo(x,y);else c.lineTo(x,y);
 }
 c.closePath();c.clip();
}
function mantle(p:Brush,dye:string[],y:number){
 const [dark,cloth,light]=dye;
 const {line,oval,box,ray}=p;
 // Satin pleats, scalloped gold braid and a mother-of-pearl clasp.
 const mid=164,span=220-y;
 for(let j=0;j<span;j+=2){
   const u=j/span;
   const w=38+u*18-Math.max(0,21-j*2.7)+3*Math.sin(j*.10);
   const l=mid-w,r=mid+w,b=y+j;
   box(ink,l-3,b,w*2+6,2);
   box(dark,l,b,w*2,2);
   box(cloth,l+3,b,w*1.75,2);
   for(const i of [-3,-2,-1,0,1,2,3]){
     const k=mid+i*w*.226;
     box(dark,k-3,b,i===0?6:4,2);
     box(i===0?gold:light,k+1,b,i===0?2:1.5,2);
   }
   if(j<24){
     box(dark,l,b,2*w,2);
     box(cloth,l+4,b,1.75*w,2);
     box(light,l+7,b,6,2);
     box(pearl,l+8,b,1.5,2);
   }
   if(j>span-10)box(dark,l+2,b,r-l-4,2);
 }
 for(const sign of [1,-1]){
   const a=mid+sign*31,b=mid+sign*39;
   line(ink,7,a,y+4,b,y+20,mid+sign*27,y+31,mid+sign*9,y+25);
   line(gold,3,a,y+4,b,y+20,mid+sign*27,y+31,mid+sign*9,y+25);
   line(pearl,2,a,y+5,b-sign*3,y+19,mid+sign*28,y+25);
   ray(b-sign*7,y+13,5,gold);
   for(let i=0;i<4;i++){
     const x=mid+sign*(i*13+5),v=215-i*1.5;
     line(gold,3,x-sign*7,v-3,x,v+2,x+sign*7,v-3);
     box(pearl,x-1,v-2,3,3);
   }
 }
 for(let i=0;i<2;i++)ray(mid,188+i*10,4);
 line(ink,6,144,y+4,165,y+17,185,y+4);
 line(gold,3,144,y+4,165,y+17,185,y+4);
 oval(ink,165,y+16,9);oval(gold,165,y+16,7);oval(light,165,y+16,5);
 box(pearl,162,y+12,4,4);
}
// The established greeting & kitten atlases already contain correctly posed
// fingers, paws, cuffs, and a distinct embrace and stroking frame. Composite
// just those registered limbs, preserving the chosen fur and collar.
const pickup=[
 [148,157,163,146,189,147,201,139,261,154,261,205,198,205,169,179],
 [141,151,165,146,179,121,218,121,225,164,206,189,154,187],
 [146,150,168,141,175,111,211,111,224,134,224,165,205,171,166,186,145,168],
 [151,160,181,153,208,153,266,170,266,226,177,226,152,178]
];
const greet=[
 [145,154,185,156,198,149,204,178,189,201,165,200],
 [120,99,149,99,154,131,165,140,146,174,120,170],
 [71,65,102,65,130,99,140,108,156,149,135,146,70,105],
 [137,150,161,151,173,165,173,184,149,184]
];
function arms(c:CanvasRenderingContext2D,sheet:CanvasImageSource,size:number,frame:number,hold:boolean,dye:string[],collar?:DailyState['collar']){
 const scale=size/320,ox=-9*scale,oy=(hold&&frame===2?35:26)*scale;
 c.save();c.translate(Math.round(ox),Math.round(oy));c.save();
 cut(c,hold?pickup[frame]:greet[frame],scale);
 c.drawImage(sheet,frame*320,hold?0:960,320,320,0,0,size,size);
 c.restore();
 if(hold&&(frame===1||frame===2)){
   if(collar&&collar!=='none')catAdornment(c,collar,size,frame,true);
   else pin(pen(c,size),frame===1?202:194,frame===1?154:143,.51,dye[2]);
 }
 c.restore();
}

/** Rigid parts on the same ground plane as the standard 20-pose companion.
 * Frame selection, mirrored facing, motion cues and reduced motion are shared.
 * No per-tick image decoding, pixel readbacks or additional animation loop. */
export function paintPersona(c:CanvasRenderingContext2D,size:number,sheet:HTMLImageElement,suit:PersonaOutfit,
 row:number,frame:number,hold:number|undefined,gesture:CanvasImageSource|undefined,d?:DailyState,pose?:DailyPose,helm=false){
 const id=personaOutfits.indexOf(suit),kind=outfitPersona(suit);
 const [hem,mid,lx,ly,rx,ry,lampX,lampY,chin]=register[kind];
 const p=pen(c,size),dye=colors(suit);
 const walking=row===1||row===2,run=row===2,wave=row===3;
 const usingTools=helm||pose&&pose.show>.13&&d?.motion&&(
   ['stretch','hair','yawn','watch','paint','read','note','tea'].includes(d.motion)||
   d.motion==='badge'&&pose.step>d.length*.44||
   d.motion==='celebrate'&&d.days>=365&&pose.step<d.length*.66);
 const open=wave||hold!==undefined||usingTools;
 const lift=walking?(frame%2?(run?11:5):0):!open&&frame===3?2:0;
 const x=walking?(run?6:2):0;
 const scale=.9;
 const X=(n:number)=>Math.round((16+scale*n+x)*size/320);
 const Y=(n:number)=>Math.round((28+scale*n-lift)*size/320);
 const draw=(l:number,t:number,r:number,b:number)=>{
  c.drawImage(sheet,(id%4)*320+l,Math.floor(id/4)*320+t,r-l,b-t,X(l),Y(t),X(r)-X(l),Y(b)-Y(t));
 };
 if(walking){
   stride(p,16+mid*scale+x,28+hem*scale,frame,run,lift,dye);
   if(kind==='INTP'){c.save();cut(c,[0,0,320,0,320,150,215,170,180,276,0,276],.9*size/320,X(0),Y(0));}
   draw(0,0,320,hem);
   if(kind==='INTP')c.restore();
 }else if(open){
   c.save();
   const trim=kind==='ISFP'?[0,200,115,199,121,153,98,150,88,160,71,190,0,191]:[];
   cut(c,[0,0,...edges[kind],320,320,0,320,...trim],scale*size/320,X(0),Y(0));
   draw(0,0,320,320);
   c.restore();
   // A cape panel folds over the opening where the lamp or tripod was.
   if(kind==='INFJ'||kind==='INTP'){
     const wide=kind==='INFJ';
     c.save();
     c.translate(X(wide?334:301)+X(0),0);c.scale(-1,1);
     if(wide)cut(c,[107,198,160,198,160,289,72,289,72,250],scale*size/320,X(0),Y(0));
     draw(72,202,wide?155:133,wide?289:276);
     c.restore();
   }
   mantle(p,dye,Math.round(28+.9*chin));
   if((hold===1||hold===2||!usingTools)&&gesture){
     arms(c,gesture,size,frame,hold!==undefined,dye,d?.collar);
     if(wave&&frame===2){p.heart(49,57,10);p.ray(45,105,8,dye[2]);}
   }
 }else draw(0,0,320,320);
 if(row===0&&hold===undefined&&frame===2){
   if(lx)blink(p,16+scale*lx,28+scale*ly);
   if(rx)blink(p,16+scale*rx,28+scale*ry);
 }
 if(!open&&!walking&&frame===3){
   p.ray(16+lampX*scale,26+lampY*scale,9,dye[2]);
   p.ray(16+(lampX+17)*scale,16+lampY*scale,4);
 }
}
