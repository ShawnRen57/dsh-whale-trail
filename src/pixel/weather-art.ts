import type {Inhabitant} from './ecosystem.ts';
import type {WeatherKind} from './weather.ts';

type Brush=CanvasRenderingContext2D;
const tau=Math.PI*2;
const fract=(v:number)=>v-Math.floor(v);
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const pitch=(h:number)=>Math.max(1,Math.round(h/448));
const snap=Math.round;
const darkSky=new Set(['aurora','meteor','plankton','whales']);

/** Stepped cross glints in two inks. Even the largest gleams remain on the scenery grid. */
function glint(c:Brush,x:number,y:number,u:number,alpha:number,ink:string) {
  if(alpha<.015)return;
  x=snap(x);y=snap(y);
  c.globalAlpha=.22*alpha;c.fillStyle=ink;
  c.fillRect(x-u*2,y-u,5*u,3*u);c.fillRect(x-u,y-2*u,3*u,5*u);
  c.globalAlpha=alpha;c.fillRect(x-u*2,y,5*u,u);c.fillRect(x,y-3*u,u,7*u);
  c.fillStyle='#faffec';c.fillRect(x,y,u,u);
}

function surface(c:Brush,w:number,h:number,t:number,mix:number,gold:boolean,light:boolean) {
  const u=pitch(h);
  for(let i=0;i<(light?17:34);i++) {
    const x=snap(w*fract(i*.618)+h*.017*Math.sin(t*.26+i*3.21));
    const y=snap(h*(.014+.113*fract(i*.379)**2)+u*Math.sin(t*.65+i));
    const shine=.5+.5*Math.cos(t*.91+i*2.07);
    c.globalAlpha=mix*(.27+.55*shine);
    c.fillStyle=gold?'#ffedb3':'#c0efff';
    c.fillRect(x,y,(3+i%13)*u,u);
    c.fillRect(x-4*u,y+u,3*u,u);
    if(i%4===0)glint(c,x+3*u,y,u,shine*mix,gold?'#fffac1':'#a9fcff');
  }
}

function overcast(c:Brush,w:number,h:number,t:number,mix:number){
  // A broken cloud field casts soft moving shadows downwards through the surface.
  for(let i=0;i<3;i++){
    const x=fract(i*.333+t*.009)*1.8*w-w*.4;
    const span=.33*w;
    const shade=c.createRadialGradient(x,0,0,x,0,span);
    shade.addColorStop(0,'#192f50');shade.addColorStop(.73,'#3048704d');shade.addColorStop(1,'#30487000');
    c.fillStyle=shade;c.globalAlpha=mix*.38;c.fillRect(snap(x-span),0,snap(2*span),Math.min(h,span));
  }
}
function rain(c:Brush,w:number,h:number,t:number,mix:number,light:boolean) {
  const u=pitch(h);
  // Perspective rings open at the waterline; the drops dissolve below the surface.
  for(let i=0;i<(light?23:47);i++) {
    const age=fract(t*(.60+i%5*.059)+i*.7937);
    const x=snap(fract(i*.381966)*w),y=snap(h*(.014+.14*fract(i*.618*i+.1)));
    const r=snap((3+14*age)*u*(1+y/h));
    c.globalAlpha=mix*.94*(1-age);
    c.fillStyle=i%3?'#bcf9fc':'#9ac7ee';
    if(age<.19) {
      const lift=snap((1-age/.19)*11*u);
      c.fillRect(x+snap(lift*.5),y-lift*2,u,5*u);
      c.fillRect(x+snap(lift*.5)-u,y-lift*2+5*u,u,3*u);
      continue;
    }
    c.fillRect(x-r,y,snap(.34*r),u);c.fillRect(x+snap(r*.66),y,snap(.34*r),u);
    const ry=snap(1+age*2)*u;
    c.fillRect(x-snap(.65*r),y-ry,snap(1.3*r),u);
    c.fillRect(x-snap(.5*r),y+ry,r,u);
    const depth=snap(h*.33*age*age);
    c.globalAlpha=mix*.72*(1-age);
    c.fillRect(x,y+depth,u,u*2);
    c.fillRect(x+2*u,y+snap(depth*.8),u,u);
  }
}

