import {Grid,berry,brass,ink,vermilion,peach,gold,ivory,hanging,koi,blossom,lion} from './festive-ink.ts';

export type FestivalKind='winter-solstice'|'christmas'|'countdown'|'new-year'|'new-year-eve'|'spring';
const {PI,sin,cos,round,min,max,floor}=Math;
const circle=PI*2;
const cycle=(v:number)=>v-floor(v);
const clamp=(v:number)=>min(1,max(0,v));
const ease=(v:number)=>{const f=clamp(v);return f*f*(3-2*f);};

function solstice(g:Grid,w:number,h:number,t:number) {
  const lamp=g.at(w*.102,h*.173,1.42);
  hanging(lamp,t);
  for(let i=0;i<20;i++){
    const f=cycle(i*.614+t*.071);
    const x=21*sin(i*51+f*2),y=15-52*f;
    lamp.box(x,y,1,i%2+1,i%3?gold:ivory,sin(f*PI)*.83);
  }
  for(let i=0;i<18;i++) {
    const z=cycle(t*(.026+i%4*.006)+i*.647);
    const x=w*(.015+.46*cycle(i*.44)) + 7*sin(t*.52+i*13);
    const y=h*(.02+.31*z);
    const alpha=sin(z*PI)*.76;
    if(i%4===0) {
      g.glint(x,y,2,'#cefeff',alpha);
      for(const dx of [-2,2])for(const dy of [-2,2])g.box(x+dx,y+dy,1,1,'#f3ffff',alpha);
    } else g.box(x,y,2,2,'#ebfeff',alpha);
  }
}

const foliage=['#102f48','#155367','#1c827c','#36ab8d','#87ebbd','#c9f7d8'];

/** Cascading, scalloped kelp fronds, with a darker underside in the overlapping tiers. */
function fir(g:Grid,seconds:number,still:boolean) {
  g.glow(0,34,51,'#0f4554',.44);
  g.box(-14,61,29,5,ink,.36);
  g.box(-12,64,25,2,'#102849',.48);
  for(let y=0;y<=12;y++){
    const w=y<4?13:11-floor((y-3)/3);
    g.box(-w,y+52,w*2+1,1,ink);
    if(y===12)break;
    const bright=y===1||y===10;
    g.box(1-w,y+52,w*2-1,1,bright?gold:y<3?brass:berry);
    g.box(3-w,y+52,w-2,1,bright?ivory:y===3?ink:vermilion);
    g.box(-1,y+52,3,1,brass);
    g.box(-1,y+52,1,1,gold);
  }
  for(let tier=3;tier>=0;tier--) {
    const base=tier*11+18;
    const radius=10+tier*5;
    const drift=sin(seconds*1.16+tier*.75)*.9;
    for(let x=-radius;x<=radius;x++){
      const edge=Math.abs(x/radius),spine=Math.abs(x)%6;
      const crown=base-19+round(edge*15);
      const foot=base+round(edge*2.6+1.7*cos(x*.88));
      const px=x+drift;
      g.box(px,crown,1,foot-crown+2,foliage[0]);
      g.box(px,crown+1,1,foot-crown-1,foliage[1]);
      if(spine!==4)g.box(px,crown+2,1,max(1,foot-crown-5),foliage[x>0?2:3]);
      if(x%3===0)g.box(px,foot-4,1,3,foliage[2]);
      g.box(px,crown,1,spine<2?4:2,foliage[x>0?3:4]);
      if(spine>2)g.box(px,crown-1,1,2,foliage[5]);
    }
    const row=g.at(drift,base);
    const last=2+tier;
    const beat=cycle(seconds/11);
    const level=still?1:ease((beat-.1-(3-tier)*.125)*17)*(1-ease((beat-.9)*10));
    for(let j=0;j<=last;j++){
      const x=round((2*j/last-1)*(radius-4));
      const y=round(-4-4*(x/radius)**2);
      row.box(x-2,y-1,5,3,ink);
      row.box(x-1,y-2,3,5,ink);
      row.box(x-1,y-1,3,3,j%2?berry:brass);
      row.box(x-1,y-1,2,1,j%2?peach:gold);
      if(level>0){
        row.glow(x,y,6,j%2?'#ff583c':'#ffdc60',level*.9);
        row.box(x-1,y-1,3,3,j%2?peach:gold,level);
        row.box(x-1,y-1,2,2,ivory,level);
      }
    }
  }
  const a=cycle(seconds/11),brightness=still?1:.42+.58*ease((a-.52)*13)*(1-ease((a-.9)*10));
  g.glow(0,-3,16,'#ffcd56',brightness);
  const star=['.....o.....','....o*o....','....o*o....','oooo***oooo','.o*******o.','..o*****o..','...o***o...','..o**o**o..','..o*o.o*o..','..oo...oo..'];
  g.at(0,-9).sprite(star,{o:gold,'*':ivory});
  g.glint(0,-5,3,'#ffffff',brightness);
  // A passing lanternfish lights each garland in order. No collection entitlement is changed.
  if(!still&&a<.82){
    const f=ease(a/.82),angle=a*PI*8;
    const fish=g.at(18*sin(angle)+f*14-8,59-95*f,.57,sin(f*PI));
    fish.glow(0,0,27,'#ffed96',.85);
    const facing=cos(angle)<0?-1:1;
    fish.box(-5,-2,11,5,gold);fish.box(-3,-3,6,6,ivory);
    fish.box(3*facing,-1,2,2,brass);fish.box(-6*facing-1,-1,3,2,peach);
    fish.box(-8*facing-1,-3,3,6,gold);
  }
}
function christmas(g:Grid,w:number,h:number,t:number,still:boolean) {
  fir(g.at(w*.076,h*.726,min(1.55,h*.19/65,w*.138/53)),t,still);
  // A string of brass stars with two different amounts of slack.
  const span=w*.385;
  for(let i=0;i<=26;i++){
    const f=i/26;
    const x=span*f,y=h*.068*sin(PI*f)+sin(f*circle)*6;
    g.box(x,y,1,2,ivory,.7);
    if(i%5!==2)continue;
    const blink=.68+.29*cos(t*1.58+.54*i);
    const depth=6+(i*11)%15;
    g.box(x,y+2,1,depth,gold,.8);
    g.glow(x,y+depth+3,12,'#ffbb48',blink*.69);
    g.glint(x,y+depth+3,i%2?3:4,ivory,blink);
  }
}

