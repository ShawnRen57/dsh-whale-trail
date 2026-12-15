import type {DailyState} from '../panorama/daily-motion.ts';
import {poseTime} from '../panorama/daily-motion.ts';
import {ink,gold,pearl,berry,copper,cyan,aqua,blue,rose,pen,type Brush} from './daily-brush.ts';

function yarn(p:Brush,x:number,y:number,a:number){
  const {line,oval}=p;
  line(ink,7,x+5,y+9,x+23,y+13,x+32,y+8,x+44,y+10);
  line(rose,3,x+5,y+9,x+23,y+13,x+32,y+8,x+44,y+10);
  oval(ink,x,y,18);oval(berry,x,y,15);oval(rose,x-3,y-3,12,10);
  for(let i=-1;i<=1;i++){
    const dx=i*6*Math.cos(a),dy=i*6*Math.sin(a);
    const ux=11*Math.sin(a),uy=11*Math.cos(a);
    line(i?pearl:berry,3,x+dx-ux,y+dy+uy,x+dx+ux,y+dy-uy);
  }
}
function cradle(p:Brush,box:boolean,front:boolean) {
  const {oval,box:r,line}=p;
  if(box){
    if(!front){
      r(ink,68,70,160,64);r(copper,72,74,152,55);r('#863f39',80,81,143,51);
      return;
    }
    r(ink,68,103,161,40);r('#b56744',72,106,154,33);r('#e5a152',76,115,145,24);
    r(ink,61,98,174,15);r('#f7be77',66,102,165,7);
    r('#b0714b',146,113,15,26);r(gold,150,113,6,24);
    r(ink,84,117,32,16);r(pearl,86,119,28,12);
    for(let i=0;i<5;i++)r(ink,89+i*5,121,2,i%2?6:9);
  }else if(front){
    oval(ink,146,129,86,17);oval(blue,146,128,82,14);oval(cyan,146,124,74,10);
    line(aqua,3,95,123,114,126,147,128,180,126,200,123);
    for(const x of [103,184])p.ray(x,129,6);
  }else{
    oval(ink,146,103,90,36);oval(blue,146,102,86,31);
    oval(cyan,146,108,82,26);oval('#333359',146,109,73,19);
  }
}
function shell(p:Brush,x:number,y:number){
  const {oval,line,box}=p;
  oval(ink,x,y,22,13);oval(berry,x,y,19,10);oval(rose,x,y-4,17,8);
  line(ink,7,x-14,y+3,x,y+14,x+14,y+3);
  line(rose,5,x-14,y,x,y+12,x+14,y);
  for(let i=-2;i<=2;i++)line(pearl,3,x+i*7,y-8+Math.abs(i),x+i*3,y+6);
  box(ink,x-11,y+11,22,6);box(gold,x-7,y+9,14,5);
}
export function catFurniture(c:CanvasRenderingContext2D,d:DailyState,width:number,still:boolean,front:boolean) {
  const p=pen(c,width);
  if(!still)return;
  if(d.toy==='bed'||d.toy==='box'){
    if(!d.motion||d.motion==='sleep'||d.motion==='groom')cradle(p,d.toy==='box',front);
  }else if(front&&d.toy==='yarn'&&d.motion!=='light')yarn(p,227,126,.4);
  else if(front&&d.toy==='wand'&&d.motion!=='tease'){
    p.line(ink,10,233,135,284,129);p.line(copper,5,233,134,284,127);
    p.line(ink,5,232,136,221,124,223,109);
    p.oval(berry,222,104,9,13);p.oval(rose,221,101,6,9);
    p.line(gold,3,222,111,222,96);
  }
}
export function kittenMotion(c:CanvasRenderingContext2D,d:DailyState,width:number,sit:boolean) {
  const p=pen(c,width),{oval,line,box}=p,t=poseTime(d),sec=t/1000;
  const color=d.coat==='black'?'#4b4b66':pearl;
  switch(d.motion){
    case 'sleep':
      if(sit){
        p.doze(206,72,t);
        const y=100+2*Math.sin(t/420);
        oval(color,191,y,8,8);line(ink,4,185,y,191,y+3,197,y);
      }
      break;
    case 'catstretch':
      if(!sit)break;
      for(const side of [-1,1]){
        const x=193+side*8+18*Math.sin(Math.PI*t/d.length);
        line(ink,15,172,111,x,135);
        line(color,10,172,111,x,134);oval(ink,x+1,134,13,8);oval(color,x,134,10,5);
        box('#e49783',x+2,133,3,4);
      }
      break;
    case 'light': {
      const x=224+10*Math.cos(sec*4.8),y=125-8*Math.sin(sec*6);
      if(d.toy==='yarn')yarn(p,x,y,sec*5);
      else {oval('#fff18542',x,y,22,11);oval('#ffe27d99',x,y,14,7);p.ray(x,y,10);}
      break;
    }
    case 'groom':
    case 'tease':
    case 'paw': {
      if(!sit)break;
      const wash=d.motion==='groom',a=Math.sin(sec*(wash?7.3:4.6));
      const y=wash?99+7*a:97-13*a,x=wash?197:204+4*Math.cos(sec*5);
      const v=[171,112,182,116,x,y];
      line(ink,14,...v);line('#ae745d',11,...v);line(color,8,...v);
      oval(ink,x,y,11,11);oval(color,x,y,9);oval('#f69592',x+3,y+1,4,4);
      if(wash){if(a>0)oval(rose,199,94,4,4);p.ray(212,60,5);}
      else if(d.motion==='paw'){
        const tx=236+9*Math.cos(sec*3),ty=69+9*Math.sin(sec*4);
        line(ink,7,tx+9,ty,tx+24,ty-7,tx+24,ty+8,tx+10,ty);
        oval(ink,tx,ty,18,11);oval(cyan,tx,ty,15,9);
        box(aqua,tx-3,ty-7,6,14);box(ink,tx-9,ty-4,4,4);
        if(a>.4)p.ray(x+15,y-4,8);
      }
      break;
    }
    case 'gift':
      shell(p,228,117);p.ray(234,94,8+4*Math.sin(sec*6));p.ray(257,111,7,aqua);
      break;
  }
}
/** The resting cat folds its spine, tucks its feet under the belly and curls its tail back.
 * During the bow the pelvis stays high while the front elbows sink; reuse only the head. */
