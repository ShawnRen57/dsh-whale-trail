import {ink,type PixelPainter,type Point} from './painter.ts';

type Mark=[length:number,wing:number,height?:number];
const outline=ink('382b53'),wine=ink('563c6b'),plum=ink('765383'),iris=ink('956d9a'),
  lilac=ink('b798b3'),rose=ink('d7acac'),silk=ink('e6bfac'),pearl=ink('ffe7c6'),eye=ink('26223b');
export function drawManta(p:PixelPainter,phase:number,side:number) {
  const front=Math.sqrt(1-side*side);
  const point=([x,z,h=0]:Mark):Point=>{
    const wing=Math.min(1,Math.abs(z)/40);
    const lift=wing*(.45+wing*.55)*(12*Math.sin(phase-.85*wing)+2.3*Math.sin(2*phase-1.1*wing));
    return [x*side+z*(front*.86+side*.28) + Math.abs(z)*.05*Math.cos(phase)*side,
      z*.48*side - x*.16*front - h - lift];
  };
  const patch=(c:number,m:Mark[])=>p.shape(m.map(point),c);
  const line=(c:number,m:Mark[])=>p.line(m.map(point),c);
  // Unbroken whip and a little triangular dorsal fin at its root.
  const tail:Mark[]=Array.from({length:12},(_,i)=>{
    const t=i/11;return [-8-45*t,-1+3*t*t*Math.sin(phase*.5)+2*t*Math.sin(phase-t*3),-2+3*t*Math.sin(phase*.5-t*2.7)];
  });
  line(outline,tail);line(plum,tail.slice(0,5).map(([x,z,h])=>[x,z,(h??0)+1]));
  for (const hand of [-1,1]){
    const wing=(v:Mark[]):Mark[]=>v.map(([x,z,h])=>[x,hand*z,h]);
    // Sweep along the leading edge; the trailing edge fans out in successive strokes.
    patch(outline,wing([[16,4,2],[16,8,3],[13,15,4],[10,21,4],[5,28,3],[-1,34,2],[-7,38,1],[-15,42,0],[-13,37,-1],[-12,30,-1],[-13,24,-2],[-14,18,-2],[-17,12,-2],[-19,9,-1],[-16,7,-1],[-11,7,0],[-5,4,0]]));
    patch(hand<0?plum:iris,wing([[15,5,2],[14,9,3],[12,15,4],[8,22,4],[3,28,3],[-2,34,2],[-12,39,1],[-11,34,0],[-11,27,-1],[-12,22,-1],[-13,17,-1],[-17,11,-1],[-16,9,0],[-9,8,0],[-3,4,0]]));
    patch(hand<0?wine:plum,wing([[9,8,4],[10,12,4],[5,18,4],[1,22,3],[-3,25,3],[-7,31,1],[-10,35,1],[-10,27,0],[-10,21,0],[-13,16,0],[-15,12,0],[-6,11,3]]));
    patch(lilac,wing([[13,8,4],[14,10,4],[11,15,4],[5,23,4],[3,23,4],[7,15,5]]));
    patch(rose,wing([[15,6,4],[15,9,4],[10,13,5],[8,15,5],[7,14,5],[9,9,5],[6,9,5],[5,7,5],[9,7,5]]));
    for (let i=0;i<4;i++) {
      const s=i*3;line(hand<0?wine:plum,wing([[1+s*.45,13+s,3],[-3,17+s,2],[-9-s*.1,20+s,1]]));
    }
    line(silk,wing([[9,19,4],[5,25,3],[1,30,3]]));
    line(lilac,wing([[-4,33,3],[-8,36,2],[-12,38,1]]));
  }
  // Dorsal body, with two curling cephalic lobes and a shallow mouth between them.
  patch(outline,[[-17,0,0],[-11,-4,1],[-7,-7,3],[4,-9,5],[12,-8,7],[20,-5,5],[23,0,3],[19,5,2],[14,9,2],[5,9,2],[-5,6,1],[-13,3,0]]);
  patch(plum,[[-14,0,1],[-7,-5,3],[5,-8,5],[13,-7,7],[19,-4,5],[21,0,3],[18,5,3],[13,8,3],[5,7,3],[-6,4,1]]);
  patch(iris,[[-8,-2,3],[-3,-5,5],[6,-7,6],[13,-6,8],[17,-3,6],[14,-1,7],[7,0,6],[-2,0,4]]);
  line(lilac,[[-4,-3,4],[4,-5,6],[9,-6,7]]);
  patch(rose,[[-10,0,2],[-6,-1,3],[0,0,4],[7,3,5],[12,4,6],[14,6,4],[8,6,4],[2,3,4],[-4,1,3]]);
  patch(outline,[[-12,0,1],[-14,-1,5],[-13,-1,7],[-10,0,5],[-8,0,2]]);
  patch(lilac,[[-12,0,2],[-13,-1,5],[-11,-1,4],[-10,0,2]]);
  for(const hand of [-1,1]){
    const s=hand;const curl=Math.sin(phase-.5*s);
    patch(outline,[[14,4*s,4],[17,8*s,5],[22,8*s,6],[27,9*s,8+curl],[26,7*s,4],[24,6*s,2],[19,5*s,2],[17,4*s,2]]);
    patch(silk,[[17,5*s,4],[19,7*s,5],[23,7*s,6],[25,8*s,7+curl],[23,6*s,3],[20,6*s,3]]);
    const [x,y]=point([14,7*s,6]);p.dot(x,y,eye);p.dot(x+1,y,pearl);
  }
  line(rose,[[19,-4,4],[21,0,3],[19,4,3]]);
  // Pale shoulder constellations and fine wing rays move with the membrane.
  for(const hand of [-1,1])for(const [x,z] of [[-2,16],[-5,19],[-4,22],[-8,26],[4,12]]){
    const [px,py]=point([x,z*hand,3]);p.dot(px,py,lilac);
  }
  // Three isolated flecks on the dorsal saddle keep the two flanks asymmetric.
  for (const mark of [[1,4,5],[4,4,5],[6,5,5],[-2,-8,4],[1,-10,5]] as Mark[]) {
    const [x,y]=point(mark);p.dot(x,y,silk);
  }
}
