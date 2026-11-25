import {PLACEMENTS,type Placement} from './placements.ts';
export {PLACEMENTS};
export interface OceanEntity {key:string;id:string;fixed:boolean;agile:boolean;width:number;depth:number;x:number;y:number;vx:number;vy:number;facing:number;angle:number;phase:number;index:number;placement:Placement;}
export interface FishTarget {x:number;y:number;at:number;keys:string[];}
export interface OceanState {entities:OceanEntity[];seconds:number;target?:FishTarget;}
const TAU=Math.PI*2,clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const smooth=(a:number,b:number,x:number)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k);};
/** A continuous boundary along the illustrated ledges keeps large swimmers on their paths. */
export function waterLeft(y: number): number {
 return .34 - .11 * smooth(.23, .35, y) - .04 * smooth(.43, .53, y) + .06 * smooth(.63, .75, y);
}
export function oceanRoute(p:Placement,t:number,index=0):{x:number;y:number} {
 if(p.fixed)return{x:p.route[0]!*1600,y:p.route[1]!*1000};
 const[cx,cy,rx,ry,period,phase]=p.route as [number,number,number,number,number,number],q=(t-index*.4)*TAU/period+phase;
 let x=cx+rx*Math.cos(q),y=cy+ry*Math.sin(q)+ry*.17*Math.sin(2*q+phase);
 if(['jellyfish','seahorse','moonfish','ribbon'].includes(p.rig)){x=cx+rx*Math.sin(q*.7);y=cy+ry*Math.sin(q);}
 if(p.rig==='jellyfish')y+=.004*Math.cos(t*TAU/3.1);
 if(p.rig==='squid'){x=cx+rx*Math.sin(q);y=cy+ry*Math.sin(q+.3)+.004*Math.sin(t*2);}
 x+=index*.017;y+=index*.023;y=clamp(y,.14,.79);
 x=clamp(x,waterLeft(y)+p.width/1600*.42,.965-p.width/1600*.42);
 return{x:x*1600,y:y*1000};
}
export function createOcean(selected:readonly string[],density=24):OceanState {
 const allowed=new Set(selected),entities:OceanEntity[]=[];
 for(const p of PLACEMENTS){if(!allowed.has(p.id))continue;const count=1+(p.agile?Math.min(2,Math.floor(clamp(density,1,100)/45)):0);
  for(let i=0;i<count;i++){const point=oceanRoute(p,0,i),next=oceanRoute(p,.05,i);entities.push({key:`${p.id}:${i}`,id:p.id,fixed:p.fixed,agile:p.agile,width:p.width*(i?.75:1),depth:p.depth-(i?.07:0),x:point.x,y:point.y,vx:(next.x-point.x)/.05,vy:(next.y-point.y)/.05,facing:next.x>=point.x?1:-1,angle:0,phase:i*.31,index:i,placement:p});}
 }
 return{entities,seconds:0};
}
export function attractFish(s:OceanState,x:number,y:number):void {
 if(!Number.isFinite(x)||!Number.isFinite(y))return;const yy=clamp(y,.15,.79),xx=clamp(x,waterLeft(yy)+.03,.92),px=xx*1600,py=yy*1000;
 const keys=s.entities.filter(e=>e.agile&&Math.hypot(e.x-px,e.y-py)<750).sort((a,b)=>Math.hypot(a.x-px,a.y-py)-Math.hypot(b.x-px,b.y-py)).slice(0,8).map(e=>e.key);
 if(keys.length)s.target={x:px,y:py,at:s.seconds,keys};
}
export function advanceOcean(s:OceanState,dtMs:number):void {
 const dt=clamp(Number.isFinite(dtMs)?dtMs:0,0,100)/1000;s.seconds+=dt;const target=s.target,age=target?s.seconds-target.at:100,influence=smooth(0,.7,age)*(1-smooth(5.5,10,age));
 for(const e of s.entities){if(e.fixed)continue;const base=oceanRoute(e.placement,s.seconds,e.index);let gx=base.x,gy=base.y;const rank=target?.keys.indexOf(e.key)??-1,feeding=rank>=0&&influence>0;
  if(feeding&&target){const a=rank*2.39996+Math.sin(s.seconds*.3+rank)*.13,r=35+rank%3*24;gx=gx*(1-influence)+(target.x+Math.cos(a)*r)*influence;gy=gy*(1-influence)+(target.y+Math.sin(a)*r*.72)*influence;}
  const dx=gx-e.x,dy=gy-e.y,distance=Math.hypot(dx,dy),max=feeding?175:e.agile?100:50,k=Math.min(feeding?2:1.2,max/Math.max(1,distance));let vx=dx*k,vy=dy*k;
  for(const other of s.entities){if(other===e||other.fixed)continue;const xx=e.x-other.x,yy=e.y-other.y,minX=(e.width+other.width)*.43,minY=Math.max(24,(e.width+other.width)*.17),nx=xx/minX,ny=yy/minY,d=Math.hypot(nx,ny);if(d>0&&d<1.1){const push=(1-d/1.1)*58;vx+=nx/d*push;vy+=ny/d*push;}}
  const drag=1-Math.exp(-dt*2.4);e.vx+=(vx-e.vx)*drag;e.vy+=(vy-e.vy)*drag;e.x+=e.vx*dt;e.y+=e.vy*dt;e.y=clamp(e.y,125,810);e.x=clamp(e.x,waterLeft(e.y/1000)*1600+e.width*.34,1550-e.width*.34);
  const direction=e.vx<-.5?-1:e.vx>.5?1:e.facing;e.facing+=(direction-e.facing)*(1-Math.exp(-dt*4));const pitch=Math.atan2(e.vy,Math.max(12,Math.abs(e.vx)))*(e.facing<0?-1:1),limit=['jellyfish','seahorse','ribbon'].includes(e.placement.rig)?.10:.3;e.angle+=(clamp(pitch,-limit,limit)-e.angle)*(1-Math.exp(-dt*2));
 }
 if(target&&age>=10)s.target=undefined;
}
export function atlasFrame(seconds:number,period:number,phase=0,reduced=false):number {return reduced?0:Math.floor((Math.max(0,seconds)/Math.max(.2,period)+phase)*6)%6;}
