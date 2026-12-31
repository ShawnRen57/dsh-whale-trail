import {cuddle,poseTime,type DailyState} from '../panorama/daily-motion.ts';
import {aqua,berry,blue,copper,cyan,gold,ink,pearl,pen,rose,type Brush} from './daily-brush.ts';
const navy='#323458',violet='#906fbc',teal='#1f5368';
const clamp=(x:number)=>Math.max(0,Math.min(x,1));
const ease=(x:number)=>clamp(x)**2*(3-2*clamp(x));

export interface DailyPose {
  frame:number;
  row:number;
  open?:number;
  step:number;
  side:number;
  seated:boolean;
  offset:number;
  lean?:number;
  show:number;
}
// Each beat selects a complete registered drawing, including its original hands and
// clothing. Props follow the illustrated wrists. Never cut the actor at the hem.
export function keeperPose(d:DailyState,base:number):DailyPose|undefined{
  const m=d.motion;
  if(!m)return;
  const t=poseTime(d),end=d.length-t,phase=t/d.length;
  const show=m==='signal'?1:Math.min(ease(t/400),ease(end/430));
  const pose:DailyPose={frame:base,row:0,step:t,side:1,offset:0,seated:false,show};
  if(show<.04)return pose;
  if(!d.still){
    if(cuddle(m))pose.lean=.012*Math.sin(t/690)*show;
    if(m==='tea'||m==='read'||m==='note')pose.lean=(.009+.012*Math.sin(t/790))*show;
    if(m==='hair'||m==='stretch')pose.lean=-.021*Math.sin(Math.PI*phase);
    if(m==='brush')pose.lean=.014*Math.sin(t/370)*show;
    if(m==='yawn')pose.lean=-.026*Math.sin(Math.PI*phase);
  }
  if(cuddle(m))return pose;
  const wave=(period:number)=>{
    pose.row=3;
    const u=(t%period)/period;
    pose.frame=show<.6?1:u<.21?1:u<.57?2:u<.78?3:1;
  };
  switch(m){
    case 'signal':pose.row=3;pose.frame=2;break;
    case 'whale':case 'welcome':wave(1420);break;
    case 'celebrate':
      if(d.days>=365&&phase<.66){if(show>.2)pose.open=0;}
      else wave(1660);
      break;
    case 'badge':
      wave(1420);
      if(phase<.4){
        pose.frame=phase<.16?1:phase<.36?2:3;
        pose.offset=phase<.16?3*Math.sin(phase/.16*Math.PI):-22*Math.max(0,Math.sin((phase-.16)/.23*Math.PI));
      }
      break;
    case 'yawn':pose.frame=show>.85?phase<.4?3:2:1;break;
    case 'stretch':case 'watch':case 'hair':
      pose.row=3;pose.frame=show<.73||m==='hair'?1:phase>.6&&m==='stretch'?3:2;
      break;
    case 'sunset':case 'sit':
      pose.seated=true;pose.offset=-6*show;
      pose.frame=phase>.34&&phase<.58?2:phase>.69?3:0;
      break;
    case 'brush':case 'fish':
      if(show>.24)pose.open=show>.8?3:0;
      break;
    case 'tea':case 'read':case 'paint':case 'note':case 'tease':case 'gift':
      if(show>.24)pose.open=0;
      break;
  }
  if(['brush','tease','watch','fish','whale','sunset'].includes(m))pose.side=d.side;
  return pose;
}

