import type {PortSignal} from '../port.ts';
import {pen,ink,pearl,berry,rose,gold,copper,aqua,type Brush} from './daily-brush.ts';

// All coordinates live in the keeper's 320px atlas. The fleet and its hit area
// share a side even at the ends of a narrow shelf. No separate stage or clock.
export type SignalSide='left'|'right';
export function fleetSide(x:number,width:number,height:number,walkingLeft:boolean):SignalSide{
  const margin=height*.58;
  if(x<margin||width-x<margin)return x<width/2?'right':'left';
  return walkingLeft?'right':'left';
}

const foam='#f0fffc',surf='#71eced',blue='#2067ae',sky='#67cfff';
const digits=[
  '75557','26227','71747','71717','55711',
  '74717','74757','71111','75757','75717',
];
// Ink the count directly on the sail. Three digits cover all 128 vessels.
function number(p:Brush,x:number,y:number,value:number){
  const text=String(Math.min(999,value)),unit=text.length===1?6:text.length===2?5:3.6;
  let dx=x-(text.length*4-1)*unit/2;
  for(const char of text){
    const rows=digits[Number(char)];
    for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(Number(rows[j])&(4>>i)){
      p.box('#152951',dx+i*unit,y-15+j*6,unit,6);
    }
    dx+=unit*4;
  }
}

function wake(p:Brush,x:number,y:number,t:number,small=false){
  const u=small?2:4;
  p.box('#176497',x-8*u,y,15*u,u*1.5);
  p.box(surf,x-6*u,y,10*u,u);
  const bob=Math.round(Math.sin(t*.004)*u);
  p.box(foam,x-10*u+bob,y-u,u*4,u);
  p.box(aqua,x+4*u+bob,y,u*5,u);
  p.box(foam,x+9*u-bob,y-u*1.5,u*2,u);
  if(!small){
    p.box('#48badf',x-4*u-bob,y+u*2,u*7,u*.75);
    p.box(foam,x-3*u-bob,y+u*2,u*3,u*.75);
  }
}

function escort(p:Brush,x:number,y:number,t:number,sail:string){
  const {box}=p;
  const a=y+Math.sin(t*.003+1)*3;
  box(ink,x-2,a-37,4,30);
  box(ink,x-1,a-38,14,9);box(rose,x+1,a-36,11,5);
  for(let j=0;j<5;j++){
    const w=4+j*2,h=a-28+j*4;
    box(ink,x-w-3,h,w*2+6,6);
    box(pearl,x-w,h,w-1,5);
    box(sail,x+2,h,w-1,5);
  }
  box(ink,x-21,a-10,42,6);box(ink,x-17,a-5,34,5);
  box(ink,x-13,a-1,26,3);box(gold,x-16,a-8,30,3);box(copper,x-13,a-5,25,4);
  wake(p,x,a+1,t,true);
}

// The wind fills a cream square sail. A small jib, copper gunwale and whale
// tail are shared between outfits, so the boat is still legible at desk size.
function flagship(p:Brush,x:number,y:number,t:number,signal:PortSignal){
  const {box,oval,ray,line}=p;
  const {state,count}=signal,done=state==='done',failed=state==='failed';
  const edge=done?'#147655':failed?'#9e3721':state==='approval'?'#ab5619':blue;
  const enamel=done?'#46e8ad':failed?'#ff8e44':state==='approval'?gold:sky;
  const wave=Math.sin(t*.004)*2;
  // Lantern with a short rotating fan of light, kept close to her shoulder.
  const lampX=x+5,lampY=y-77;
  if(state==='working'){
    const sweep=Math.cos(t*.0026);
    for(let j=0;j<8;j++){
      const dx=(j+2)*4*sweep;
      box(j<3?'#fff9ac94':'#fff9ac48',lampX+dx-2,lampY-j,5,3+j*2);
    }
  }
  box(ink,x+1,y-73,8,62);box(copper,x+3,y-70,4,56);
  box(ink,x+7,y-74,24,12);box(ink,x+20,y-72+wave,16,10);
  box(rose,x+7,y-72,14,7);box(berry,x+21,y-70+wave,11,6);
  oval(ink,lampX,lampY,8);oval(gold,lampX,lampY,5);box(foam,lampX-2,lampY-3,4,5);
  if(Math.sin(t*.004)>.45)ray(lampX,lampY,9,pearl);
  // Jib and leeward cloth.
  for(let i=0;i<9;i++){
    const w=4+2*i;
    box(ink,x+16,y-56+i*5,w+2,6);
    box(i<6?enamel:edge,x+16,y-56+i*5,w-1,5);
    if(i<6)box(aqua,x+16,y-56+i*5,3,5);
  }
  box(ink,x-28,y-65,49,6);box(gold,x-25,y-64,44,2);
  for(let j=0;j<12;j++){
    const bow=Math.round(Math.sin(j*.26)*(4+wave));
    box(ink,x-26-bow,y-60+j*4,46,5);
    box(edge,x-23-bow,y-60+j*4,40,4);
    box(j===11?enamel:pearl,x-21-bow,y-60+j*4,35,4);
    if(j<9)box(foam,x-19-bow,y-60+j*4,5,4);
  }
  const a=x-7,b=y-37;
  if(done||failed){
    const path=done?[a-11,b-1,a-4,b+8,a+10,b-10]:[a,b-12,a,b+2];
    line(edge,11,...path);line(done?'#28ba74':'#f96828',6,...path);
    if(failed){oval(edge,a,b+12,5);box('#f96828',a-2,b+10,5,5);}
  }else if(count>1)number(p,a,b,count);
  else{
    for(const u of [-1,1]){
      line(blue,7,a,b+11,a,b+3,a+u*5,b-4,a+u*12,b-8);
      line(blue,6,a,b+3,a+u*9,b-1,a+u*12,b-8);
      box(sky,a+u*8-2,b-6,5,4);
    }
  }
  box(ink,x-42,y-18,84,7);box(ink,x-38,y-12,76,7);box(ink,x-32,y-5,64,7);
  box(gold,x-37,y-16,73,4);box(pearl,x-31,y-16,33,3);
  box(edge,x-33,y-12,66,7);box(edge,x-27,y-5,55,4);
  box(enamel,x-29,y-10,14,4);
  for(const dx of [-7,6,18])box(pearl,x+dx,y-10,5,4);
  wake(p,x,y,t);
}

