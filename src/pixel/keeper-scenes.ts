import {cuddle,poseTime,type DailyState} from '../panorama/daily-motion.ts';
import {aqua,berry,blue,copper,cyan,gold,ink,pearl,pen,rose,shade,type Brush} from './daily-brush.ts';
const skin='#ffcca5',wool='#e0cebb',navy='#323458',violet='#906fbc',teal='#1f5368';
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
  show:number;
}
export function keeperPose(d:DailyState,base:number):DailyPose|undefined{
  const m=d.motion;
  if(!m)return;
  const t=poseTime(d),end=d.length-t,phase=t/d.length;
  const show=m==='signal'?1:Math.min(ease(t/400),ease(end/430));
  const pose:DailyPose={frame:base,row:0,step:t,side:1,offset:0,seated:false,show};
  if(cuddle(m)||show<.04)return pose;
  const wave=(waveTime:number)=>{
    pose.row=3;
    pose.frame=show<.52?1:Math.sin(t/waveTime)>.2?2:1;
  };
  switch(m){
    case 'signal':pose.row=3;pose.frame=2;break;
    case 'whale':case 'welcome':wave(158);break;
    case 'celebrate':
      if(d.days>=365&&phase<.33)pose.open=0;
      else if(d.days<365||phase>.66)wave(206);
      break;
    case 'badge':
      pose.row=3;
      pose.frame=phase<.16?1:phase<.36?2:3;
      // Crouch slightly before lift-off; ballistic arc ends before the applause.
      pose.offset=phase<.16?4*Math.sin(phase/.16*Math.PI):-25*Math.max(0,Math.sin((phase-.16)/.23*Math.PI))*(phase<.39?1:0);
      if(phase>.44){pose.row=0;pose.frame=3;}
      break;
    case 'stretch':case 'yawn':pose.frame=show>.64?2:1;break;
    case 'hair':case 'watch':case 'read':case 'paint':case 'note':
      pose.frame=(t%3100)>2800?1:0;break;
    case 'tea':case 'sunset':case 'sit':case 'brush':case 'fish':
      pose.seated=true;pose.offset=show*(m==='brush'||m==='fish'?46:36);
      if(m==='brush'||m==='fish')pose.open=3;
      if(m==='tea')pose.frame=phase>.45&&phase<.77?2:0;
      if(m==='sunset')pose.frame=phase>.4&&phase<.63?2:3;
      break;
    case 'tease':case 'gift':pose.open=0;break;
  }
  if(['brush','tease','watch','fish','whale','sunset'].includes(m))pose.side=d.side;
  return pose;
}

