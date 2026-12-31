import type {ReefLook} from '../reef.ts';
import {frontEdge} from './reef-depth.ts';
import {contact} from './light-ink.ts';

type Brush=CanvasRenderingContext2D;
type Rect={x:number;y:number;width:number;height:number};
type Point=[number,number];
const {sin,cos,round,min,max,PI}=Math;
const tau=2*PI;
const unit=(v:number)=>v-Math.floor(v);
const smooth=(v:number)=>v<=0?0:v>=1?1:v*v*(3-2*v);
const noise=(seed:number)=>unit(sin(seed%100003*132.13+38.37)*38452.31);
function star(c:Brush,x:number,y:number,s:number,color:string){
  x=round(x);y=round(y);
  c.fillStyle=color;c.fillRect(x-s,y,3*s,s);c.fillRect(x,y-s,s,3*s);
  c.fillStyle='#fffddb';c.fillRect(x,y,s,s);
}
function shape(c:Brush,fill:string,...xy:number[]){
  c.fillStyle=fill;c.beginPath();c.moveTo(xy[0],xy[1]);
  for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
  c.closePath();c.fill();
}
function oval(c:Brush,x:number,y:number,w:number,h:number,ink:string){
  c.fillStyle=ink;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill();
}

/** A granite outcrop with small sheltered anemones on the lee side. */
function stone(c:Brush,seed:number){
  for(let i=0;i<8;i++){
    const x=31+11*i,y=119+noise(seed+i)*8;
    const dx=(i-3)*4;
    shape(c,'#17556d',x,128,x+dx-3,y-9,x+dx+3,y-13,x+5,128);
    shape(c,'#3fbfaa',x+2,128,x+dx-1,y-9,x+dx+3,y-13,x+6,128);
  }
  for(const [x,y,s] of [[81,131,26],[56,134,19],[106,136,11],[38,137,9],[72,137,8]]){
    c.save();c.translate(x,y);c.scale(s/20,s/20);
    shape(c,'#163758',-21,3,-16,-9,-8,-13,8,-14,17,-9,21,1,10,6,-18,6);
    shape(c,'#366382',-19,2,-15,-9,-7,-12,6,-13,13,-9,6,-3,-9,1);
    shape(c,'#65ada8',-16,-5,-14,-10,-7,-13,6,-13,12,-10,-3,-7);
    shape(c,'#c0efe1',-11,-10,-6,-13,6,-13,3,-11);
    c.restore();
  }
  for(let i=0;i<22;i++){
    const x=round(41+noise(seed+i)*59),y=round(120+noise(seed-i)*12);
    c.fillStyle='#17566a';c.fillRect(x-1,y,5,4);
    c.fillStyle=i%2?'#80dda4':'#ff9f69';c.fillRect(x,y,3,3);
    c.fillStyle=i%2?'#e4ffd4':'#fff4b2';c.fillRect(x,y,2,1);
  }
}

/** A stable branching tree. New tiers extend existing internodes without
 * reshuffling the branches already grown on earlier visits. */
