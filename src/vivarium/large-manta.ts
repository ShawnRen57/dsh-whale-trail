import {PaintedAnimal, chainWeight, clamp, mix, pigment, profile, smooth, solid, strokeClock, wash, type Point} from './large-shape.ts';

const midnight=pigment(0x14374f), teal=pigment(0x226777), turquoise=pigment(0x78d5c1);
const ivory=pigment(0xf2e4c9), pearl=pigment(0xbad1cc), ink=pigment(0x183747);
const eyeColor=pigment(0x103044), pupil=pigment(0x101b2d), catchlight=pigment(0xe7f4e8);

// Half-span, leading and trailing x, centre y, half-thickness. The shoulders are uninterrupted
// skin from the muscular disc to the thin tips; wing flexion cannot pull the roots apart.
const disc = [
  [0,.203,-.228,0,.062],[.10,.207,-.218,.001,.062],[.19,.198,-.193,.002,.049],
  [.26,.157,-.170,.004,.035],[.36,.120,-.149,.009,.024],[.49,.075,-.140,.014,.017],
  [.65,.034,-.132,.022,.012],[.79,.003,-.116,.028,.008],
  [.90,-.029,-.103,.034,.005],[1,-.092,-.093,.053,.0005],
];
function pointAt(z:number, a:number, expand=1):Point {
  const u=Math.abs(z)*2, chord=(1+Math.cos(a))*.5;
  const x=mix(profile(disc,u,2),profile(disc,u,1),chord);
  // The gently arched leading edge sits above a softly rolled trailing edge.
  const camber=.010*(chord-.30)*u+.007*Math.sin(Math.PI*chord);
  const y=profile(disc,u,3)+camber+profile(disc,u,4)*Math.sin(a)*expand;
  return [x,y,z];
}
function paint(z:number,a:number) {
  const u=Math.abs(z)*2, chord=(1+Math.cos(a))*.5, top=Math.sin(a);
  let c=wash(midnight,teal,.14+.28*chord+.17*Math.cos(u*3.3));
  // Mirror the pale shoulder flashes around a clean dark saddle, as on an oceanic manta.
  const flashCentre=.83-.55*smooth(.12,.53,u)+.14*smooth(.52,.85,u);
  const flashWidth=.16*(1-smooth(.15,.67,u))+.02;
  const flash=(1-smooth(flashWidth,flashWidth+.09,Math.abs(chord-flashCentre)))
    *smooth(.065,.165,u)*(1-smooth(.47,.72,u));
  c=wash(c,turquoise,.88*flash);
  const tipMark=smooth(.55,.85,u)*smooth(.20,.77,chord+.15*Math.sin(u*11));
  c=wash(c,turquoise,.72*tipMark);
  c=wash(c,turquoise,.32*smooth(.93,.99,chord)*smooth(.22,.46,u));
  let underside=wash(pearl,ivory,.54+.4*(1-u));
  underside=wash(underside,teal,.5*smooth(.82,.99,u));
  return wash(c,underside,1-smooth(-.36,-.06,top));
}
export function createManta(){
  const body=new PaintedAnimal();
  const core=body.bone('manta.disc',[0,0,0]);
  const joints=[.115,.22,.34,.435], sides=[-1,1];
  const wings=sides.map(s=>{
    const bones:number[]=[];
    joints.forEach((z,i)=>bones.push(body.bone('manta.wing.'+s+'.'+i,[.008,profile(disc,z*2,3),s*z],i?bones[i-1]:core)));
    return bones;
  });
  const wingSkin=(z:number)=>chainWeight(Math.abs(z),[.08,...joints], [core,...wings[z<0?0:1]]);
  body.loft(92,54,(t,a)=>{
    const z=t-.5;
    return {point:pointAt(z,a),color:paint(z,a),skin:wingSkin(z)};
  });

  const tailPositions=[-.206,-.27,-.39,-.52];
  const tail:number[]=[];
  tailPositions.forEach((x,i)=>tail.push(body.bone('manta.tail.'+i,[x,-.002,0],i?tail[i-1]:core)));
  const tailCurve:Point[]=[[-.194,-.002,0],[-.248,-.002,.003],[-.335,-.005,.008],
    [-.438,-.009,.014],[-.537,-.008,.022],[-.612,.001,.028]];
  body.stroke(tailCurve,t=>.011*(1-t)**1.3+.00045,ink,p=>chainWeight(-p[0],tailPositions.map(x=>-x),tail),10);
  const dorsal=[[0,-.139,-.221,.035,.010],[.4,-.153,-.211,.045,.007],[.73,-.184,-.208,.052,.003],[1,-.212,-.213,.054,.0003]];
  body.loft(11,18,(u,a)=>{
    const chord=(1+Math.cos(a))/2;
    return {point:[mix(profile(dorsal,u,2),profile(dorsal,u,1),chord),profile(dorsal,u,3),Math.sin(a)*profile(dorsal,u,4)],
      color:wash(midnight,teal,.42+.48*chord),skin:solid(core)};
  });
  const lobes:number[]=[];
  for(const s of sides){
    // The two cephalic fins are rolled food funnels. Each is an open, curved C-shaped ribbon
    // with a pale inner wall and dark outer face, attached to the forward edge of the disc.
    const lobeBone=body.bone('manta.lobe.'+s,[.163,.009,s*.064],core);
    lobes.push(lobeBone);
    const lobeSections=[
      [0,.165,.009,.068,.025,.024], [.25,.198,.009,.072,.023,.022],
      [.57,.233,.006,.079,.020,.019], [.81,.250,.005,.091,.014,.014],
      [1,.262,.009,.101,.004,.007],
    ];
    body.loft(23,30,(u,a)=>{
      const midX=profile(lobeSections,u,1), midY=profile(lobeSections,u,2), midZ=profile(lobeSections,u,3);
      // Curl the free margins inward as the lobe extends; the slit remains visible from the front.
      const around=2.62+u*.13;
      const v=Math.cos(a), q=v*around-.55;
      const thick=.0027*Math.sin(a);
      const ry=profile(lobeSections,u,4),rz=profile(lobeSections,u,5);
      const point:Point=[midX,midY+(ry+thick)*Math.sin(q),s*(midZ+(rz+thick)*Math.cos(q))];
      const outside=Math.sin(a)>.0;
      const c=outside?wash(midnight,teal,.35+.37*u):wash(pearl,ivory,.83);
      return {point,color:c,skin:[core,lobeBone,smooth(0,.48,u)]};
    });
    // Eyes lie just lateral to the cephalic fins and stand proud of the dorsal shoulder.
    const eye=pointAt(s*.078,.68,1.016);
    body.bead(eye,[.011,.008,.009],midnight,core);
    body.bead([eye[0]+.005,eye[1]+.002,eye[2]+s*.0055],[.0068,.0055,.0055],eyeColor,core);
    body.bead([eye[0]+.0085,eye[1]+.003,eye[2]+s*.0075],[.004,.004,.003],pupil,core);
    body.bead([eye[0]+.0108,eye[1]+.005,eye[2]+s*.0082],[.0018,.0018,.0015],catchlight,core);
    // Five paired, curved gill slits on the *ventral* surface become visible when banking.
    for(let g=0;g<5;g++){
      const marks:Point[]=[];
      for(let j=0;j<=7;j++){
        const t=j/7,z=s*(.032+.046*t+.0015*g);
        const chord=.746-.069*g+.067*Math.sin(Math.PI*t)+.016*t;
        marks.push(pointAt(z,-Math.acos(2*chord-1),1.018));
      }
      body.stroke(marks,t=>.00045+.0011*Math.sin(t*Math.PI),wash(ink,pearl,.20),()=>solid(core),5);
    }
  }
  const lip:Point[]=[];
  for(let i=0;i<=10;i++){
    const z=(i/10-.5)*.100;
    lip.push(pointAt(z,-.17-.08*Math.cos(z*30),1.025));
  }
  body.stroke(lip,t=>.0008+.0023*Math.sin(Math.PI*t),ink,()=>solid(core),7);
  const object=body.finish('Oceanic manta');
  const clock=strokeClock(1.7);
  return {object, animate(t:number,effort:number,turn:number) {
    const drive=clamp(effort), bank=clamp(turn,-1,1), phase=clock(t,.41+.31*drive);
    const thrust=.54+.31*drive+.15*Math.sin(.49*t);
    for(let s=0;s<2;s++){
      const side=sides[s];
      for(let i=0;i<4;i++){
        const stroke=Math.sin(phase-i*.39)+.11*Math.sin(2*phase-.68*i);
        const b=body.bones[wings[s][i]];
        b.rotation.x=-side*((.17+.044*i)*stroke*thrust + (i===0?.09:0))-bank*(.10-.015*i);
        b.rotation.z=-.043*Math.cos(phase-i*.41)*thrust;
      }
    }
    for(let i=1;i<tail.length;i++){
      body.bones[tail[i]].rotation.y=.09*Math.sin(t*1.35-.75*i)-bank*.11;
      body.bones[tail[i]].rotation.z=.045*Math.sin(phase-.6*i);
    }
    for(let i=0;i<lobes.length;i++){
      body.bones[lobes[i]].rotation.x=sides[i]*(.07*Math.sin(t*.75)+.08*drive);
    }
  }};
}