function boots(p:Brush,phase:number){
  const {line,oval,box}=p;
  for(const x of [164,192]){
    const swing=9*Math.sin(phase+(x-164)*.08);
    const a=x+9+swing,b=289+Math.round(Math.abs(swing)*.25);
    line(ink,26,x,254,a,b);line(navy,21,x,254,a,b);
    line(ink,15,a,b,a+20,b+3);line(shade,10,a,b,a+19,b+2);
    line(gold,3,a+9,b-6,a+5,b+3);box(copper,a-9,b+7,36,3);
    oval(copper,a,b-11,4);box(pearl,a-3,b-14,4,4);
  }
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
    if(m!=='fish'&&m!=='brush'){
      for(const x of [84,209]){
        box(ink,x,196,14,104);box(copper,x+3,198,7,99);box(gold,x+4,212,4,63);
        oval(ink,x+6,194,8);oval(gold,x+6,193,5);
      }
      for(const y of [198,221,249]){
        box(ink,71,y,171,19);box('#a95342',74,y+3,165,12);box('#e49458',74,y+4,165,4);
        box(ink,87,y+7,5,5);box(ink,213,y+7,5,5);
      }
    }
    boots(p,t/510);
  }
}
/** Tapered cuff, sleeve and mitten drawn on top of the original registered shoulder. */
function hand(p:Brush,a:number,b:number,x:number,y:number,open=false){
  const {line,oval,box}=p;
  const bend=(x+a)*.5-4,elbow=(y+b)*.5+12;
  const path=[a,b,bend,elbow,x,y];
  line(ink,22,...path);line('#937987',18,...path);line(wool,14,...path);
  line(pearl,11,a,b-3,bend,elbow-3,x,y-3);
  oval(ink,x*.76+bend*.24,y*.76+elbow*.24,13,12);
  oval(wool,x*.76+bend*.24,y*.76+elbow*.24,11,10);
  box(pearl,x*.76+bend*.24-6,y*.76+elbow*.24-8,11,7);
  oval(ink,x,y,11);oval(copper,x,y,9);oval(skin,x,y-2,8);
  box(pearl,x-6,y-6,7,3);
  if(open)for(const side of [-1,0,1]){
    line(ink,6,x+side*5,y-5,x+side*10,y-14);
    line(skin,4,x+side*5,y-5,x+side*10,y-14);
  }
}
function book(p:Brush,x:number,y:number,t:number,writing:boolean){
  const {line,box,oval}=p;
  const sway=Math.round(3*Math.sin(t/620));
  for(const s of [-1,1]){
    const l=x+(s===-1?-44:0),q=y+s*sway;
    box(ink,l-2,q-4,48,53);box(teal,l,q-1,44,48);
    box(cyan,l+4,q+3,36,37);box(wool,l+3,q-5,37,7);box(pearl,l+6,q-5,30,4);
    box(blue,l+7,q+6,30,30);
    if(s===1)p.ray(l+20,q+20,9);
    else{line(gold,3,l+11,q+11,l+30,q+11);line(aqua,3,l+11,q+17,l+22,q+17);}
    oval(ink,l+(s===1?40:3),q+30,9,10);oval(skin,l+(s===1?40:3),q+30,6,8);
  }
  box(ink,x-5,y-3,10,54);box(gold,x-2,y,4,47);box(berry,x+11,y+40,5,17);
  if(writing){
    const u=x+16+Math.sin(t/170)*13,v=y-8+Math.cos(t/64)*5;
    line(ink,10,u,v,u+20,v-27);line(gold,6,u,v,u+20,v-27);box(rose,u+17,v-32,9,8);
    hand(p,x+39,y+27,u+9,v-9);
  }else {
    const r=(t%2350)/2350;
    if(r<.42)line(pearl,4,x,y-6,x+28-130*r,y-7-13*Math.sin(r*7));
  }
}
function tea(p:Brush,t:number,stage:number){
  const {box,line,oval}=p;
  const x=182,y=169-49*Math.sin(Math.PI*stage)**3;
  hand(p,155,166,x-21,y+18);hand(p,197,166,x+22,y+18);
  oval(ink,x+25,y+10,13,13);oval(gold,x+25,y+10,10,10);oval(ink,x+25,y+10,7,7);
  box(ink,x-25,y-3,51,29);box(blue,x-21,y,43,24);box(cyan,x-19,y+3,39,16);
  oval(ink,x,y,25,6);oval(pearl,x,y-2,22,5);oval(copper,x,y-1,18,3);
  box(aqua,x-15,y+5,5,10);p.ray(x+6,y+11,6);
  if(stage<.28||stage>.71)for(let i=0;i<2;i++){
    const z=(t/1120+i*.5)%1;
    line('#fff8dcba',4,x+Math.cos(z*7)*7,y-10-z*29,x+Math.sin(z*5)*9,y-17-z*29);
  }
}
function artist(p:Brush,t:number){
  const {line,box,oval}=p;
  for(const x of [208,274]){
    const toe=x<230?193:292;
    line(ink,9,242,110,toe,296);
    line(copper,5,242,110,toe,296);
  }
  box(ink,204,136,80,88);box(copper,208,140,72,80);box(pearl,212,144,64,71);
  box(cyan,216,148,56,61);oval(gold,254,165,9);
  box(blue,216,178,56,30);box(aqua,218,192,22,3);box(aqua,248,198,17,3);
  box(navy,236,165,4,23);line(pearl,5,241,171,249,180,241,180);
  line(ink,6,229,186,244,186,249,183);
  box(ink,201,220,87,9);box(gold,205,222,80,4);
  oval(ink,164,195,32,21);oval(wool,164,194,29,18);oval(pearl,163,191,26,15);
  for(let i=0;i<4;i++)oval([blue,rose,gold,cyan][i],145+i*11,192+(i%2)*6,5);
  const x=213+10*Math.sin(t/500),y=181+18*Math.cos(t/650);
  hand(p,192,162,x,y);
  line(ink,8,x-10,y+7,x+23,y-19);line(copper,4,x-10,y+7,x+23,y-19);
  oval(blue,x+23,y-20,6);
}
function lights(p:Brush,t:number){
  for(let i=0;i<12;i++){
    const x=30+(i*37%256)+6*Math.sin(t/155+i),y=8+(t/19+37*i)%230;
    if(x>100&&x<219&&y>30)continue;
    p.line([rose,aqua,gold,violet][i%4],4,x,y,x+6*Math.cos(t/91+i),y+6);
  }
}

