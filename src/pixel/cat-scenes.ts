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
  switch(d.motion){
    case 'sleep':
      if(sit)p.doze(206,72,t);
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
      const a=Math.sin(sec*4.6);
      if(d.motion==='groom')p.ray(212,60,5);
      else if(d.motion==='paw'){
        const tx=236+9*Math.cos(sec*3),ty=69+9*Math.sin(sec*4);
        line(ink,7,tx+9,ty,tx+24,ty-7,tx+24,ty+8,tx+10,ty);
        oval(ink,tx,ty,18,11);oval(cyan,tx,ty,15,9);
        box(aqua,tx-3,ty-7,6,14);box(ink,tx-9,ty-4,4,4);
        if(a>.4)p.ray(tx-24,ty+9,6);
      }
      break;
    }
    case 'gift':
      shell(p,228,117);p.ray(234,94,8+4*Math.sin(sec*6));p.ray(257,111,7,aqua);
      break;
  }
}
// Sleep, play and grooming need a different spine and number of visible paws.
// Draw these silhouettes together, including head, ears, tail and paws. Only
// the accessory anchor is shared with the original walking atlas.
export function catRestPose(c:CanvasRenderingContext2D,d:DailyState,width:number) {
  const {line,oval,poly,box}=pen(c,width),t=poseTime(d);
  const stretch=d.motion==='catstretch',sleep=d.motion==='sleep',wash=d.motion==='groom';
  const [body,lit,stripe]=({
    ginger:['#db8e54','#f8be7a','#ad593c'],tabby:['#966959','#c09570','#604250'],
    calico:['#d4874e','#ffe3bb','#3e3546'],cow:['#3d3c56','#ffe5c7','#201d2e'],black:['#373550','#514e6d','#24243c']
  })[d.coat];
  const paw=d.coat==='black'?lit:pearl;
  const flex=Math.sin(Math.PI*t/d.length),breath=Math.sin(t/530);
  const wave=Math.sin(t*(wash?.0073:.0046));
  const x=stretch?180+17*flex:sleep?179:182+(wash?2*wave:0);
  const y=stretch?84+18*flex:sleep?101+2*breath:76+(wash?3*wave:-2*wave);
  const toe=(a:number,b:number)=>{
    oval(ink,a,b,13,8);oval(paw,a,b-1,10,6);
    box(stripe,a+4,b,2,4);box(stripe,a,b+2,2,3);
  };
  if(stretch){
    const hip=104-27*flex,bend=9*Math.sin(t/380),tail=[117,hip-6,101,hip-15,97,hip-36,86+bend,hip-41,77+bend,hip-34];
    line(ink,16,...tail);line(body,11,...tail);line(lit,4,...tail);
    line(stripe,6,97,hip-27,102,hip-27);oval(paw,77+bend,hip-34,5);
    toe(140,135);
    // The rear leg remains planted, with a high hip and low shoulder at the apex.
    poly(ink,107,hip-8,138,hip-3,141,129,132,137,106,137,102,114);
    poly(stripe,112,hip-5,135,hip-3,138,129,130,134,109,134,105,114);
    oval(ink,123,hip,26,23);poly(ink,119,hip-22,161,y-13,x+7,116,x-6,132,111,hip+16);
    oval(body,123,hip,23,20);poly(body,119,hip-19,159,y-10,x+4,116,x-6,129,110,hip+12);
    oval(lit,119,hip-5,13,11);
    poly(lit,105,hip+4,125,hip+6,119,134,107,134);toe(120,135);
    for(let n=0;n<3;n++)line(stripe,5,136+n*10,hip-10+n*5,132+n*9,hip+n*5);
    for(const delta of [12,-6]){
      const end=x+15+delta;
      poly(ink,x-21+delta,109,x+delta,111,end+4,137,end-11,140,x-18+delta,127);
      poly(lit,x-19+delta,111,x-1+delta,114,end+3,136,end-9,137,x-16+delta,125);
      toe(end,135);
    }
  }else{
    if(!sleep){
      // A single planted front paw and a raised paw make a clean silhouette.
      const curl=4*breath,path=[134,120,114,131,96,128,89,115,91,95,104+curl,89,113+curl,98];
      line(ink,21,...path);line(body,16,...path);line(lit,7,...path);
      for(const h of [104,116])line(stripe,5,86,h,95,h+2);
      oval(paw,113+curl,98,6);
      poly(ink,115,110,160,74,185,87,191,134,143,141);
      poly(body,116,115,161,77,183,89,187,131,142,138);
      oval(ink,146,117,29,25);oval(body,146,117,26,22);
      oval(lit,141,113,15,12);line(stripe,5,126,115,136,120);line(stripe,5,128,104,139,109);
      oval(paw,176,111,11,21);toe(148,135);toe(177,135);
    }else{
      oval(ink,145,111,52,29+2*breath);oval(body,145,111,49,26+2*breath);
      oval(lit,143,108,37,21+2*breath);
      for(let i=0;i<3;i++)line(stripe,6,114+i*14,96-i*3,121+i*14,103-i*2);
      const tail=[105,111,98,123,110,134,136,135,154,129,155+3*Math.sin(t/355),123];
      line(ink,17,...tail);line(body,12,...tail);
      line(lit,4,103,124,110,131,136,132);line(stripe,5,113,130,113,139);line(stripe,5,126,130,126,139);
      oval(paw,155,124,6);toe(192,135);toe(174,135);
    }
  }

  for(const side of [-1,1]){
    const ear=x+23*side,tip=y-34+(sleep?3:0)+(side>0?2*breath:0);
    poly(ink,ear+4*side,y,ear+2*side,tip,ear-5*side,tip,ear-24*side,y-10);
    poly(body,ear+side,y-2,ear-side,tip+3,ear-20*side,y-10);
    poly('#f38982',ear-3*side,y-11,ear-4*side,tip+8,ear-13*side,y-15);
  }
  oval(ink,x,y+1,30,24);oval(body,x,y,27,21);
  oval(lit,x+3,y-4,20,15);
  for(const i of [-1,0,1])line(stripe,4,x+i*8,y-19,x+i*6,y-13);
  poly(paw,x-6,y+11,x+4,y-11,x+14,y+11);
  oval(paw,x+6,y+12,17,9);
  for(const side of [-1,1]){
    const eye=x+5+side*11;
    if(sleep||stretch||wash)line(ink,3,eye-5,y,eye,y+3,eye+4,y);
    else{oval(ink,eye,y,4,6);box(pearl,eye-2,y-4,3,3);}
    box(rose,eye-3,y+7,6,2);
    line(ink,2,x+side*20,y+9,x+side*31,y+6);
    line(ink,2,x+side*22,y+12,x+side*33,y+13);
  }
  poly(ink,x+1,y+7,x+10,y+7,x+6,y+11);
  line(ink,2,x+1,y+14,x+6,y+11,x+11,y+14);
  if(!sleep&&!stretch){
    const a=wash?199:206+5*Math.cos(t*.005),b=wash?99-6*wave:97-13*wave;
    poly(ink,164,116,180,121,a+6,b+4,a-7,b-6,178,106);
    poly(lit,168,115,179,118,a+3,b+3,a-6,b-3,179,109);
    oval(ink,a,b,11);oval(paw,a,b,9);oval(rose,a+2,b+2,4,3);
    for(const dx of [-3,3])box(rose,a+dx,b-5,3,3);
    if(wash&&wave>0)oval(rose,x+8,y+15,3,3);
  }
  return [Math.round((x-182)*width/320),Math.round((y-77)*width/320)];
}