function staghorn(c:Brush,stage:number,seed:number,buds:Point[]){
  const rose=noise(seed)<.52;
  const ink=rose?['#4c234b','#a03b61','#ef676c','#ffa46a','#ffe697']:['#392457','#923968','#dc5187','#ff9b98','#ffebb7'];
  const forks:Array<[number,number,number,number]>=[];
  const segment=(x:number,y:number,a:number,d:number,key:number)=>{
    const n=noise(seed+key);
    const length=(25-d*2.8)*(.79+.35*n);
    let u=x,v=y;
    const end=d>=stage||d>=5; // Keep the branching budget bounded even during a data migration.
    const radius=max(1,4-d*.57);
    for(let i=0;i<=length;i++){
      // Growing tips turn back up toward the surface.
      const angle=a*(1-i/length*.42)+.14*sin(i*.38+key);
      u+=sin(angle);v-=cos(angle);
      const l=round(u-radius),r=round(radius*2),t=round(v-radius);
      c.fillStyle=ink[0];c.fillRect(l-1,t-1,r+2,r+2);
      forks.push([l,t,r,i]);
    }
    if(end){
      const px=round(u),py=round(v);
      buds.push([px,py]);
    }else{
      const span=(.62+.19*noise(seed-key))*(1-d*.06);
      const lean=a*.67+(n-.5)*.43;
      segment(u,v,lean-span,d+1,key*2);
      segment(u,v,lean+span,d+1,key*2+1);
    }
  };
  segment(75,128,noise(seed+2)*.47-.25,0,1);
  for(const sign of [-1,1]){
    segment(75+sign*3,127,sign*1.31,1,sign<0?12:13);
  }
  // Outline the entire silhouette before laying colour across the joints.
  for(const [l,t,r,i] of forks){
    c.fillStyle=ink[1];c.fillRect(l,t,r,r);
    c.fillStyle=ink[2];c.fillRect(l,t,r-1,r-1);
    c.fillStyle=ink[3];c.fillRect(l,t,1,r-1);
    if(i%6===2){
      c.fillStyle=ink[2];c.fillRect(l+r-1,t,3,3);
      c.fillStyle=ink[4];c.fillRect(l+r-1,t,2,1);
    }
  }
  for(const [px,py] of buds){
    c.fillStyle=ink[2];c.fillRect(px-2,py-2,5,5);
    c.fillStyle=ink[3];c.fillRect(px-2,py-2,4,4);
    c.fillStyle=ink[4];c.fillRect(px-1,py-2,3,2);
  }
  stone(c,seed);
}

function garden(c:Brush,look:ReefLook,buds:Point[]){
  const {garden:stage,seed,flora}=look;
  const bells=flora==='bell',fan=flora==='fan';
  const count=3+stage*2;
  for(let i=count-1;i>=0;i--){
    const sign=(i%2?-1:1),side=sign*Math.ceil(i/2)/Math.floor(count/2);
    const n=noise(seed+19*i);
    const length=(56+stage*10)*(1-.34*Math.abs(side))*(.68+.36*n);
    const ink=i%3===1?['#193969','#375c9b','#5fa7cd','#c8f5ff']:['#104d68','#218784','#4fd8af','#e6ffc9'];
    let x=75,y=130;
    for(let j=0;j<length;j++){
      const q=j/length;
      x=round(75+side*(13+q*40)+(fan?2:7)*sin(7*q+6*n));
      y=130-j;
      const r=bells||fan?1:round(1+sin(q*PI)*(2.5+2*cos(10*q+n*8)));
      c.fillStyle=ink[0];c.fillRect(x-r-1,y,2*r+3,1);
      c.fillStyle=ink[1];c.fillRect(x-r,y,2*r+1,1);
      c.fillStyle=ink[2];c.fillRect(x-r,y,r+1,1);
      if(!bells&&!fan&&j%4!==0){c.fillStyle=ink[3];c.fillRect(x-r,y,1,1);}
      if((fan||bells)&&j%(fan?4:14)===0){
        const sweep=(fan?10:6)*sin(q*PI)**.6;
        for(const dx of [-1,1]){
          shape(c,ink[1],x,y+3,x+dx*sweep,y-4,x+dx*sweep,y-10,x,y);
          shape(c,ink[2],x,y,x+dx*sweep,y-6,x+dx*sweep,y-10);
          c.fillStyle=ink[3];c.fillRect(round(x+dx*sweep),y-10,1,2);
        }
      }
    }
    if(bells){
      // Violet lantern flowers, gold pollen and a nacre rim.
      shape(c,'#442b72',x-8,y+3,x-5,y-8,x,y-11,x+5,y-8,x+8,y+3,x,y+6);
      shape(c,'#9d68da',x-7,y+2,x-4,y-8,x,y-10,x+3,y-7,x+5,y+3);
      shape(c,'#f4ceff',x-5,y+1,x-3,y-7,x,y-9,x-2,y+1);
      oval(c,x,y+3,7,2,'#ffb592');oval(c,x,y+4,3,2,'#fff5bb');
    }else{
      c.fillStyle=fan?'#b9f6ab':'#aaf6ed';c.fillRect(x-1,y-4,3,5);
      c.fillStyle='#fcffe7';c.fillRect(x-1,y-4,2,2);
    }
    buds.push([x,y]);
  }
  stone(c,seed+23);
}

/** Each pose is inked once on a low resolution cel. The peduncle, flukes and
 * trailing flipper are drawn at different phases of the same travelling wave. */