function dressFront(p:Brush,suit?:string){
  const shade:string=({captain:teal,star:navy,spring:berry,astro:navy,rain:copper,coffee:copper,
    sakura:berry,surf:blue,winter:berry,polar:blue,pearl:violet} as Record<string,string>)[suit??'']??wool;
  const light=shade===wool?pearl:shade===navy?blue:shade===berry?rose:shade===blue?cyan:gold;
  const {box,line}=p;
  box(shade,150,157,54,38);box(shade,153,195,48,10);
  box(light,154,157,45,37);box(light,158,194,37,6);
  line(shade,3,151,193,160,202,191,202,202,192);
  line(ink,5,150,161,174,167,201,161);line(gold,3,150,161,174,167,201,161);
  for(const x of [161,177,192])line(shade,3,x,174,x-3,193);
  p.ray(176,167,6);
}
export function beforeKeeper(c:CanvasRenderingContext2D,d:DailyState,size:number,v:DailyPose,suit?:string,wearingPersona=false){
  const p=pen(c,size),{line,oval,box,heart,ray}=p,t=v.step,m=d.motion;
  const phase=t/d.length,a=Math.sin(t/202),b=Math.cos(t/370);
  if(v.show<.13)return;
  if(!wearingPersona&&(m==='tea'||m==='badge'&&phase>.44||m==='watch'||m==='paint'||m==='stretch'||m==='hair'||m==='yawn'))
    dressFront(p,suit);
  switch(m){
    case 'stretch':case 'hair':case 'yawn':{
      if(m==='stretch'){
        for(const k of [-1,1])hand(p,173+k*21,151,173+k*(28+30*v.show),172-107*v.show+5*a,true);
        ray(87,65,9+4*b);
      }else if(m==='hair'){
        const x=117+7*b,y=111+18*a;
        hand(p,151,151,x,y);
        box(ink,x-23,y-17,37,11);box(rose,x-20,y-15,31,6);
        for(let i=0;i<5;i++)box(gold,x-18+i*6,y-10,3,11);
        hand(p,194,155,186,184);
        ray(x-32,y-22,6);
      }else{
        hand(p,155,158,172,111+5*b);hand(p,197,160,183,186);p.doze(222,80,t);
      }
      break;
    }
    case 'read':case 'note':book(p,179,147,t,m==='note');break;
    case 'tea':tea(p,t,phase);break;
    case 'sit':
      oval(ink,239,181+3*b,19,14);oval(blue,239,180+3*b,16,11);
      line(ink,7,254,178+3*b,266,172+3*b,266,188+3*b,254,182+3*b);
      box(pearl,244,177+3*b,4,4);ray(222,151,5);break;
    case 'paint':artist(p,t);break;
    case 'watch':
      hand(p,195,155,215,98+6*b);hand(p,153,158,179,98+4*b);
      line(ink,18,185,95+4*b,248,81+9*b);line(copper,11,185,95+4*b,248,81+9*b);
      box(ink,246,66+9*b,18,29);box(gold,250,68+9*b,9,24);box(cyan,260,73+9*b,5,14);
      box(gold,216,77+6*b,6,21);ray(277,69+7*b,6,aqua);break;
    case 'snuggle':heart(240,109+5*a,10);heart(258,90+5*b,6);break;
    case 'nap':case 'together':p.doze(239,102,t);break;
    case 'badge':
      lights(p,t);
      if(phase>.44){
        const span=7+8*(1+Math.sin(t/74));
        for(const k of [-1,1])hand(p,177+k*23,160,177+k*span,150);
        if(span<12){ray(176,125,8);ray(146,138,5,aqua);}
      }
      ray(225,48,10+5*b);break;
    case 'welcome':
      if(d.days>=7){heart(234,111-phase*30,10);heart(250,88-phase*30,6);ray(82,80,8);}
      else ray(89,75,8+3*b);
      break;
    case 'brush':{
      const x=253+10*b,y=201+6*a;
      line(ink,10,239,195,x,y);line(copper,5,239,195,x,y);
      for(let i=-2;i<=2;i++)box(ink,x+i*6,y,4,15);
      oval(ink,x,y,21,9);oval(berry,x,y-1,17,7);
      line(rose,4,x-8,y-4,x+9,y-4);heart(255,153+7*a,8);break;
    }
    case 'tease':{
      const x=272+10*b,y=186+22*Math.cos((t-800)*.0046);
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
        const x=224,y=147+a*5;
        oval(ink,x,y,22,15);oval(rose,x,y,19,12);
        for(let i=-2;i<3;i++)line(pearl,3,x+i*7,y-7,x+i*3,y+10);
        box(gold,x-11,y+10,22,6);ray(x+19,y-20,8);break;
      }
      if(d.days>=365&&phase<.66){
        book(p,180,149,t,false);heart(215,119+5*a,9);break;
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
        const dx=wearingPersona?-8:0,dy=wearingPersona?22:0;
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