function rayBeacon(p:Brush,x:number,y:number,t:number) {
  p.ray(x,y,10+5*Math.sin(t/280));
}
function whale(p:Brush,x:number,y:number,q:number){
  const {line,oval,box}=p;
  const dy=7*Math.sin(q);
  line(ink,9,x-18,y,x-32,y-4,x-39,y-13+dy,x-49,y-13+dy);
  line(ink,6,x-36,y-8+dy,x-34,y-19+dy);
  line(cyan,4,x-18,y,x-32,y-4,x-39,y-13+dy,x-49,y-13+dy);
  oval(ink,x,y,27,15);oval(blue,x,y,24,13);oval(cyan,x+2,y-5,20,7);
  oval(aqua,x+7,y+6,16,4);box(pearl,x+12,y-5,5,5);box(ink,x+14,y-4,4,4);
  line(blue,6,x-4,y+5,x-12,y+14);box(aqua,x-6,y-12,11,3);
  for(let j=0;j<3;j++)oval(aqua,x+1+j*4,y-18-Math.sin(q+1)*4-j*5,3);
}
export function behindKeeper(c:CanvasRenderingContext2D,d:DailyState,size:number,v:DailyPose){
  const p=pen(c,size),{line,box,oval}=p,m=d.motion,t=v.step;
  if(m==='sunset'||m==='together'){
    const night=m==='together',sun=night?aqua:gold;
    for(let i=0;i<4;i++)oval(night?'#5278b536':'#f8944829',248,116,34+i*8);
    oval(ink,248,116,31);oval(sun,248,116,28);oval(pearl,245,108,22,12);
    if(night)oval(navy,259,107,26);
    for(let i=0;i<9;i++){
      const w=104-i*9;
      box(i%2?sun:rose,245-w/2+Math.sin(t/510+i*2)*9,139+i*5,w,3);
    }
    if(!night&&d.days>=180){
      for(let i=0;i<7;i++){
        const x=43+(i*67%223),y=190-(t*.019+i*47)%160;
        if(x>125&&x<215)continue;
        oval('#ffc35b35',x,y,10);box(ink,x-5,y-9,11,16);box(rose,x-4,y-7,9,11);
        box(gold,x-2,y-4,5,9);box(pearl,x,y-4,2,4);
      }
      box(ink,74,122,23,63);box(copper,77,131,17,50);
      for(let i=0;i<3;i++)box(pearl,77,133+i*17,17,8);
      box(ink,70,117,30,7);box(gold,79,124,14,8);box(pearl,83,124,6,7);
      rayBeacon(p,84,125,t);
      whale(p,260+18*Math.sin(t/1400),124-Math.sin(t/1800)*42,t/415);
      p.ray(288,57,7);
    }
  }
  if(m==='whale')whale(p,227+10*Math.sin(t/1100),56+12*Math.cos(t/600),t/230);
  if(v.seated&&v.show>.25){
    for(const x of [84,216]){
      box(ink,x,196,14,104);box(copper,x+3,198,7,99);box(gold,x+4,212,4,63);
      oval(ink,x+6,194,8);oval(gold,x+6,193,5);
    }
    for(const y of [198,220,245]){
      box(ink,71,y,171,19);box('#a95342',74,y+3,165,12);box('#e49458',74,y+4,165,4);
      box(ink,87,y+7,5,5);box(ink,221,y+7,5,5);
    }
  }
}