function cetacean(c:Brush,phase:number,calf:boolean,stage:number,seed:number){
  const kick=sin(phase),tail=37+kick*13;
  const rim=calf?'#244771':'#202052',belly=calf?'#ffefd1':'#b0ecf0';
  const dorsal=calf?'#97e0ef':'#5053af';
  c.lineWidth=1.5;c.strokeStyle=rim;c.lineJoin='round';
  // Far flipper, dorsal fin and flukes
  shape(c,rim,112,41,101,61-4*kick,91,65-4*kick,97,53,98,41);
  shape(c,dorsal,109,42,99,60-4*kick,94,62-4*kick,100,45);
  c.save();c.translate(29,tail);c.rotate(.39*cos(phase)-.14);
  shape(c,rim,6,1,-6,-11,-26,-13,-22,-7,-10,-1,-22,7,-25,14,-9,11);
  shape(c,dorsal,5,0,-7,-10,-24,-12,-18,-7,-4,1,-20,8,-22,12,-9,9);
  shape(c,belly,3,-1,-7,-10,-23,-12,-14,-9,-6,-8);
  shape(c,calf?'#6398c1':'#323979',-6,3,-18,8,-22,12,-9,9);
  c.restore();
  if(!calf){
    const d=3*kick;
    shape(c,rim,56,32+d,62,23+d,60,15+d,66,16+d,78,24+d,72,31+d);
    shape(c,dorsal,58,31+d,64,22+d,62,16+d,67,19+d,73,26+d);
    shape(c,'#8bc1ed',63,17+d,67,18+d,74,25+d,69,23+d);
  }
  const back=c.createLinearGradient(0,14,0,52);
  back.addColorStop(0,calf?'#fff9de':'#8fdcef');
  back.addColorStop(.33,dorsal);back.addColorStop(.78,calf?'#5ca7ce':'#322b72');
  back.addColorStop(1,calf?'#abebea':'#765bb6');
  c.beginPath();c.moveTo(21,tail-2);
  c.bezierCurveTo(47,tail+5*kick-2,61,17+4*kick,104,16);
  c.bezierCurveTo(131,14,153,calf?12:21,155,31);
  c.bezierCurveTo(158,39,137,55,102,54);
  c.bezierCurveTo(73,54,49,tail+8*kick+6,21,tail+2);
  c.closePath();c.fillStyle=back;c.fill();c.stroke();
  c.save();c.clip();
  shape(c,calf?'#e5fff7':'#8be4f3',46,28+kick*8,77,17,117,14,149,18,155,30,147,24,124,20,92,20,76,22);
  shape(c,calf?'#feffed':'#d2fdf4',96,17,120,16,145,20,128,18,113,19);
  c.beginPath();c.moveTo(22,tail+1);
  c.bezierCurveTo(74,tail+kick*5+2,91,27,116,37);
  c.lineTo(100,59);c.lineTo(30,58);c.closePath();
  c.fillStyle=calf?'#5c9cc1':'#362b70';c.fill();
  // Refracted light along the moving back
  for(let i=0;i<146;i++){
    const x=round(47+103*noise(seed+31*i)),slope=(x-109)/59;
    const y=round(17+noise(i-seed)*6+slope*slope*(x<109?14+kick*9:9));
    c.fillStyle=i%4?'#cef7ff71':'#faf2d9b1';c.fillRect(x,y,i%3?1:2,1);
  }
  // Throat pleats
  c.beginPath();c.moveTo(21,tail+4);
  c.bezierCurveTo(61,tail+8*kick+5,82,52,109,44);
  c.bezierCurveTo(118,41,134,34,155,32);c.lineTo(156,61);c.lineTo(21,61);
  c.fillStyle=belly;c.fill();
  for(let i=0;i<6;i++){
    c.beginPath();c.moveTo(100+i*4,55);c.quadraticCurveTo(118+i*3,44+i,154,32+i*1.5);
    c.lineWidth=1;c.strokeStyle=calf?'#c69e8c':'#5199be';c.stroke();
  }
  c.beginPath();c.moveTo(118,42);c.quadraticCurveTo(143,31,156,32);c.strokeStyle=rim;c.lineWidth=1.5;c.stroke();
  c.restore();
  shape(c,calf?'#5f87be':'#383679',112,34,118,30,128,31,123,37,116,38);
  c.fillStyle=rim;c.fillRect(117,33,5,4);
  c.fillStyle='#75e7f5';c.fillRect(116,36,3,1);
  c.fillStyle='#fff9bd';c.fillRect(120,33,2,2);
  const fin=64+sin(phase-.84)*4;
  shape(c,rim,105,42,99,52,88,fin-3,75,fin+1,67,fin+2,80,fin-10,89,43);
  shape(c,dorsal,102,42,96,53,81,fin-2,72,fin,82,fin-10,92,43);
  shape(c,calf?'#cef9f3':'#78a0e3',95,44,89,50,78,fin-4,86,fin-7,96,51);
  shape(c,belly,99,48,96,53,81,fin-2,72,fin,91,54);
  for(let i=0;i<12+stage*4;i++){
    const x=round(62+72*noise(seed+i)),y=round(25+10*noise(seed-i)+max(0,78-x)*.23);
    if(x>113&&x<125&&y>30)continue;
    c.fillStyle=i%3?'#a4eafa':'#fff3ab';
    c.fillRect(x,y,i%5?1:2,1);
  }
  if(!calf){
    const nodes:Point[]=[[66,31],[76,32],[85,26],[92,32],[101,29],[107,23],[112,28]];
    c.strokeStyle='#ffd681af';c.lineWidth=.8;c.beginPath();
    for(let i=0;i<2+stage;i++)c.lineTo(...nodes[i]);
    c.stroke();
    for(let i=0;i<2+stage;i++)star(c,...nodes[i],1,'#ffdc83');
  }else star(c,104,28,2,'#ffda81');
}