export function catRestPose(c:CanvasRenderingContext2D,d:DailyState,width:number,atlas:CanvasImageSource) {
  const {line,oval}=pen(c,width);
  const t=poseTime(d),stretch=d.motion==='catstretch';
  const [body,lit,stripe]=({
    ginger:['#db8e54','#eeba7c','#b76940'],tabby:['#966959','#c09570','#604250'],
    calico:['#d4874e','#ffe3bb','#3e3546'],cow:['#3d3c56','#ffe5c7','#201d2e'],black:['#373550','#514e6d','#24243c']
  })[d.coat];
  const paw=d.coat==='black'?lit:pearl;
  const curve=Math.sin(Math.PI*t/d.length);
  const headX=stretch?9+curve*6:0,headY=stretch?10+curve*18:23+Math.sin(t/420)*2;
  const px=(x:number)=>Math.round(x*width/320);
  if(stretch){
    const tail=[124,97,109,80,99,48,86+Math.sin(t/205)*6,43,77,49];
    line(ink,16,...tail);line(body,11,...tail);line(lit,4,...tail);
    const rump=95-13*curve;
    for(const x of [111,133]){
      line(ink,17,x+5,rump,x,134,x+13,135);line(body,12,x+5,rump,x,134,x+13,135);
      oval(paw,x+11,135,8,5);
    }
    oval(ink,124,rump+5,27,26);oval(body,124,rump+5,24,23);
    line(ink,34,120,rump,156,93,177,103+8*curve);
    line(body,30,120,rump,156,93,177,103+8*curve);
    line(lit,11,118,rump+7,160,100,176,109+8*curve);
    for(let n=0;n<3;n++)line(stripe,6,131+n*11,rump-9+n*3,128+n*11,rump+3+n*3);
  }else{
    const breath=2*Math.sin(t/430);
    oval(ink,146,113,49,28+breath);
    oval(body,146,113,46,25+breath);
    oval(lit,152,114,30,20+breath);
    for(let i=0;i<3;i++)line(stripe,8,116+i*12,100-i*2,123+i*12,109-i*2);
    const tail=[105,111,96,120,104,134,142,137,159,131,158+3*Math.sin(t/200),126];
    line(ink,15,...tail);line(stripe,10,...tail);
    line(lit,4,102,126,109,133,141,134);oval(paw,159,128,8,6);
    oval(ink,187,134,24,10);oval(paw,185,134,21,7);
  }
  // The ear and muzzle boundaries are independent of the yaw of the spine.
  c.save();c.translate(px(headX),px(headY));
  c.drawImage(atlas,156,361,57,56,px(156),px(41),px(57),px(56));
  c.restore();
  return [px(headX),px(headY)];
}