export function paintSnow(c:Brush,w:number,h:number,t:number,mix:number,light=false){
  const u=pitch(h);
  c.save();
  for(let i=0;i<(light?35:87);i++) {
    const a=fract(t*(.042+.022*(i%4))+i*.382);
    const y=snap(h*a*(.36+.37*fract(i*.19)));
    const x=snap(w*fract(i*.6325)+h*(.021*Math.sin(t*.66+i)+.037*a));
    const fade=mix*clamp((1-a)*3)*clamp(a*16);
    c.globalAlpha=fade*(.38+i%4*.16);
    c.fillStyle=i%3?'#dafaff':'#edfbff';
    c.fillRect(x,y,u,u);
    if(i%5===0){
      c.fillRect(x-2*u,y,5*u,u);c.fillRect(x,y-2*u,u,5*u);
      if(i%10===0){
        const arm=(1+Number(Math.sin(t*.86+i)>.23))*u;
        c.fillRect(x-u,y-arm,u,u);c.fillRect(x+u,y+arm,u,u);
        c.fillRect(x+u,y-arm,u,u);c.fillRect(x-u,y+arm,u,u);
        c.fillRect(x-3*u,y,u,u);c.fillRect(x+3*u,y,u,u);
        c.fillRect(x,y-3*u,u,u);c.fillRect(x,y+3*u,u,u);
      }
    }
  }
  c.restore();
}

function stars(c:Brush,w:number,h:number,t:number,mix:number,light:boolean) {
  const u=pitch(h);
  for(let i=1;i<=(light?32:71);i++){
    const x=snap(w*fract(i*.75488)),y=snap(h*(.013+.277*fract(i*.56984)));
    const a=mix*(.17+.74*(.5+.5*Math.cos(t*.87+i))**3)*(1-y/h*1.5);
    if(i%9===0)glint(c,x,y,u,a,'#fffbbc');
    else {c.globalAlpha=a;c.fillStyle=i%4?'#befffd':'#ffeab8';c.fillRect(x,y,u,u);}
  }
}

function aurora(c:Brush,w:number,h:number,t:number,mix:number,light:boolean) {
  // Two folds of colour refract under the surface. A single gradient supplies each
  // ribbon's spectrum; varying its depth per column leaves a crisp lower rim.
  const step=Math.max(1,Math.ceil(w/(light?74:164))),u=pitch(h);
  for(let band=0;band<2;band++){
    const spectral=c.createLinearGradient(0,0,0,h*.37);
    spectral.addColorStop(0,'#93a2f800');spectral.addColorStop(.23,band?'#9185fc6b':'#777fff81');
    spectral.addColorStop(.62,band?'#3cffcaaf':'#dc8df683');spectral.addColorStop(1,band?'#97ffc8':'#4caada');
    const peak=.57+.32*band;
    for(let i=0;i*step<w;i++){
      const s=(i+.5)*step/w;
      const phase=t*.27+band*1.9;
      const wave=Math.sin(8*s+phase)+.35*Math.sin(s*17-phase*1.6)+.17*Math.sin(s*28+phase*2);
      const tide=.178+.045*band+.076*wave;
      const base=snap(tide*h/u)*u;
      const x=i*step;
      const intensity=peak*mix*(.73+.27*Math.cos(i*.73+phase))*(.65+.35*Math.sin(phase+s*13)**2);
      c.globalAlpha=intensity;c.fillStyle=spectral;
      c.fillRect(x,0,step,base);
      c.fillStyle=band?'#92ffd4':'#dcb5ff';
      c.globalAlpha=intensity*.31;
      c.fillRect(x,base-u*(6+i%4),step,6*u);
      c.globalAlpha=intensity*.84;
      c.fillRect(x,base-u*(1+i%3),step,u*(1+i%2));
    }
  }
}

