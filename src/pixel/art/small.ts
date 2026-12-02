import {ink,type PixelPainter,type Point} from './painter.ts';

const edge=ink('7a5e9f'),grape=ink('a17bb7'),lilac=ink('c897ce'),petal=ink('edbadc'),light=ink('f9e3e3'),
  mint=ink('c7eee4'),aqua=ink('83cbd5'),veil=ink('b38ac9',206),mist=ink('e5c8e4',215);
export function drawJelly(p:PixelPainter,phase:number) {
  const pulse=(1+Math.sin(phase))*.5, squeeze=pulse*pulse;
  const w=18.2-3.8*squeeze,h=11+3*squeeze;
  const y0=-3.8-1.7*squeeze;
  // Fine marginal tentacles arc out during recovery; they react after the bell.
  for(let i=0;i<11;i++){
    const u=i/5-1, len=(13+(i*7%11))*(1-.14*Math.abs(u));
    const tentacle:Point[]=Array.from({length:10},(_,k)=>{
      const t=k/9,lag=phase-1.8*t;
      return [u*(w*.86+(1-squeeze)*4*t)+t*(1.3+1.4*t)*Math.sin(lag+i*.57),y0+1+len*t+1.7*squeeze*t+Math.sin(lag)*t];
    });
    p.line(tentacle,i%3===0?lilac:i%3===1?aqua:grape);
    if(i%3===0){const [x,y]=tentacle[9];p.dot(x,y,light);}
  }
  for(let i=0;i<4;i++){
    const seed=i*Math.PI*.62, start=(i-1.5)*3.7, n=11;
    const left:Point[]=[],right:Point[]=[];
    for(let j=0;j<n;j++){
      const t=j/(n-1),bow=t*2.5*Math.sin(phase-2*t+seed),r=(.3+1.6*Math.sin(t*Math.PI))*(.7+.35*Math.cos(t*15-seed));
      left.push([start+bow-r,y0+1+15*t]);right.unshift([start+bow+r,y0+1+15*t]);
    }
    p.shape([...left,...right],i===1||i===3?lilac:petal);p.line(left,grape);
  }
  const dome=(radius:number,height:number,dy:number,scallop:number):Point[]=>{
    const points:Point[]=[];
    for(let j=0;j<=26;j++){const a=Math.PI*(1-j/26);points.push([radius*Math.cos(a),y0+dy-height*Math.sin(a)]);}
    for(let j=0;j<=24;j++){const u=1-2*j/24;points.push([radius*u,y0+dy+2*(1-u*u)+scallop*(.5+.5*Math.cos(u*5*Math.PI))]);}
    return points;
  };
  p.shape(dome(w+.8,h+.8,.3,1.2),edge);
  p.shape(dome(w,h,0,1),veil);
  p.shape(dome(w*.9,h*.82,-.3,.6),mist);
  // Four pink horseshoes are a moon jelly's characteristic translucent organs.
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2+.4,cx=4.7*Math.cos(a), cy=y0-h*.38+2*Math.sin(a);
    const loop:Point[]=Array.from({length:11},(_,j)=>{const b=.57+j*.48+a;return [cx+2.4*Math.cos(b),cy+1.4*Math.sin(b)];});
    p.line(loop,grape);
  }
  for(const s of [-1,1]){
    p.line([[s*w*.29,y0-h*.94],[s*w*.52,y0-h*.77],[s*w*.72,y0-h*.52],[s*w*.79,y0-h*.26]],petal);
    p.line([[s*w*.79,y0-h*.50],[s*w*.89,y0-h*.28],[s*w*.94,y0-.8]],mint);
  }
  for(let i=0;i<7;i++){
    const u=i/3-1;const y=y0-h*Math.sqrt(Math.max(0,1-u*u))*.92;
    p.dot(u*w*.84,y+1,petal);
  }
  const rim:Point[]=Array.from({length:25},(_,i)=>{const u=i/12-1;return [u*w,y0+.2+2*(1-u*u)+Math.cos(u*Math.PI*5)*.8];});
  p.line(rim,lilac);
  p.line([[-w*.66,y0-h*.71],[-w*.49,y0-h*.87],[-w*.24,y0-h*.96],[1,y0-h*.98]],light);
  p.dot(w*.33,y0-h*.82,mint);p.dot(w*.41,y0-h*.71,light);
}

const fin=ink('48788f'),scale=ink('8ebac7'),silver=ink('dce3d6'),gold=ink('f4be77'),shoalInk=ink('254657'),shadow=ink('638594');
export function drawSardine(p:PixelPainter,phase:number,side:number) {
  const front=Math.sqrt(1-side*side);
  const wiggle=Math.sin(phase);
  type Mark=[number,number,number?];
  const pt=([x,y,fx=0]:Mark):Point=>[x*side+fx*front,y+Math.max(0,-x-4)*.19*wiggle];
  const sh=(c:number,points:Mark[])=>p.shape(points.map(pt),c);
  sh(shoalInk,[[-8,0,0],[-15,-4,-2],[-14,-1,-1],[-12,0,0],[-15,4,2],[-11,3,1],[-7,1,0]]);
  sh(gold,[[-9,0,0],[-13,-2,-2],[-11,0,-1],[-12,2,1]]);
  sh(shadow,[[-1,-2,-1],[-4,-5,0],[1,-5,1],[4,-3,2]]);
  sh(shoalInk,[[-10,0,-4],[-6,-2,-3],[-1,-3,-2],[4,-4,0],[8,-3,2],[12,-1,4],[13,0,5],[11,2,4],[5,4,1],[-1,3,-2],[-7,1,-3]]);
  sh(scale,[[-8,0,-3],[-3,-2,-2],[4,-3,0],[8,-2,2],[11,-1,3],[12,0,4],[7,2,2],[1,2,-1],[-4,1,-2]]);
  sh(silver,[[-5,1,-2],[0,0,-1],[5,0,1],[10,-1,3],[9,1,3],[4,3,0],[0,2,-1]]);
  p.line([pt([-5,0,-2]),pt([0,-1,-1]),pt([5,-1,0])],gold);
  p.line([pt([4,0,-2]),pt([3,2,-2])],fin);
  const [x,y]=pt([8,-1,-3]);p.dot(x,y,shoalInk);
  if(side>.55){p.dot(x+1,y-1,silver);p.dot(...pt([-2,0,-2]),silver);p.dot(...pt([1,-2,-1]),silver);}
  if(side<.35){const [ex,ey]=pt([8,-1,3]);p.dot(ex,ey,shoalInk);}
}