function shoalFish(c:Brush,phase:number){
  const end=6+2*sin(phase);
  shape(c,'#134b72',0,end-5,9,5,12,3,21,3,25,6,21,10,13,11,8,8,0,end+5,2,end);
  shape(c,'#f7994a',1,end-4,8,6,1,end+4,3,end);
  shape(c,'#ffb935',6,7,12,4,21,4,24,6,19,8,10,8);
  shape(c,'#ffef8f',11,4,11,1,18,3,21,4,17,5);
  shape(c,'#effddf',9,8,22,7,19,9,13,10);
  c.fillStyle='#1f3965';c.fillRect(19,5,2,2);
  c.fillStyle='#3bd8c3';c.fillRect(9,7,7,1);
}

/** Keep points of light in two coherent currents with quiet space between. */
function bioluminescence(c:Brush,w:number,h:number,look:ReefLook,time:number,night:number,light:boolean){
  const u=max(1,round(min(w,h)/404)),n=(light?7:14)*look.glow+8;
  const seed=noise(look.seed);
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<n;i++){
    const q=unit(i*.618+time*.012+seed);
    const t=time*.72+i*2.41;
    const x=w*(i%2?q:1-q),y=h*((i%2?.69:.31)+.059*sin(tau*q+seed*4)+.028*sin(15*q+t*.2)+.013*sin(t));
    const shimmer=(.5+.5*cos(t))**2;
    c.globalAlpha=(.39+.30*night)*(.24+shimmer);
    if(i%5===0)star(c,x,y,u,i%3?'#5bffed':'#6fc9ff');
    else{
      c.fillStyle=i%3?'#3edbdd':'#67b6ff';
      c.fillRect(round(x),round(y),u,u);
    }
    if(i%3===0&&!light){
      const side=i%2?-1:1;
      c.globalAlpha*=.56;c.fillStyle='#66ffee';
      c.fillRect(round(x+side*3*u),round(y-u),2*u,u);
      c.fillRect(round(x+side*7*u),round(y+u),u,u);
      c.globalAlpha*=.23;c.fillStyle='#35f8e7';
      c.fillRect(round(x-4*u),round(y-2*u),9*u,5*u);
      c.fillRect(round(x-2*u),round(y-3*u),5*u,7*u);
    }
  }
  c.restore();
}

/** Fit between the real ornaments and rock cutouts rather than covering a
 * user's carefully positioned lighthouse or moving it to make room. */