/** Quiet chrysanthemum fireworks. The tails bend down behind their heavier pearls. */
function fireworks(g:Grid,w:number,h:number,t:number,colors:readonly string[]) {
  for(let j=0;j<3;j++){
    const f=cycle(t/10.8+.24+j/3);
    if(f>.58)continue;
    const x=w*(j===0?.273:j===1?.518:.394),y=h*(j===2?.202:.154);
    const layer=g.at(x,y,min(h*.12,w*.10)/54);
    const extent=(1-(1-f/.58)**3)*(j===2?31:53);
    const alpha=ease(f/.072)*(1-ease((f-.23)/.35));
    const c=colors[j];
    layer.glow(0,0,62,c,.35*alpha);
    // A second, denser core opens later than the first crown.
    const innerAlpha=alpha*ease((f-.062)/.14);
    const radius=extent*.48;
    for(let i=0;i<16;i++){
      const a=i*circle/16+.162;
      const x=cos(a)*radius,y=sin(a)*radius+31*f*f;
      layer.box(x,y,2,2,c,innerAlpha);
      layer.box(.77*x,.77*y,1,2,ivory,innerAlpha);
    }
    const count=j===2?14:23;
    for(let i=0;i<count;i++) {
      const angle=i*circle/count+j*.643;
      const d=extent*(i%2?.91:1);
      const sx=cos(angle),sy=sin(angle);
      for(let k=0;k<6;k++){
        const r=d*(1-k*.086);
        const tx=sx*r,ty=sy*r+80*f*f*(1-k*.065)**2;
        const shine=alpha*(.86+.14*sin(i+t*3));
        layer.box(tx,ty,k?1:2,k?2:3,k?c:ivory,shine*(1-.16*k));
        if(k===0&&i%4===0)layer.glint(tx,ty,2,c,shine);
      }
    }
  }
}
const digits=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717'];
function countdown(g:Grid,w:number,h:number,t:number,now:Date){
  fireworks(g,w,h,t,['#ffe88f','#88f8fb','#ffbfa7']);
  // An actual clock outside the final minute. Never play a fake countdown when reviewing the scene.
  const hrs=now.getHours(),mins=now.getMinutes(),secs=now.getSeconds();
  const lastMinute=now.getMonth()===11&&now.getDate()===31&&hrs===23&&mins===59;
  const dial=g.at(w*.097,h*.151,1.35);
  const top=-Math.ceil(dial.y/dial.u);
  dial.box(-1,top,3,-top,ink);
  dial.box(0,top,1,-top,gold);
  for(let i=-27;i>top;i-=7){
    dial.box(-2,i,5,4,ink);dial.box(-1,i,3,3,brass);
    dial.box(-1,i,2,2,gold);dial.box(-1,i,1,1,ivory);
  }
  dial.box(-3,-23,7,5,ink);dial.box(-2,-23,4,4,gold);dial.box(-5,-21,11,3,brass);
  dial.glow(0,0,41,'#ffbc44',.26);
  for(let y=-19;y<=19;y++){
    const d=round(Math.sqrt(19*19-y*y));
    dial.box(-d-1,y,2*d+3,1,ink);
    dial.box(-d,y,2*d+1,1,y<-4?ivory:brass);
    if(Math.abs(y)<=17) {
      dial.box(1-d,y,2*d-1,1,y<5?gold:'#f4a03c');
      dial.box(1-d,y,1,1,ivory);
      dial.box(d-1,y,1,1,brass);
    }
    if(Math.abs(y)<=15){
      const r=round(Math.sqrt(15*15-y*y));
      dial.box(-r,y,2*r+1,1,y<0?'#25345b':'#204257');
    }
  }
  for(let i=0;i<12;i++){
    const a=circle*i/12;
    const size=i%3?1:2;
    dial.box(13*sin(a),-13*cos(a),size,size,i%3?gold:ivory);
  }
  dial.glint(-11,-15,2,ivory);
  if(lastMinute){
    const value=String(60-secs).padStart(2,'0');
    for(let i=0;i<2;i++){
      const rows=digits[Number(value[i])];
      for(let y=0;y<5;y++)for(let x=0;x<3;x++){
        if(Number(rows[y])&(4>>x))dial.box(8*i+2*x-7,2*y-5,2,2,ivory);
      }
    }
    return;
  }
  const a=(hrs+mins/60)*circle/12,b=mins*circle/60;
  dial.line(0,0,7*sin(a),-7*cos(a),gold,2);
  dial.line(0,0,11*sin(b),-11*cos(b),ivory);
  dial.box(-1,-1,3,3,vermilion);
  dial.box(0,0,1,1,ivory);
}