function meteor(c:Brush,w:number,h:number,t:number,mix:number) {
  const u=pitch(h);
  for(let i=0;i<5;i++){
    const a=fract(t/6+i*.20+.104);
    if(a>.304)continue;
    const q=a/.304;
    const x=w*(.31+.135*i-.267*q),y=h*(.041+.124*fract(i*.59)+q*.176);
    const flash=Math.sin(q*Math.PI)*mix;
    const len=Math.min(w*.166,h*.288);
    for(let j=0;j<42;j++){
      const k=j/42;
      const xx=snap((x+k*len)/u)*u;
      const yy=snap((y-k*h*.078)/u)*u;
      c.globalAlpha=flash*(1-k)**2;
      c.fillStyle=i%2?'#ffdabc':'#8ff7ff';
      c.fillRect(xx,yy,Math.ceil(len/42)+u,u);
      c.globalAlpha*=.32;
      c.fillRect(xx,yy-u,Math.ceil(len/42)+u,3*u);
      if(j%3===0)c.fillRect(xx,yy+u*(2+j%7),u,u);
    }
    glint(c,x,y,u*1.5,flash,i%2?'#ffdc81':'#96e6ff');
  }
}

export function bloomCentre(t:number,side:number){
  return {x:(side===1?.255:.745)+.064*Math.sin(t*.22+side*1.6),y:(side===1?.56:.35)+.083*Math.sin(t*.35+side*.44)};
}

function bloom(c:Brush,w:number,h:number,t:number,mix:number,light:boolean) {
  const u=pitch(h);
  for(const side of [-1,1]){
    const centre=bloomCentre(t,side);
    const x=w*centre.x,y=h*centre.y/.93;
    const pool=c.createRadialGradient(x,y,0,x,y,h*.14);
    pool.addColorStop(0,'#d2ff72');pool.addColorStop(.62,'#6dffbf4e');pool.addColorStop(1,'#56e4ff00');
    c.fillStyle=pool;c.globalAlpha=mix*.26;c.fillRect(x-h*.14,y-h*.14,h*.28,h*.28);
    for(let i=0;i<(light?39:105);i++){
      const theta=t*(.36+i%5*.054)+i*2.399+side;
      const r=.006+.154*fract(i*.618);
      const a=x+Math.sin(theta)*h*r, b=y+Math.cos(theta)*h*r*.72+h*.024*Math.sin(t*.28+i);
      const level=mix*(.28+.72*(.5+.5*Math.sin(t*1.23+i))**2);
      const tint=i%3?'#9dffd2':'#fff89d';
      if(i%10===0)glint(c,a,b,u,level,tint);
      else {
        c.globalAlpha=level;c.fillStyle=tint;c.fillRect(snap(a),snap(b),u*(1+Number(i%4===0)),u);
        c.globalAlpha*=.21;c.fillRect(snap(a)-u,snap(b)-u,3*u,3*u);
      }
    }
  }
}

// A migrating pod appears as distant silhouettes, never as selectable residents. The
// spinal wave reaches the flukes last and the long pectoral fins roll on a slower beat.
function whales(c:Brush,w:number,h:number,t:number,mix:number,light:boolean) {
  const unit=pitch(h),xMoon=w*.69;
  const halo=c.createRadialGradient(xMoon,0,0,xMoon,0,h*.47);
  halo.addColorStop(0,'#ffe9b3');halo.addColorStop(.37,'#95edff7f');halo.addColorStop(1,'#77a7ff00');
  c.fillStyle=halo;c.globalAlpha=.8*mix;c.fillRect(xMoon-h*.47,0,h*.94,h*.47);
  for(let i=0;i<33;i++){
    const x=xMoon+h*(.145*Math.sin(i*4.14)+.036*Math.cos(i+t*.49));
    c.fillStyle='#fff4cb';c.globalAlpha=mix*(.44+.28*Math.cos(i+t*.64));
    c.fillRect(snap(x),snap(h*(.014+i*.0033)),(3+i%15)*unit,unit);
  }
  passingPod(c,w,h,t,mix,light?3:5);
}