function mooring(w:number,h:number,theme:string,items:Rect[],left:boolean,seed:number){
  let best=Infinity;
  const point={x:0,y:0};
  const inset=.235+.109*smooth((w/h-1.88)/1.62);
  const base=(left?inset:1-inset)+.06*(noise(seed)-.5);
  const radius=min(.09*w,.097*h);
  for(let i=-8;i<=8;i++){
    const x=base+.014*i;
    const foot=min(left?.933:.963,frontEdge(theme,w/h,x)+.021);
    const y=max(.725,foot)*h;
    let cost=Math.abs(i)*.70+max(0,.81-foot)*82;
    for(const item of items){
      const overlap=min(x*w+radius,item.x+item.width)-max(x*w-radius,item.x);
      const depth=min(y,item.y+item.height)-max(y-radius*1.96,item.y);
      if(overlap>0&&depth>0)cost+=overlap*depth*25/(radius*radius);
    }
    if(cost<best){best=cost;point.x=x*w;point.y=y;}
  }
  return point;
}

/** No extra RAF, timers, network, log or simulation actors. All cels are local
 * to one tank. Inactive looks (and replay mode) need no offscreen surfaces. */
export function createLivingReef(doc:Document,theme:string,ornaments:(w:number,h:number)=>Rect[]){
  const cache=new Map<string,HTMLCanvasElement>();
  const painted=new Set<string>();
  let last:ReefLook|undefined,w=0,h=0,t=0,light=false;
  let started=0;
  let left:Point[] = [],right:Point[] = [];
  let dirty=true,layoutKey:unknown;
  let roots=[{x:0,y:0},{x:0,y:0}];
  function clear(){
    for(const sheet of cache.values())sheet.width=sheet.height=0;
    cache.clear();painted.clear();left=[];right=[];last=undefined;
  }
  function cel(id:string,width:number,height:number,paint:(c:Brush)=>void){
    let sheet=cache.get(id);
    if(!sheet){
      sheet=doc.createElement('canvas');sheet.width=width;sheet.height=height;
      const c=sheet.getContext('2d');
      if(!c)return;
      paint(c);cache.set(id,sheet);
    }
    return sheet;
  }
  // Small strips avoid a separate browser drawing surface per pose. Odd and
  // even poses live on different strips so low-power mode needs half the space.
  function pose(kind:string,frame:number,slots:number,width:number,height:number,paint:(b:Brush)=>void){
    const id=kind+(frame%2)+'-'+Math.floor(frame/(slots*2));
    const offset=(Math.floor(frame/2)%slots)*width;
    const strip=cel(id,width*slots,height,()=>{});
    if(!strip)return;
    const key=kind+frame;
    if(!painted.has(key)){
      const b=strip.getContext('2d');
      if(!b)return;
      b.save();b.translate(offset,0);b.beginPath();b.rect(0,0,width,height);b.clip();
      paint(b);b.restore();painted.add(key);
    }
    return {strip,offset};
  }
  function whale(c:Brush,look:ReefLook,calf:boolean){
    const stage=calf?look.returning:look.whale;
    const q0=noise(look.seed+(calf?13:29));
    // Turn around beyond the visible glass. On its approach the returning
    // calf comes down from the school in the distance to swim in clear water.
    const panoramic=smooth((w/h-1.9)/1.6);
    const travel=t/(calf?31:43)+(calf?.259+.113*panoramic:.383)+q0*.037;
    const q=unit(travel);
    const direction=Math.floor(travel)%2===0?(calf?-1:1):(calf?1:-1);
    const px=q*1.48-.24;
    const approach=calf?smooth((q-.12)*2.55):1;
    const x=w*(direction>0?px:1-px);
    const y=h*((calf?.257+.1*approach:.178)+.034*sin(tau*q+q0)+.018*sin(t*1.23+q0));
    const width=min(w*.40,h*(calf?.13+.017*stage:.254+.04*stage))*(.50+.50*approach)*(1+panoramic*(calf?.32:.16));
    if(x<-.5*width||x>w+.5*width)return;
    // Reuse every other cel in economical mode. At full speed the tips of
    // the adult flukes move about one sprite pixel between neighbouring poses.
    const frames=calf?36:64,stride=light?2:1;
    const frame=(stride*round(unit((calf?.39:.269)*t+q0)*frames/stride))%frames;
    const sprite=pose(calf?'calf':'whale',frame,calf?6:8,160,76,b=>cetacean(b,tau*frame/frames,calf,stage,look.seed));
    if(!sprite)return;
    c.save();c.translate(round(x),round(y));c.scale(direction,1);
    c.rotate(.108*cos(tau*q+q0)+.057*cos(t*1.23+q0));
    c.globalAlpha=calf?.43+.49*approach:.92;
    c.drawImage(sprite.strip,sprite.offset,0,160,76,-width/2,-width*.222,width,width*76/160);
    const u=max(1,round(width/166));
    for(let i=0;i<(light?3:7);i++){
      const drift=unit(t*.39+i*.369);
      c.globalAlpha=(1-drift)*.80;
      const px=-(.45+drift*.29)*width,py=width*(.073*sin(i*5+t*.34)-.092*drift);
      if(i%3===0)star(c,px,py,u,calf?'#ffe2a4':'#a8e7ff');
      else{c.fillStyle='#caf6ff';c.fillRect(round(px),round(py),u,u);}
    }
    c.restore();
  }
  function fleet(c:Brush,look:ReefLook){
    const q0=noise(look.seed+18);
    const panoramic=smooth((w/h-1.9)/1.6);
    const size=min(w*.066,h*.046*(1+panoramic*.61));
    for(let i=look.fleet*2;i>=0;i--){
      const row=Math.ceil(i/2);
      // Followers travel the same track, delayed by rank, with alternating banks.
      const q=unit((t-row*.56)/(24+panoramic*9)+.556+q0*.06);
      const px=1.56*q-.28,side=i%2?1:-1;
      const y=h*(.738-.169*panoramic+.058*sin(tau*q+q0)+.023*sin(16*q+q0));
      const x=px*w-row*.63*size;
      if(x<-size||x>w+size)continue;
      const count=light?6:12;
      const frame=round(unit(1.49*t-i*.18)*count)%count*(12/count);
      const fish=pose('fleet',frame,6,26,14,b=>shoalFish(b,tau*frame/12));
      if(!fish)continue;
      const width=size*(1.17-row*.049);
      c.save();
      c.translate(round(x),round(y+size*(side*row*.48+.115*sin(t*2.41-i))));
      c.rotate((.32*cos(tau*q+q0)+.31*cos(16*q+q0))*min(1,h/w));
      c.globalAlpha=1-.054*row;
      c.drawImage(fish.strip,fish.offset,0,26,14,-width/2,-width*.27,width,width*14/26);
      c.restore();
    }
  }
  function plant(c:Brush,look:ReefLook,coral:boolean){
    const level=coral?look.coral:look.garden;
    const buds=coral?left:right;
    const sprite=cel(coral?'coral':'garden',150,146,b=>coral?staghorn(b,level,look.seed,buds):garden(b,look,buds));
    if(!sprite)return;
    const {x,y}=roots[coral?0:1];
    const scale=1+.31*smooth((w/h-2)/1.6);
    const width=min(w*.32,h*(.175+level*.023)*scale)*(coral?1:.88);
    const sway=sin(t*.86+noise(look.seed)*tau)*(coral?.009:.043);
    c.save();contact(c,x,y,width*.55,width*.017,.33);
    c.translate(round(x),round(y));c.transform(1,0,sway,1,0,0);
    c.drawImage(sprite,-width*.5,-width*140/150,width,width*146/150);
    c.globalCompositeOperation='lighter';
    for(let i=0;i<buds.length;i+=light?5:2){
      const lum=.5+.5*sin(t*1.68+2.385*i);
      if(lum<.57)continue;
      const [ux,uy]=buds[i];
      c.globalAlpha=lum**4*.61;
      star(c,(ux-75)*width/150,(uy-140)*width/150,max(1,round(width/147)),coral?'#ffb344':'#95fced');
    }
    c.restore();
  }
  return {
    back(c:Brush,width:number,height:number,look:ReefLook|undefined,time:number,night:number,economical:boolean){
      if(!look){if(last)clear();return;}
      // A newly visible visitor should already be in frame even when the
      // aquarium's shared clock has been running before a history scrub.
      if(last?.seed!==look.seed||(!last.whale&&look.whale)||(!last.fleet&&look.fleet)||
        (!last.returning&&look.returning)||time<started)started=time;
      if(last?.seed!==look.seed||last.coral!==look.coral||last.garden!==look.garden||
        last.flora!==look.flora||last.whale!==look.whale||last.returning!==look.returning){
        clear();last={...look};dirty=true;
      }
      last.fleet=look.fleet;
      if(w!==width||h!==height)dirty=true;
      w=width;h=height;t=time-started;light=economical;
      if(look.glow)bioluminescence(c,w,h,look,time,night,light);
      if(look.returning)whale(c,look,true);
      if(look.whale)whale(c,look,false);
    },
    school(c:Brush){
      if(last?.fleet)fleet(c,last);
    },
    roots(c:Brush,layout:unknown){
      if(!last||(!last.coral&&!last.garden))return;
      if(dirty||layout!==layoutKey){
        const items=ornaments(w,h);
        roots=[mooring(w,h,theme,items,true,last.seed),mooring(w,h,theme,items,false,last.seed+38)];
        dirty=false;layoutKey=layout;
      }
      if(last.coral)plant(c,last,true);
      if(last.garden)plant(c,last,false);
    },
    dispose:clear,
  };
}