function sunrise(g:Grid,w:number,h:number,t:number){
  const x=w*.32;
  const halo=g.at(x,0,min(1,h/410));
  halo.glow(0,-5,181,'#ffcc87',.65);
  for(let i=0;i<6;i++){
    const source=(i-3)*15, drift=(i-2.5)*.11+.19+.06*sin(t*.285+i);
    for(let j=0;j<41;j++){
      const length=1-j/41;
      halo.box(source+drift*j*4,j*4,5+i%3*3+round(j*.42),4,ivory,.14*length*length);
    }
  }
  for(let i=0;i<29;i++){
    const d=sin(i*17.8+t*.34)*35;
    const y=(i*13)%34;
    halo.box(d-4,y,2+(i*19)%14,1+(i%2),i%3?ivory:peach,.26+.48*(1-y/34));
  }
}

function shoal(g:Grid,w:number,h:number,t:number,red:boolean){
  // Swim in small, uneven echelon groups. Each fish curves into a rising glide.
  const phase=cycle(t/(red?24:21)+.392);
  for(let i=0;i<8;i++){
    const f=cycle(phase-i*.056-(i>4?.103:0));
    const amplitude=(i%3)*.023;
    const px=w*(f-.028);
    const py=red?h*(.184+.038*sin(f*circle*2.85)+.046*(i%3)+.014*cos(t*.35+i)):
      h*(.185+.070*cos(f*circle*1.46)+amplitude*sin(t*.42+i)+.027*(i%3));
    const visibility=ease(f/.08)*(1-ease((f-.51)/.173));
    if(!visibility)continue;
    const scale=(i%3===0?1.43:i%3===1?.753:1.05)*min(1,w/630);
    const fish=g.at(px,py,scale,visibility*(i%3===1?.75:1));
    fish.glow(0,0,27,red?'#ff7a53':'#ffe57e',.29);
    koi(fish,t*3.61+i*2.21,red?i%3!==1:i===5);
  }
}