/** Background animals cross behind the reef. They do not count as owned residents. */
export function passingPod(c:Brush,w:number,h:number,t:number,mix:number,size=2){
  for(let i=0;i<size;i++){
    // Keep at least one large silhouette in the moonlit scene on low power.
    const near=size===3?i===2:i>=3;
    const lap=fract(t/(near?56:83)+[.38,.27,.55,.54,.41][i]);
    const x=w*(1.4*lap-.22);
    const y=h*([.148,.21,.115,.244,.315][i]+.028*Math.sin(t*.29+i));
    const u=Math.min(h,w*1.26)*[.168,.129,.106,.343,.206][size===3&&near?3:i]/94;
    const phase=t*(1.62+.12*i)+i*2;
    const body=near?'#133664':'#244e78';
    c.globalAlpha=mix*(near?.79:.50);
    const fin=snap(y+3*u);
    for(let j=0;j<23;j++){
      c.fillStyle=body;
      c.fillRect(snap(x+u*(21-j)),snap(fin+j*u*(.62+.22*Math.sin(phase*.64))),Math.ceil((6-j*.22)*u),Math.ceil(1.24*u));
    }
    for(let j=0;j<94;j+=2){
      const f=j/94, peduncle=1-f;
      const xx=snap(x+(j-47)*u),end=snap(x+(j-45)*u);
      const spine=y+u*(3*Math.sin(f*4.2)+peduncle**2*9*Math.sin(phase-4*f)-4*f);
      // Slender peduncle, flukes with a notched trailing edge, rounded rostrum.
      if(j<14){
        const span=1-j/14;
        const flare=span*(6+2*Math.cos(phase+.7))*u;
        const finHeight=snap(u*(2+4*(1-span)));
        c.fillStyle=body;
        c.fillRect(xx,snap(spine-flare)-finHeight,end-xx,finHeight);
        c.fillRect(xx,snap(spine+flare),end-xx,finHeight);
        if(j>=8)c.fillRect(xx,snap(spine)-snap(4*u),end-xx,snap(8*u));
        continue;
      }
      const half=u*Math.min(10.4,1.2+f*f*23,Math.sqrt(94-j)*2.6);
      const back=snap(spine-half),belly=snap(spine+half);
      c.fillStyle=body;c.fillRect(xx,back,end-xx,belly-back);
      if(j>=36&&j<44)c.fillRect(xx,back-Math.ceil((44-j)*u*.48),end-xx,Math.ceil(5*u));
      if(j>22){
        c.fillStyle=near?'#5293ad':'#5789ab';
        c.fillRect(xx,belly-Math.ceil(u*1.8),end-xx,Math.ceil(u*1.8));
        if(j===72){c.fillStyle='#7bb7cc';c.fillRect(xx,snap(spine),end-xx,Math.ceil(u));}
        if(j>41){c.fillStyle='#a2f2ed';c.fillRect(xx,back,end-xx,Math.ceil(u*.68));}
      }
    }
  }
}

export function paintSky(c:Brush,w:number,h:number,t:number,kind:WeatherKind|'off',mix:number,light=false) {
  if(kind==='off'||!mix)return;
  c.save();
  if(kind==='clear'){
    surface(c,w,h,t,mix,true,light);
  }else{
    const cool=darkSky.has(kind);
    const veil=c.createLinearGradient(0,0,0,h);
    veil.addColorStop(0,cool?'#120d3edb':kind==='snow'?'#deefffe0':kind==='bloom'?'#0c544d3d':'#1a355bbd');
    veil.addColorStop(.45,cool?'#15195359':kind==='snow'?'#b3dcff28':kind==='bloom'?'#137b6157':'#52648a62');
    veil.addColorStop(1,kind==='plankton'?'#060d6377':cool?'#180f441c':'#23426100');
    c.fillStyle=veil;c.globalAlpha=mix;c.fillRect(0,0,w,h);
    if(kind==='overcast'||kind==='rain')overcast(c,w,h,t,mix);
    if(kind==='rain')rain(c,w,h,t,mix,light);
    if(kind==='bloom')bloom(c,w,h,t,mix,light);
    if(cool){
      stars(c,w,h,t,mix,light);
      if(kind==='aurora'){
        aurora(c,w,h,t,mix,light);
        passingPod(c,w,h,t,mix*.69,light?1:2);
      }
      if(kind==='meteor')meteor(c,w,h,t,mix);
      if(kind==='whales')whales(c,w,h,t,mix,light);
      if(kind==='plankton')surface(c,w,h,t,mix,false,light);
    }
  }
  c.restore();
}

