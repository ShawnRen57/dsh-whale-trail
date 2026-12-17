import {passingPod} from './weather-art.ts';
import {pixelPen} from './rare-art.ts';

/** Far layer, in the same depth plane as the weather. No collectible or observation callbacks. */
export function drawHorizon(c:CanvasRenderingContext2D,w:number,h:number,t:number,day:number,light=false){
 c.save();
 const u=Math.max(1,Math.round(h/390)),{dot,star,line}=pixelPen(c,u);
 if(day===210){
   passingPod(c,w,h,t+17,.91,light?2:4);
 }else if(day===240){
   c.globalAlpha=.88;
   for(let j=0;j<(light?70:185);j++){
     const q=(j*.618+t*.017)%1;
     const y=h*(.43+Math.sin(j*113)*.075+Math.sin(q*8+t*.3)*.13+Math.cos(q*16+j*.4)*.04);
     dot(j%3?'#6afcee':'#f8ffa6',w*q,y,j%5?u:u*2);
     if(j%17===0)star(w*q,y,2*u,'#00cddd');
   }
 }else if(day===300){
   c.globalAlpha=.77;
   const r=Math.min(h/530,w/820);
   // The lintels use the adjacent capitals as anchors on the rising seabed.
   const base=(i:number)=>h*.728-r*(i*4+Math.sin(i*1.7)*2);
   const cap=(i:number)=>base(i)-r*(i===0?26:i===6?49:94-3*Math.sin(i));
   const xx=(i:number)=>w*.37+i*45*r;
   for(let i=0;i<=6;i++){
     const x=xx(i),y=base(i),top=cap(i);
     for(let j=0;j<3;j++){
       const a=x+r*(j*4-17),b=y+r*(6-j*4);
       dot('#134064',a,b,(52-j*7)*r,5*r);
       dot(j===2?'#739dae':'#406987',a,b,(52-j*7)*r,r);
     }
     if(i>0&&i<5){
       const next=cap(i+1);
       for(let j=0;j<=45;j++){
         const q=j/45,a=x+(j+6)*r,b=top*(1-q)+next*q-r*Math.sqrt(Math.max(0,1-(q*2-1)**2))*27;
         dot('#173d64',a,b,2*r,12*r);
         dot(j%9?'#356689':'#264969',a,b,2*r,8*r);
         dot(j%10<7?'#6994a7':'#84b6b5',a,b,2*r,2*r);
         if(j%11===6)dot('#2e6674',a,b,2*r,(7+7*Math.cos(j))*r);
       }
       dot('#3a6d8c',x+24*r,(top+next)/2-28*r,9*r,13*r);
       dot('#96c9c1',x+24*r,(top+next)/2-28*r,9*r,2*r);
     }
     const high=y-top;
     dot('#1c446c',x,top,12*r,high);
     dot('#4b839a',x,top,3*r,high);
     dot('#396a86',x+5*r,top,2*r,high);
     for(let j=1;j*13<high/r;j++){
       const d=top+j*13*r;
       dot('#193b5e',x,d,12*r,r);
       dot('#6799a9',x,d+r,5*r,r);
     }
     for(const b of [top,y-6*r]){
       dot('#2b5279',x-4*r,b,20*r,6*r);
       dot('#85b7c5',x-4*r,b,20*r,2*r);
       dot('#426b88',x-2*r,b+3*r,16*r,r);
     }
     for(let j=0;j<10;j++){
       dot('#245a73',x-8*r+(j*13%24)*r,y-(4+3*Math.cos(i+j))*r,(2+j%5)*r,(4+2*Math.cos(j))*r);
       dot('#70a6a8',x+(j*13%12)*r,y-(9+6*Math.sin(i+j+t*.6))*r,r,3*r);
     }
     if(i===3)star(x+7*r,top-12*r+Math.sin(t)*r*2,4*u,'#fbe49b');
   }
 }else if(day===365||day===500||day===730){
   if(day!==365){
     const sky=c.createLinearGradient(0,0,0,h);
     sky.addColorStop(0,'#160c49ed');sky.addColorStop(.52,'#26386d9f');sky.addColorStop(1,'#112a4440');
     c.fillStyle=sky;c.fillRect(0,0,w,h);
   }
   if(day===500){
     for(let i=0;i<(light?44:113);i++){
       const q=i*.618%1,y=h*(.13+.14*Math.sin(q*4)+Math.cos(i*51+t*.09)*.048);
       c.globalAlpha=.1+.042*Math.sin(i+t);
       dot(i%2?'#8582ed':'#68ccff',q*w,y,(4+5*Math.abs(Math.cos(i)))*u,(1+i%4)*u);
     }
   }
   const n=day===365?15:(light?40:89);
   let a=0,b=0;
   for(let j=0;j<n;j++){
     const x=day===365?w*(.16+j*.048):w*(j*.618%1);
     const y=h*(.2+.07*Math.cos(j*.8)+Math.sin(j*9.3+t*.11)*.067);
     c.globalAlpha=.42+.38*Math.cos(j*6.27+t+j);
     if(j&&day===365)line('#a2d9f4',a,b,x,y);
     a=x;b=y;
     star(x,y,j%5?u:u*2,j%2?'#fef5c5':'#b3e9fd');
   }
   if(day===730){
     const x=w*.68,y=h*.19;
     for(let i=0;i<2;i++){
       const r=(i?15:22)*u,xx=x+(i?34+beat(t)*8:0)*u,yy=y+(i?18:0)*u;
       const cream=i?'#c2fffc':'#fff0ba',gold=i?'#64dce7':'#fdb374',amber=i?'#548bb6':'#be726f';
       for(let m=-r-5*u;m<=r+5*u;m+=u){
         c.globalAlpha=.14;
         const halo=Math.sqrt((r+5*u)**2-m*m);
         dot(gold,xx-halo,yy+m,halo*2,u);
         if(Math.abs(m)>r)continue;
         c.globalAlpha=.98;
         const len=Math.sqrt(r*r-m*m);
         dot(amber,xx-len,yy+m,2*len,u);
         dot(gold,xx-len,yy+m,len*(1.73-m/r*.2),u);
         dot(cream,xx-len,yy+m,len*(1.29-m/r*.39),u);
       }
       for(let j=0;j<8;j++){
         const a=xx+Math.sin(j*3.77)*.56*r,b=yy+Math.cos(j*1.37)*.41*r;
         c.globalAlpha=.5;
         dot(gold,a,b,(2+j%4)*u,2*u);dot(cream,a,b+2*u,3*u,u);
       }
       c.globalAlpha=.84;
       star(xx-.7*r,yy-.55*r,3*u,cream);
       for(let j=-8;j<9;j++){
         c.globalAlpha=.72-.032*Math.abs(j);
         dot(cream,xx+(j-4)*u,yy+r+u*(6+Math.sin(j+t)+j%3*2),u*(4+Math.cos(j*.28+t)*2),u);
       }
     }
   }
 }
 c.restore();
}
function beat(t:number){return Math.sin(t*.14);}