// A bound logbook rests on the outstretched palms. The binding stays put while
// a single leaf turns from right to left or the nib travels across the page.
function book(p:Brush,x:number,y:number,t:number,writing:boolean){
  const {line,box,poly}=p;
  const k=writing?0:clamp((t%2640-1320)/960),bend=Math.sin(k*Math.PI);
  for(const side of [-1,1]){
    const px=x+side*35,tip=y-10;
    poly(ink,x,y+2,px+side*2,tip+2,px+side*2,tip-37,x,y-34);
    poly(teal,x,y,px,tip,px,tip-34,x,y-32);
    poly(blue,x+side*4,y-6,px-side*4,tip-4,px-side*4,tip-28,x+side*4,y-27);
    line('#e6b47e',4,x,y-33,x+side*13,y-40,px-side*3,tip-37,px,tip-33);
    line(pearl,3,x,y-34,x+side*13,y-40,px-side*4,tip-37);
    line(gold,2,x+side*4,y-6,px-side*3,tip-3);
  }
  if(bend>0)poly(pearl,x,y-34,x,y-40-16*bend,x+32*Math.cos(k*Math.PI),y-43-11*bend);
  line(ink,7,x,y-31,x,y-1);line(gold,3,x,y-30,x,y-3);
  line(berry,5,x+9,y-3,x+9,y+8);box(rose,x+8,y-3,2,8);
  p.ray(x+18,y-21,9);line(aqua,3,x-28,y-27,x-10,y-23);line(cyan,3,x-28,y-20,x-18,y-18);
  if(writing){
    const u=x+12+Math.sin(t/194)*9,v=y-40+Math.cos(t/93)*3;
    poly(ink,u,v,u+8,v-24,u+27,v-37,u+20,v-15);
    poly(aqua,u+4,v-7,u+11,v-22,u+24,v-33,u+17,v-16);
    line(cyan,2,u+8,v-13,u+19,v-26);line(gold,3,u,v,u+8,v-13);
  }
}
function tea(p:Brush,x:number,y:number,t:number){
  const {line,oval,poly}=p;
  oval(ink,x,y,32,6);oval(copper,x,y,29,4);oval(pearl,x,y-2,28,3);
  oval(ink,x+21,y-18,11,9);oval(gold,x+21,y-18,8,6);oval(teal,x+21,y-18,5,4);
  poly(ink,x-24,y-27,x+24,y-27,x+20,y-10,x+10,y-1,x-10,y-1,x-20,y-10);
  poly(blue,x-22,y-26,x+22,y-26,x+17,y-11,x+9,y-4,x-9,y-4,x-17,y-11);
  line(cyan,4,x-17,y-23,x-14,y-12,x-9,y-9);
  oval(ink,x,y-27,24,6);oval(pearl,x,y-27,22,4);oval(copper,x,y-26,17,3);
  p.ray(x+3,y-15,6);
  for(let i=0;i<2;i++){
    const z=(t/1920+i*.5)%1,px=x+Math.sin(z*8)*5-4+i*8,py=y-36-z*28;
    line('#fff8dcba',3,px,py,px+3,py-5,px,py-11);
  }
}
function artist(p:Brush,x:number,t:number){
  const {line,box,oval,poly}=p;
  for(const side of [-1,1]){
    line(ink,10,x,125,x+side*38,296);line(copper,6,x,125,x+side*38,296);
  }
  box(ink,x-38,139,76,88);box(copper,x-35,142,70,82);box(pearl,x-32,145,64,75);
  box('#e9a37e',x-28,149,56,64);box(rose,x-28,149,56,12);
  oval(gold,x+11,169,9);oval(pearl,x+12,170,7);
  box(blue,x-28,181,56,34);box(cyan,x-28,181,56,5);
  box(aqua,x-22,202,22,3);box(cyan,x+7,206,15,3);box(gold,x+13,188,12,2);
  box(navy,x-4,169,3,25);poly(pearl,x,170,x+11,186,x,186);
  poly(ink,x-16,192,x+13,192,x+8,197,x-10,197);
  box(ink,x-41,221,82,9);box(gold,x-38,223,76,4);
  for(let i=0;i<4;i++)oval([blue,rose,gold,cyan][i],x+1+i*9,219,4);
  const tip=x-11+6*Math.sin(t/500),height=174+12*Math.cos(t/620);
  line(ink,6,x-46,182,tip,height);line(copper,4,x-46,182,tip,height);oval(blue,tip,height,5);
}
function lights(p:Brush,t:number){
  for(let i=0;i<12;i++){
    const x=30+(i*37%256)+6*Math.sin(t/155+i),y=8+(t/19+37*i)%230;
    if(x>100&&x<219&&y>30)continue;
    p.line([rose,aqua,gold,violet][i%4],4,x,y,x+6*Math.cos(t/91+i),y+6);
  }
}