function plumBranch(g:Grid,w:number,t:number){
  const b=g.at(0,0,min(1.2,w/440));
  lion(b.at(37,46,1.42),t);
  const knots=[[0,52],[24,43],[35,46],[51,36],[79,32],[95,19],[123,22],[143,12]];
  for(let i=1;i<knots.length;i++){
    const [x,y]=knots[i-1],[u,v]=knots[i];
    const n=9-i;
    b.line(x,y,u,v,ink,n+2);
    b.line(x,y,u,v,'#733440',n);
    b.line(x,y,u,v,'#b35b4b',max(1,round(n*.45)));
    b.box(x,y,n+1,1,peach);
  }
  const stems=[[25,45,18,28,0,14],[20,27,22,20,19,6],[53,37,58,18,78,10],
    [78,34,90,42,119,38],[113,38,116,43,132,44],[132,17,134,10,128,3]];
  for(const [x,y,u,v,a,bud] of stems) {
    b.line(x,y,u,v,ink,4);b.line(x,y,u,v,'#85384a',2);
    b.line(u,v,a,bud,ink,2);b.line(u,v,a,bud,'#ab4250');
    blossom(b.at(a,bud,.63));
    blossom(b.at(u,v,.86));
    blossom(b.at(u-4,v-6,.55));
    b.box(a+3,bud+1,2,2,peach);
  }
  for(const [x,y,r] of [[12,55,1.2],[19,47,1.45],[6,43,.94],[33,50,.7],[48,37,1.34],[56,39,.78],[74,32,1.08],[96,19,1.16],[103,16,.8],[123,24,.97],[144,13,.7]]){
    blossom(b.at(x,y,r));
  }
  for(let i=0;i<10;i++){
    const f=cycle(t*.085+i*.276);
    const x=w*(.022+.23*cycle(i*.73)+.05*f)+sin(f*9+i)*9,y=39+f*121;
    b.box(x,y,i%2?2:3,2,i%3?peach:vermilion,.88*sin(f*PI));
  }
}
function eve(g:Grid,w:number,h:number,t:number){
  fireworks(g,w,h,t,['#ff9669','#ffd388','#ff7575']);
  for(let i=0;i<10;i++){
    const f=cycle(t*.044+i*.228),x=w*(.025+.59*cycle(i*.64))+cos(f*5+i)*8;
    const y=h*(.326-.30*f);
    const distant=g.at(x,y,.48+(i%4)*.172,.7*sin(f*PI));
    distant.glow(0,0,18,'#ff874b',.55);
    distant.box(-4,-4,9,7,vermilion);
    distant.box(-3,-6,7,10,peach);
    distant.box(-2,-4,5,7,gold);
    distant.box(-1,0,3,3,ivory);
    distant.box(-2,4,5,1,brass);
  }
  hanging(g.at(w*.172,h*.106,.73),t+.8,true);
  hanging(g.at(w*.092,h*.184,1.41),t,true);
}

/** Paint an overlay only. Caller owns time, visibility, clearing and all animation lifecycle. */
export function drawFestival(ctx:CanvasRenderingContext2D,kind:FestivalKind,width:number,height:number,seconds:number,now:Date,reduced:boolean):void{
  if(width<1||height<1||!Number.isFinite(width+height+seconds))return;
  const u=min(height/535,width/472);
  const g=new Grid(ctx,0,0,u);
  const w=width/u,h=height/u,t=reduced?1.26:seconds;
  ctx.save();
  try{
    switch(kind){
      case 'winter-solstice':solstice(g,w,h,t);break;
      case 'christmas':christmas(g,w,h,t,reduced);break;
      case 'countdown':countdown(g,w,h,t,now);break;
      case 'new-year':sunrise(g,w,h,t);shoal(g,w,h,t,false);break;
      case 'new-year-eve':eve(g,w,h,t);shoal(g,w,h,t,true);break;
      case 'spring':plumBranch(g,w,t);shoal(g,w,h,t,true);break;
    }
  }finally{ctx.restore();}
}