const LENGTH=18;
export function makeWake(fish:readonly Inhabitant[]){
  // Bound sampling and drawing costs with the full 160-species collection on display.
  const subjects=fish.filter(p=>!p.anchored&&p.z>.33&&p.kind!=='jellyfish'&&p.kind!=='oarfish')
    .sort((a,b)=>b.width-a.width).slice(0,14);
  return subjects.map(p=>({p,cursor:0,length:0,x:new Float32Array(LENGTH),y:new Float32Array(LENGTH)}));
}
type Wake=ReturnType<typeof makeWake>;
export function recordWake(traces:Wake,w:number,h:number,t:number,
    projectedWidth?:(p:Inhabitant,w:number,h:number)=>number,
    pose?:(p:Inhabitant,aspect:number)=>{x:number;y:number;bank:number}|undefined){
  for(const trail of traces){
    const {p,cursor}=trail;
    const drift=pose?.(p,w/h);
    const width=projectedWidth?projectedWidth(p,w,h):p.width*p.depth*h;
    const arm=.40*width*p.facing,bank=p.tilt+(drift?.bank??0);
    trail.x[cursor]=p.x+(drift?.x??0)-arm*Math.cos(bank)/w;
    trail.y[cursor]=p.y+(drift?.y??0)-arm*Math.sin(bank)/h+.003*Math.sin(t*3.1+p.phase);
    trail.cursor=(cursor+1)%LENGTH;
    trail.length=Math.min(trail.length+1,LENGTH);
  }
}
export function paintWake(c:Brush,w:number,h:number,t:number,traces:Wake,mix:number,light=false) {
  const u=pitch(h);
  c.save();
  for(const trail of traces){
    for(let i=0;i<trail.length;i+=light?2:1){
      const j=(LENGTH+trail.cursor-1-i)%LENGTH;
      const x=snap(trail.x[j]*w+u*.19*i*Math.sin(t+i));
      const y=snap(trail.y[j]*h-u*i*.43);
      const level=mix*(1-i/LENGTH);
      c.globalAlpha=.28*level;c.fillStyle='#0dc5ff';
      c.fillRect(x-u*2,y-u,6*u,4*u);
      c.globalAlpha=level;c.fillStyle=i%3?'#74faff':'#e8ffff';
      c.fillRect(x,y,u*2,u);
    }
  }
  // A low breaking ribbon remains visible in empty or still tanks.
  for(let i=0;i<(light?46:112);i++){
    const x=fract(i*.61803);
    const y=.705+.054*Math.sin(x*8+t*.42)+.035*Math.sin(x*23-t*.72)+.08*fract(i*.78);
    const level=mix*(.3+.7*Math.sin(t*.76+12*x)**2);
    if(i%11===0)glint(c,x*w,y*h,u,level,'#5bfff7');
    else{
      c.fillStyle='#109cff';c.globalAlpha=level*.57;
      c.fillRect(snap(x*w)-u*2,snap(y*h)-u,u*7,u*3);
      c.fillStyle='#6cfff9';c.globalAlpha=level;
      c.fillRect(snap(x*w),snap(y*h),u*3,u);
    }
  }
  c.restore();
}
