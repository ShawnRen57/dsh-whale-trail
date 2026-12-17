import type {Crossing} from '../return-voyage.ts';
import {pixelPen} from './rare-art.ts';
import {passingPod} from './weather-art.ts';

const white='#ffedb3',gold='#ffb760',cyan='#8cf1ed',ink='#112343';
const yWave=(x:number,t:number)=>71+Math.sin(x*.045+t)*6+Math.sin(x*.072-t)*3;
export function drawRoute(c:CanvasRenderingContext2D,id:Crossing|undefined,days:number[],t:number){
 const {dot,line,star,jewel}=pixelPen(c,1),dusk=id==='harbour'||id==='welcome'||id==='shell';
 const sky=c.createLinearGradient(0,0,0,119);
 sky.addColorStop(0,dusk?'#292653':'#0e1b42');sky.addColorStop(.44,dusk?'#bd6680':'#2b6896');
 sky.addColorStop(.61,dusk?'#ffd18a':'#83daea');sky.addColorStop(.62,dusk?'#76395c':'#126580');sky.addColorStop(1,'#131a40');
 c.fillStyle=sky;c.fillRect(0,0,384,120);
 for(let i=0;i<92;i++){
   const x=384*(i*.618%1),y=58*(i*.329%1);
   c.globalAlpha=.6+.4*Math.sin(t+i*.7);
   if(i%14)dot(cyan,x,y);else star(x,y,1,white);
 }
 c.globalAlpha=1;
 for(let i=-11;i<=11;i++){
   const n=Math.sqrt(121-i*i);
   dot(i>3?gold:white,301-n,37+i,n*2,1);
 }
 for(let i=0;i<55;i++){
   const x=(i*39.2+2*t)%424-23;
   c.globalAlpha=.24+(i%4)*.07;
   dot(dusk?'#ffdea4':'#69c9d5',x,21+(i*14.4)%47,6+i%17,i%3);
 }
 c.globalAlpha=1;
 for(let i=0;i<384;i+=2){
   const h=3+Math.cos(i*.036)*4+Math.sin(i*.132)*2+Math.cos(i*.28)*1.4;
   if(h>0)dot('#36517a',i,74-h,2,h);
   const g=32*Math.max(0,1-i/75)+47*Math.max(0,(i-319)/68)+Math.sin(i*.24)*2;
   if(g>0)dot('#213762',i,75-g,2,g+1);
 }
 for(let i=0;i<285;i++){
   const x=i*14.27%384,y=75+(i*49.7%43),q=Math.cos(t*1.4+x*i);
   c.globalAlpha=.22+.16*q;
   dot(Math.abs(x-301)<(y-69)*.56?white:cyan,x+q*5,y+q,2+i%19,1);
 }
 c.globalAlpha=1;
 // Lighthouse and harbour.
 for(let i=0;i<40;i++){
   const u=330+i;
   dot(ink,u,94-11*Math.sin(i*.08),1,44);
 }
 for(let i=0;i<8;i++)dot(i%2?'#f2715e':'#ffe3b5',344-i*.42,52+i*4,7+i*.85,4);
 dot(ink,341,50,13,3);dot(ink,343,43,9,7);dot(white,345,44,5,5);
 for(let i=0;i<5;i++)dot('#ce594c',347-i,38+i,1+i*2,1);
 for(let i=0;i<79;i++){
   c.globalAlpha=(79-i)/190;
   dot(white,345-i,46+i*(.19*Math.cos(t*.7)-.12),1,2+i*.18);
 }
 c.globalAlpha=1;
 for(let side=0;side<2;side++){
   for(let i=0;i<102;i+=2){
     const y=119+Math.sin(i*.24)*2-(102-i)*.33;
     dot(ink,side?382-i:i,y,2,130-y);
     if(i%6===0)dot('#2f5571',side?382-i:i,y,3,2);
   }
 }
 const progress=Math.min(1,t/6);
 if(id==='trail'||id==='migration'||id==='stars'){
   const last=days.at(-1)||1;
   let oldX=0,oldY=0;
   days.forEach((n,i)=>{
     const q=n/last;
     if(q>progress)return;
     const x=45+q*230,y=38+Math.sin(q*11)*13+Math.cos(i*1.37)*4;
     if(i)line('#77c9e3',oldX,oldY,x,y);
     oldX=x;oldY=y;star(x,y,i%3?1:2,gold);
   });
   passingPod(c,384,111,t+15,.85,id==='trail'?1:3);
 }
 if(id==='fanfare'||id==='stars')for(let i=0;i<4;i++){
   const q=(t*.37+i*.27)%1;
   for(let j=0;j<17;j++){
     const a=j*6.283/17;
     dot([gold,cyan,'#ff91c0',white][i]!,75+i*57+22*q*Math.sin(a),28+i%2*7+22*q*Math.cos(a)+q*q*10,2,2);
   }
 }
 if(id==='fleet')for(let i=0;i<19;i++){
    const x=20+progress*230-Math.abs(i-9)*7,y=37+(i-9)*3+Math.sin(i+t*3)*1.5;
    dot(cyan,x,y,6,2);dot(white,x+3,y-1,2);dot(gold,x-1,y-1,2,4);
 }
 if(id==='shell')for(let i=0;i<6;i++){
   const a=i*1.04+t*.2;
   jewel(183+Math.cos(a)*34,39+Math.sin(a)*22,i%2?cyan:gold,3);
 }
 c.globalAlpha=1;
 const x=id==='welcome'||id==='harbour'?49+progress*254:131+Math.sin(t*.26)*31,y=yWave(x,t)+15;
 dot(white,x-29,y+5,37,1);dot(ink,x-12,y-1,28,4);dot(ink,x-9,y+3,21,2);
 dot(gold,x-13,y-2,29,1);dot(ink,x,y-22,1,21);
 for(let i=0;i<17;i++){
   dot('#fff3d7',x+2,y-20+i,1+i*.67,1);dot('#da615a',x-1-i*.51,y-20+i,i*.51,1);
 }
 dot(gold,x,y-22,7,3);
}
