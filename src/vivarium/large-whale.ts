import { PaintedAnimal, chainWeight, clamp, mix, pigment, profile, smooth, solid, strokeClock, wash, type Point } from './large-shape.ts';

const blue= pigment(0x3b68a8), blueBlack=pigment(0x213c68), blueLight=pigment(0x84aecd);
const cream=pigment(0xf1e4c8), shadow=pigment(0xabbdd0), ink=pigment(0x283d58);
const bright=pigment(0xe5eff1), iris=pigment(0x899eb4), pupil=pigment(0x13233c);

// Nose and jaw are flattened and broad, with the tallest girth well behind the blowholes.
const sections = [
  [-.430,.007,.0015,.0018],[-.382,.007,.016,.011],[-.306,.009,.021,.016],
  [-.225,.009,.039,.029],[-.122,.011,.065,.050],[-.010,.009,.082,.065],
  [.100,.007,.088,.073],[.195,.008,.085,.075],[.272,.008,.072,.074],
  [.342,.012,.054,.067],[.416,.017,.037,.056],[.467,.021,.019,.036],[.492,.022,.003,.008],
];
function surface(x:number, a:number, outward=1): Point {
  const y=profile(sections,x,1), height=profile(sections,x,2), width=profile(sections,x,3);
  const c=Math.cos(a), s=Math.sin(a);
  const flat = .97 - .24*smooth(.18,.46,x);
  return [x, y+height*Math.sign(c)*Math.pow(Math.abs(c),flat)*outward,
    width*Math.sign(s)*Math.pow(Math.abs(s),.94)*outward];
}
function hide(x:number,a:number) {
  const back=Math.cos(a), side=Math.abs(Math.sin(a)), t=(x+.43)/.922;
  const bellyLine=-.27+.40*smooth(.18,.47,x)+.036*Math.sin(t*10);
  const belly=1-smooth(bellyLine-.085,bellyLine+.055,back);
  let c=wash(blueBlack,blue,.25+.62*smooth(-.58,.75,back)+.12*Math.sin(t*4));
  const mottle=Math.sin(12*t+3*back+.55*Math.sin(29*t+5*back))+.27*Math.sin(32*t+18*back);
  c=wash(c,blueLight,clamp(.035+.052*mottle)*(.65+.35*side));
  const spineHighlight=.9-.19*Math.sin(3.7*t);
  c=wash(c,blueLight,.43*(1-smooth(.015,.115,Math.abs(back-spineHighlight)))*smooth(.1,.25,t));
  const ivory=wash(shadow,cream,.32+.65*smooth(-.83,-.34,back)+.12*smooth(.24,.49,x));
  return wash(c,ivory,belly);
}