/** A bond leaves a discreet glint by the tail. Only a nearby food ripple
 * elicits the ascending bubbles and heart. No new hit areas or motion forces. */
export function drawFriend(c:Brush,level:number,x:number,y:number,width:number,facing:number,phase:number,
  w:number,h:number,food:{x:number;y:number;age:number},still:boolean){
  const u=max(1,round(min(w,h)/550));
  const tail=x-(facing||1)*width*.54;
  const top=y-min(width*.27,h*.058);
  c.save();
  for(let i=0;i<=level;i++){
    const lum=still?.78:.68+.24*sin(phase*.43-i*1.6);
    c.globalAlpha=lum;
    const px=round(tail-(facing||1)*i*4*u),py=round(top+u*(sin(i*2.4)*3+lum*3));
    if(i===0)star(c,px,py,u,level>1?'#ffca77':'#a3ffff');
    else{c.fillStyle=level===3?'#ffe7a6':'#adfff6';c.fillRect(px,py,u,u);}
  }
  const age=food.age;
  if(!still&&age<2.8){
    const range=min(w,h)*.139+width*.42;
    const proximity=smooth((range-Math.hypot(x-food.x*w,y-food.y*h))/(range*.22));
    if(!proximity){c.restore();return;}
    const pixel=max(u,round(min(w,h)/320));
    const px=round(x+(facing||1)*width*.24),py=round(top-9*pixel-age*h*.029);
    c.globalAlpha=proximity*smooth(age*5)*smooth(2.8-age);
    if(level>0){
      c.fillStyle='#462b57';
      c.fillRect(px-4*pixel,py-3*pixel,3*pixel,4*pixel);
      c.fillRect(px,py-3*pixel,3*pixel,4*pixel);
      c.fillRect(px-5*pixel,py-2*pixel,9*pixel,3*pixel);
      for(let i=1;i<=4;i++)c.fillRect(px-(5-i)*pixel,py+i*pixel,(9-i*2)*pixel,pixel);
      c.fillStyle=level===3?'#ffa45c':'#ff758f';
      c.fillRect(px-3*pixel,py-2*pixel,2*pixel,2*pixel);c.fillRect(px,py-2*pixel,2*pixel,2*pixel);
      c.fillRect(px-4*pixel,py-pixel,7*pixel,2*pixel);
      for(let i=1;i<=3;i++)c.fillRect(px-(4-i)*pixel,py+i*pixel,(7-i*2)*pixel,pixel);
      c.fillStyle='#fffad3';c.fillRect(px-3*pixel,py-pixel,pixel,pixel);
    }
    for(let i=0;i<2+level;i++){
      const bx=round(px+pixel*(i%2?1:-1)*(6+sin(i*2.6+age*3))),by=round(py+pixel*(6-i*3));
      if(i===4)star(c,bx,by,u,'#ffeca3');
      else{
        c.fillStyle='#7dd7ed';c.fillRect(bx,by,2*u,2*u);
        c.fillStyle='#fdfde7';c.fillRect(bx,by,u,u);
      }
    }
  }
  c.restore();
}