export function beforeKeeper(c:CanvasRenderingContext2D,d:DailyState,size:number,v:DailyPose,wearingPersona=false){
  const p=pen(c,size),{line,oval,box,heart,ray}=p,t=v.step,m=d.motion;
  const phase=t/d.length,a=Math.sin(t/202),b=Math.cos(t/370);
  if(v.show<.13)return;
  // Passport illustrations already hold their own tools. Their vignette lives
  // beside the silhouette rather than competing with it for the same wrist.
  const px=wearingPersona?52:221,py=wearingPersona?207:177;
  switch(m){
    case 'stretch':
      ray(80,54+6*b,10+3*a);ray(61,78+6*b,6,aqua);break;
    case 'hair':{
      const x=wearingPersona?59:122,y=115+6*a;
      line(ink,10,x+7,y+6,x-15,y-8,x-22,y-16);
      line(berry,6,x+7,y+6,x-15,y-8,x-22,y-16);
      for(let i=0;i<5;i++)line(gold,3,x-14+i*4,y-12+i*3,x-9+i*4,y-20+i*3);
      ray(x-28,y-23,7+2*b);break;
    }
    case 'yawn':p.doze(226,78,t);break;
    case 'read':case 'note':book(p,px,py,t,m==='note');break;
    case 'tea':tea(p,px,py-1,t);break;
    case 'sit':
      oval(ink,253,181+3*b,19,14);oval(blue,253,180+3*b,16,11);
      line(ink,7,268,178+3*b,280,172+3*b,280,188+3*b,268,182+3*b);
      box(pearl,249,177+3*b,4,4);ray(230,151,5);break;
    case 'paint':artist(p,wearingPersona?53:267,t);break;
    case 'watch':{
      const x=49+11*b,y=79+15*a;
      oval(ink,x,y,18,12);oval(cyan,x,y,16,9);oval(pearl,x+2,y+5,11,3);
      p.poly(ink,x-15,y,x-28,y-11,x-28,y+10);box(ink,x+7,y-5,4,4);
      oval(aqua,x+16,y-17,3);oval(aqua,x+20,y-26,2);break;
    }
    case 'snuggle':heart(240,109+5*a,10);heart(258,90+5*b,6);break;
    case 'nap':case 'together':p.doze(239,102,t);break;
    case 'badge':
      lights(p,t);
      ray(225,48,10+5*b);break;
    case 'welcome':
      if(d.days>=7){heart(234,111-phase*30,10);heart(250,88-phase*30,6);ray(82,80,8);}
      else ray(89,75,8+3*b);
      break;
    case 'brush':{
      const x=244+10*b,y=237+5*a;
      line(ink,10,236,203,x,y);line(copper,5,236,203,x,y);
      for(let i=-2;i<=2;i++)box(ink,x+i*6,y,4,15);
      oval(ink,x,y,21,9);oval(berry,x,y-1,17,7);
      line(rose,4,x-8,y-4,x+9,y-4);heart(255,153+7*a,8);break;
    }
    case 'tease':{
      // The lure and the kitten share the same pounce phase.
      const leap=t>800?Math.max(0,Math.sin((t-800)*.0046))**2:0;
      const x=250+13*b,y=245-38*leap;
      line(ink,8,226,163,253,93,276,77);line(gold,4,226,163,253,93,276,77);
      line(ink,4,276,77,x-3,y-16,x,y);oval(ink,x,y,10,17);oval(rose,x,y,7,15);line(gold,3,x,y-9,x,y+13);
      ray(x+12,y-14,6);break;
    }
    case 'fish':
      oval(ink,262,164+8*a,20,13);oval(copper,262,164+8*a,17,10);oval(gold,260,162+8*a,14,7);
      box(ink,251,161+8*a,5,5);box(pearl,260,155+8*a,5,17);
      line(ink,6,280,164+8*a,291,157+8*a,291,170+8*a,280,164+8*a);
      line(rose,3,280,164+8*a,290,158+8*a,290,170+8*a,280,164+8*a);
      for(let n=0;n<3;n++)oval(aqua,270+Math.cos(t/340+n)*8,99+n*21+12*b,4);
      break;
    case 'gift':heart(222,118+4*b,9);ray(232,96,7);break;
    case 'celebrate':
      if(d.days>=365&&phase<.33){
        const x=px,y=py-16+a*3;
        oval(ink,x,y,22,15);oval(rose,x,y,19,12);
        for(let i=-2;i<3;i++)line(pearl,3,x+i*7,y-7,x+i*3,y+10);
        box(gold,x-11,y+10,22,6);ray(x+19,y-20,8);break;
      }
      if(d.days>=365&&phase<.66){
        book(p,px,py,t,false);heart(215,119+5*a,9);break;
      }
      lights(p,t);
      box(ink,221,235,87,61);box(copper,226,240,77,51);
      box(gold,226,252,77,9);box(pearl,226,269,77,8);
      box(ink,232,207,63,34);box(rose,236,212,55,23);box(pearl,236,212,55,9);
      for(const x of [245,263,281]){
        box(ink,x-4,186,10,24);box(cyan,x-2,189,6,18);oval(gold,x,181,5,8+3*Math.cos(t/160+x));
      }
      heart(261,139+6*b,15);break;
    case 'signal':
      if(v.frame===2){
        // Signal pennant tied to her raised hand, including the taller passport outfits.
        const dx=wearingPersona?-45:0,dy=wearingPersona?66:0;
        line(ink,9,101+dx,104+dy,69,23);line(gold,4,101+dx,104+dy,69,23);
        oval(ink,69,22,7);oval(gold,69,22,4);box(pearl,66,18,4,4);
        for(let j=0;j<17;j++){
          const x=70-j*4,y=31+j*.48+Math.sin((j-6)*.32+t/260)*4;
          const notch=Math.max(0,j-12)*4;
          const fill=j<5?'#efa22b':j>12?gold:'#ffe56b';
          if(notch){
            box(ink,x,y,7,26-notch);box(ink,x,y+22+notch,7,26-notch);
            box(fill,x+2,y+4,5,18-notch);box(fill,x+2,y+26+notch,5,18-notch);
          }else{
            box(ink,x,y,7,48);box(fill,x+2,y+4,5,40);
          }
          if(j<16)box(pearl,x+2,y+4,5,4);
        }
        const lift=Math.sin(t/260)*4;
        line(ink,8,47,46+lift,47,58+lift);oval(ink,47,68+lift,4);
        ray(26,23+lift,8);
      }
      break;
  }
}