// A short return arc for a finished turn. Further sails continue to count
// other running sessions while the returning sail carries a result mark.
export function drawFleet(ctx:CanvasRenderingContext2D,size:number,signal:PortSignal,side:SignalSide,ms:number,still:boolean){
  const {state,count}=signal;
  if(state==='idle'||state==='approval'&&count===1)return;
  const t=still?1350:ms;
  const p=pen(ctx,size);
  const returned=state==='done'||state==='failed';
  const escorts=returned?count:count-1;
  const left=side==='left';
  ctx.save();
  if(!left){ctx.translate(size,0);ctx.scale(-1,1);}
  const high=state==='approval';
  // Stagger the small sails along an arc, clear of her raised wrist.
  if(escorts>=2)escort(p,high?69:81,high?118:51,t+1180,'#d6baff');
  if(escorts>=1)escort(p,28,high?138:73,t+180,'#80cef6');
  const away=returned&&!still?Math.max(0,1-ms/1600)**2:0;
  const x=57+Math.sin(t*.0018)*3+10*(returned?1-away:0);
  const y=(high?221:159)+Math.cos(t*.003)*4-(escorts?7:28)*away;
  // A short trail of glints runs inwards from the wake to her cloak.
  for(let j=0;j<3;j++){
    const z=(t/1700+j/3)%1;
    const xx=x+29+28*z,yy=y+6-16*z+5*Math.sin(z*6);
    if(j===1)p.ray(xx,yy,4+z*2,aqua);
    else p.box(j===2?gold:foam,xx,yy,4,4);
  }
  ctx.restore();
  // Keep type upright while mirroring the path. Start a new brush because
  // restore() also restores the fill colour cached by the previous brush.
  ctx.save();
  const front=pen(ctx,size);
  flagship(front,left?x:320-x,y,t,signal);
  if(returned){
    const c=state==='done'?'#82ffbd':'#ffc057';
    front.ray((left?x:320-x)-36,y-66,8+Math.sin(t*.01)*3,c);
    front.ray((left?x:320-x)+33,y-82,6+Math.cos(t*.008)*3,c);
  }
  ctx.restore();
}

// Polished brass helm. The spokes, handles and both grips move about the same
// pivot, while her regular walk, cat and wardrobe animations retain priority.
export function steer(ctx:CanvasRenderingContext2D,size:number,ms:number,persona:boolean){
  const {box,line,oval,ray}=pen(ctx,size);
  const x=persona?165:171,y=(persona?192:181)+2*Math.cos(ms/565);
  const angle=.31*Math.sin(ms/470)+.1*Math.sin(ms/950);
  const point=(a:number,r:number)=>[x+r*Math.cos(a),y+r*Math.sin(a)] as const;
  const wood='#854233',band='#da8244',glint='#ffdf87';
  for(const side of [-1,1]){
    const arm=point(angle,side*34),sx=x+30*side;
    line(ink,23,sx,y-17,...arm);
    line('#78627d',18,sx,y-17,...arm);
    line('#fff2cf',13,sx,y-17,...arm);
  }
  for(let j=0;j<8;j++){
    const a=angle+j*.785398;
    const q=point(a,41);
    line(ink,8,x,y,...q);line(band,4,x,y,...q);
    oval(ink,...q,6);oval(gold,...q,4);box(pearl,q[0]-2,q[1]-3,3,3);
  }
  for(const [r1,r2,color] of [[24,36,ink],[26,34,wood],[27,32,band],[29,32,glint]] as const){
    for(let dy=-r2;dy<r2;dy+=2){
      const outer=Math.sqrt(r2*r2-(dy+1)**2),inner=Math.sqrt(Math.max(0,r1*r1-(dy+1)**2));
      for(const sign of [-1,1])box(color,x+(sign<0?-outer:inner),y+dy,outer-inner,2);
    }
  }
  for(let j=0;j<8;j++){
    const q=point(angle+j*.785398,30);
    oval(wood,...q,4);oval(pearl,...q,2);
  }
  for(const sign of [-1,1]){
    const [a,b]=point(angle,sign*31);
    oval(ink,a,b,11,10);oval('#c97751',a,b,9,8);oval('#ffdaa6',a,b-2,8,7);
    box(pearl,a-4,b-6,8,3);box('#ed9e68',a+2*sign,b-2,2,5);
    oval(ink,a-sign*6,b-5,5,5);oval('#ffe5c7',a-sign*6,b-5,4,3);
  }
  oval(ink,x,y,13);oval(gold,x,y,10);oval(blue,x,y,8);ray(x,y,6,surf);
}
