import {ink, type PixelPainter, type Point} from './painter.ts';

// Each contour is drawn in profile and in frontal view. The intermediate drawings
// share landmarks, so the chin, eyes and flippers travel around the animal on a turn.
type Mark = [x: number, y: number, frontX: number, frontY?: number];
const deep=ink('1c3659'), shadow=ink('344e82'), violet=ink('486293'), back=ink('567cb3'),
  blue=ink('689bcc'), glint=ink('a1cbdc'), mist=ink('c9e8e7'), cream=ink('ffddbc'),
  belly=ink('b8cdd4'), cold=ink('819bb1'), darkEye=ink('172b49'), gold=ink('f3bc86');
export function drawWhale(p:PixelPainter, phase:number, side:number) {
  const front=Math.sqrt(1-side*side);
  const point=([x,y,fx,fy=y]:Mark):Point=>{
    const tail = Math.max(0,(-x-6)/52);
    const lift = tail*tail*(6.2*Math.sin(phase-1.1*tail)+1.7*Math.sin(phase*2-2*tail));
    return [x*side+fx*front, y*side+fy*(1-side)+lift];
  };
  const patch=(color:number,v:Mark[])=>p.shape(v.map(point),color);
  const line=(color:number,v:Mark[])=>p.line(v.map(point),color);
  // A shared hinge carries both flukes with the caudal stock. The far lobe breaks
  // upward and the nearer lobe sweeps behind and down, leaving the notch open to water.
  const root = -49, hinge = point([root,1,0])[1], pitch = Math.cos(phase-.72);
  const fluke=(color:number, marks:Mark[]) => p.shape(marks.map(([x,y,z,fy=y]):Point=>[
    x*side+(z-16*side)*front, hinge+y*side+fy*(1-side)+(x-root)*(.14*pitch),
  ]),color);
  fluke(deep,[[-46,1,0],[-49,-1,1],[-50,-4,4],[-53,-8,8],[-57,-11,13],[-61,-13,17],[-60,-9,15],[-59,-5,12],[-56,-2,8],[-54,0,5],[-50,2,2]]);
  fluke(back,[[-49,0,1],[-51,-4,4],[-54,-7,8],[-59,-11,15],[-58,-7,12],[-56,-4,9],[-53,-1,5]]);
  fluke(deep,[[-47,0,1],[-50,1,-2],[-54,3,-5],[-60,5,-10],[-65,5,-15],[-67,6,-18],[-64,8,-15],[-60,9,-12],[-56,8,-9],[-52,6,-5],[-49,4,-2],[-46,2,0]]);
  fluke(violet,[[-49,2,-1],[-54,4,-5],[-60,6,-10],[-65,6,-16],[-61,8,-13],[-56,7,-8],[-52,5,-4]]);
  line(shadow,[[-52,1,-1],[-48,1,0],[-43,1,0]]);
  // Far pectoral fin and the small swept dorsal fin.
  const fin=Math.sin(phase-.8);
  patch(shadow,[[23,5,10],[24,8,14],[17,15,22],[7,20+fin*2,29],[9,15,25],[15,8,18]]);
  patch(deep,[[-28,-3,0],[-23,-8,1],[-24,-12,-1],[-20,-11,1],[-17,-8,2],[-11,-7,2]]);
  patch(blue,[[-24,-6,0],[-22,-9,0],[-22,-11,-1],[-18,-9,1],[-16,-7,1]]);
  patch(deep,[[-52,0,-17,-4],[-42,-2,-17,-7],[-33,-5,-15,-10],[-23,-8,-13,-12],[-14,-11,-8,-14],[-1,-13,-2,-15],[14,-14,3,-15],[30,-13,8,-14],[44,-11,12,-12],[54,-9,15,-10],[60,-7,17,-7],[64,-4,18,-4],[65,-1,19,-1],[63,3,18,4],[57,6,16,7],[43,12,12,11],[27,15,6,13],[10,15,0,13],[-5,12,-8,12],[-19,8,-13,9],[-32,5,-16,6],[-43,4,-17,3],[-52,3,-18,0]]);
  patch(shadow,[[-50,1,-16,-4],[-34,-3,-14,-9],[-17,-9,-9,-12],[0,-12,-2,-14],[15,-13,3,-14],[31,-12,8,-13],[51,-8,14,-9],[59,-6,16,-6],[63,-3,17,-3],[63,0,17,0],[54,4,15,5],[41,9,11,10],[22,12,4,11],[6,12,-3,11],[-14,7,-12,8],[-34,3,-15,5],[-49,2,-16,1]]);
  patch(back,[[-45,0,-15,-5],[-32,-4,-13,-9],[-16,-9,-8,-12],[-1,-12,-2,-14],[13,-13,3,-14],[31,-12,8,-13],[44,-10,11,-11],[56,-7,15,-7],[62,-4,16,-4],[62,-2,16,-2],[56,-1,13,0],[51,-1,10,1],[43,2,5,3],[36,4,-1,3],[28,5,-5,4],[19,6,-8,4],[6,6,-11,4],[-8,4,-13,1],[-24,1,-14,-3]]);
  patch(blue,[[-31,-4,-14,-8],[-17,-9,-9,-12],[-3,-11,-3,-13],[14,-12,3,-13],[29,-11,7,-12],[37,-10,10,-11],[33,-9,8,-9],[16,-9,4,-9],[7,-8,0,-9],[1,-8,-2,-9],[-7,-6,-6,-8],[-20,-4,-11,-6]]);
  patch(glint,[[-17,-8,-8,-11],[-5,-11,-3,-13],[8,-12,1,-13],[17,-12,4,-13],[16,-11,4,-12],[1,-10,-2,-12],[-8,-8,-5,-10]]);
  patch(belly,[[-39,3,-15,2],[-24,4,-13,4],[-9,6,-9,6],[4,8,-6,7],[18,9,-3,7],[31,8,1,6],[40,6,4,5],[50,3,9,3],[57,2,15,2],[62,0,17,1],[61,3,17,4],[54,6,14,7],[40,11,10,10],[26,14,5,12],[12,14,0,12],[-3,11,-7,11],[-18,7,-12,8],[-32,4,-15,5]]);
  patch(cream,[[8,12,-4,10],[19,12,1,11],[30,11,5,10],[43,8,11,8],[54,5,15,6],[45,9,12,9],[30,13,6,12],[17,14,1,12],[10,13,-2,11]]);
  // Throat pleats follow the jaw and converge towards the cheek.
  for (let i=0;i<3;i++) {
    const y=i*1.4;
    line(cold,[[17+i*3,9+y,-4+i,7+y],[26+i*3,9.2+y,2+i,6+y],[37+i*2,7.1+y,7+i,4+y],[49+i,3.6+y*.6,12+i,2+y]]);
  }
  line(deep,[[26,6,-12,1],[29,5,-11,2],[34,5,-6,3],[40,4,0,3],[47,2,7,2],[55,1,13,1],[61,-1,17,0]]);
  line(mist,[[49,0,8,1],[55,-1,13,0],[61,-2,16,-1]]);
  // Mottled shoulder patches, in small groups rather than uniform noise.
  const speckles:Mark[]=[[-19,-2,-13,-6],[-15,-3,-11,-6],[-8,-4,-8,-8],[-6,-2,-9,-5],[0,-5,-6,-8],[4,-6,-4,-8],[6,-3,-6,-6],[11,-4,-4,-6],[17,-6,-3,-8],[22,-5,-3,-7],[26,-7,0,-9],[34,-6,4,-7],[40,-7,7,-8],[46,-5,8,-7],[50,-5,11,-6]];
  speckles.forEach((mark,i)=>{const [x,y]=point(mark);p.dot(x,y,i%4===0?glint:blue);if(i%3===0)p.dot(x+1,y,blue);});
  // Paired blowholes sit behind the splash ridge; broken flints suggest blue-whale skin.
  line(shadow,[[37,-10,6,-11],[39,-10,8,-11]]);
  line(blue,[[38,-11,7,-12],[40,-11,9,-12]]);
  for(const m of [[-27,-1,-14,-4],[-25,-2,-13,-5],[-12,0,-12,-3],[2,1,-8,-2],[12,-1,-6,-3],[18,0,-5,-2],[34,-4,1,-5],[44,-3,7,-4]] as Mark[]){
    const [x,y]=point(m);p.dot(x,y,blue);p.dot(x+1,y,back);
  }
  line(shadow,[[15,-12,-2,-14],[19,-12,0,-14],[22,-11,1,-13]]);
  // Near flipper sweeps aft as the animal pushes. The tip lags the shoulder.
  const paddle = Math.sin(phase-1.2);
  patch(deep,[[15,6,-11,5],[18,7,-12,6],[15,11,-17,9],[8,16+fin,-21,12],[0,21+2*paddle,-27,15+2*paddle],[-5,22+3*paddle,-31,15+3*paddle],[-3,18+paddle,-28,13+paddle],[4,12,-20,8],[9,8,-15,6]]);
  patch(violet,[[14,7,-11,6],[16,8,-13,7],[12,12,-17,9],[3,18+paddle,-25,13+paddle],[-3,20+2*paddle,-29,14+2*paddle],[2,15,-23,10],[9,9,-16,7]]);
  line(blue,[[11,8,-14,6],[7,11,-18,7],[2,15,-23,10],[-1,18+paddle,-26,12+paddle]]);
  const eye=(x:number,y:number)=>{p.line([[x-1,y],[x+1,y]],darkEye);p.dot(x,y+1,darkEye);p.dot(x,y-1,gold);p.dot(x+1,y-1,mist);};
  const [ex,ey]=point([29,2,-13,-1]); eye(ex,ey);
  if (side<.30) { const [x,y]=point([34,1,13,-1]);eye(x,y); }
}