export function createWhale() {
  const body=new PaintedAnimal();
  const xs=[.19,.060,-.060,-.18,-.278,-.352,-.423];
  const vertebrae:number[]=[];
  xs.forEach((x,i)=>vertebrae.push(body.bone('whale.spine.'+i,[x,profile(sections,x,1),0],i?vertebrae[i-1]:undefined)));
  const spans=xs.map(x=>-x);
  const skin=(x:number)=>chainWeight(-x,spans,vertebrae);
  body.loft(88,70,(t,a)=>{
    const x=mix(-.430,.492,t);
    return {point:surface(x,a), color:hide(x,a), skin:skin(x), paint:[t,Math.acos(Math.cos(a))/Math.PI]};
  });

  // Each fluke has its own real dorsal and ventral surface and a swept leading edge.
  // At the centre their trailing edges rise into a shallow V notch.
  const flukes=[
    [0,-.383,-.470,.007,.006],[.24,-.396,-.486,.014,.008],
    [.52,-.418,-.492,.021,.007],[.78,-.453,-.503,.018,.005],[1,-.515,-.516,.026,.0003],
  ];
  const pectorals=[
    [0,.174,.100,-.017,.008],[.22,.154,.066,-.027,.011],[.55,.108,.023,-.053,.009],
    [.81,.051,-.006,-.081,.005],[1,-.018,-.021,-.102,.0006],
  ];
  const fins: {side:number;bone:number;tip:number}[]=[];
  for (const side of [-1,1]) {
    const root=body.bone('whale.pectoral.'+side,[.143,-.017,side*.060],vertebrae[0]);
    const tip=body.bone('whale.pectoral-tip.'+side,[.068,-.056,side*.15],root);
    fins.push({side,bone:root,tip});
    body.loft(22,22,(u,a)=>{
      const chord=(1+Math.cos(a))/2, thickness=profile(pectorals,u,4), dorsal=Math.sin(a);
      const x=mix(profile(pectorals,u,2),profile(pectorals,u,1),chord);
      const z=side*(.055+.184*u);
      const y=profile(pectorals,u,3)+dorsal*thickness;
      let c=wash(blueBlack,blue,.43+.37*chord+.16*Math.sin(u*3));
      c=wash(c,blueLight,.50*smooth(.85,.99,chord));
      c=wash(c,shadow,(1-smooth(-.45,.02,dorsal))*.83);
      return {point:[x,y,z],color:c,skin:chainWeight(u,[0,.30,.90],[root,root,tip])};
    });
    body.loft(25,22,(u,a)=>{
      const chord=(1+Math.cos(a))/2, dorsal=Math.sin(a);
      const x=mix(profile(flukes,u,2),profile(flukes,u,1),chord);
      const y=profile(flukes,u,3)+dorsal*profile(flukes,u,4), z=side*(.001+.134*u);
      let c=wash(blueBlack,blue,.30+.4*chord+.15*u);
      c=wash(c,blueLight,.30*smooth(.82,1,chord));
      c=wash(c,shadow,(1-smooth(-.65,.08,dorsal))*.72);
      return {point:[x,y,z],color:c,skin:solid(vertebrae[6])};
    });

    const signed=(a:number)=>side*a;
    const eye=surface(.266,signed(1.51),1.004);
    body.bead(eye,[.009,.007,.0035],ink,vertebrae[0]);
    body.bead([eye[0]+.001,eye[1],eye[2]+side*.0027],[.005,.0048,.0016],iris,vertebrae[0]);
    body.bead([eye[0]+.0016,eye[1]+.0004,eye[2]+side*.0039],[.0038,.0036,.001],pupil,vertebrae[0]);
    body.bead([eye[0]+.0033,eye[1]+.0019,eye[2]+side*.0046],[.0015,.0013,.0006],bright,vertebrae[0]);

    // The lip contour runs from a continuous broad rostrum to the corner in front of the eye.
    const lip=[.283,.313,.350,.390,.437,.467,.483,.490].map((x,i)=>surface(x,signed(1.79-.22*i/7),1.013));
    body.stroke(lip,t=>.0004+.0016*Math.sin(Math.PI*t)**.5,ink,p=>skin(p[0]));
    const aperture=[.172,.178,.187,.198,.204].map((x,i)=>surface(x,signed(.145+.045*Math.sin(Math.PI*i/4)),1.008));
    body.stroke(aperture,t=>.00035+.00125*Math.sin(Math.PI*t),blueBlack,p=>skin(p[0]),6);
  }
  // A blue whale's small, swept dorsal fin is set well toward the caudal third.
  const dorsal=[
    [0,-.173,-.262,.037,.006],[.35,-.203,-.242,.055,.005],
    [.71,-.228,-.245,.064,.002],[1,-.256,-.257,.069,.0004],
  ];
  body.loft(14,18,(u,a)=>{
    const chord=(1+Math.cos(a))/2, x=mix(profile(dorsal,u,2),profile(dorsal,u,1),chord);
    return {point:[x,profile(dorsal,u,3),profile(dorsal,u,4)*Math.sin(a)],
      color:wash(blueBlack,blue,.4+.5*chord),skin:skin(x)};
  });
  const object=body.finish('Blue whale', `
    if (paintUV.x >= 0.) {
      float u = paintUV.x, v = paintUV.y;
      // The long throat pleats converge as the mandible narrows toward the front.
      float run = clamp((u-.45)/.53, 0., 1.);
      float upper = mix(.72,.55,run) + .035*sin(3.14159*run);
      float lanes = (v-upper)/(1.-upper)*9.5;
      float w = max(.035, fwidth(lanes)*.65);
      float groove = (1.-smoothstep(.015,.075+w,abs(fract(lanes+.5)-.5)))
        * (1.-smoothstep(.35,.95,fwidth(lanes)));
      float chin = smoothstep(.44,.59,u)*(1.-smoothstep(.94,.992,u))*smoothstep(0.,.80,lanes);
      diffuseColor.rgb *= 1.-.29*chin*groove;
      // Tapered highlights follow the shape of the flank under the gallery light.
      float glintV = .285 + .11*(2.*u-1.)*(2.*u-1.) + .018*sin(u*8.);
      float glint = (1.-smoothstep(.004,.025,abs(v-glintV))) * smoothstep(.08,.29,u)*(1.-smoothstep(.70,.94,u));
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.34,.55,.71),.22*glint);
    }
  `);
  const clock=strokeClock(.9);
  return {object, animate(t:number, effort:number, turn:number) {
    const drive=clamp(effort), bend=clamp(turn,-1,1);
    const phase=clock(t,.35+.35*drive);
    const push=(.30+.70*drive)*(.45+.55*smooth(-.75,.20,Math.sin(t*.61+.45))*(1-drive)+.55*drive);
    for(let i=1;i<vertebrae.length;i++){
      const b=body.bones[vertebrae[i]], delay=.30*i;
      b.rotation.z=(.026+.021*i)*push*Math.sin(phase-delay);
      b.rotation.y=-bend*(.025+.016*i)+.015*Math.sin(t*.78-.3*i);
    }
    for(const f of fins){
      body.bones[f.bone].rotation.x=f.side*(.09*Math.sin(phase-.7)+.07)-bend*.17;
      body.bones[f.tip].rotation.x=f.side*.065*Math.sin(phase-1.35)-bend*.045;
      body.bones[f.bone].rotation.y=f.side*(.045+.055*Math.sin(t*.59));
    }
  }};
}
