import {habitatOf, type ExhibitKind} from './habitat.ts';
import {turnToCourse, type Swimmer} from './motion.ts';

export const pelagicLayers = {
  beluga:'near', dolphin:'near', bluewhale:'near', whaleshark:'near', orca:'near', humpback:'near', eagleray:'near',
  whale:'far', manta:'far', hammerhead:'far', sawfish:'far', sunfish:'far', oarfish:'far',
  spermwhale:'far', ray:'far', barracuda:'far', tuna:'far',
} as const satisfies Partial<Record<ExhibitKind,'near'|'far'>>;
export type PelagicKind = keyof typeof pelagicLayers;
export type PelagicLayer = typeof pelagicLayers[PelagicKind];
export function isPelagic(kind:ExhibitKind):kind is PelagicKind {
  return Object.hasOwn(pelagicLayers,kind);
}

const tau=2*Math.PI;
const clamp=(n:number,low:number,high:number)=>Math.max(low,Math.min(high,n));

/** Reframe all pelagics by the same factor; a whale keeps its scale advantage even on a narrow pane. */
export function projectedPelagicSpan(width:number,aspect:number) {
  return width*Math.min(1,1.10*aspect);
}

/** Each circuit closes under water. The return leg turns toward the viewer and back to profile.
 * The same motion is used with one exhibit, mixed decorations, or the full collection. */
export function swimPelagic(a:Swimmer & {z:number},kind:PelagicKind,time:number,dt:number,aspect:number,screenSeconds=dt) {
  const h=habitatOf(kind);
  // A short powered stroke precedes the glide. A second, slower current changes the
  // next lap without accumulating error or allowing the time derivative to reverse.
  const stroke=time*h.beat*.36+h.start*3;
  const current=time*.107+h.start*1.7;
  const thrust=kind==='dolphin'||kind==='orca'?.39:h.gait==='hover'?.11:.21;
  const clock=time+thrust*Math.sin(stroke)/(h.beat*.36)+1.37*Math.sin(current);
  const rate=1+thrust*Math.cos(stroke)+.14659*Math.cos(current);
  const theta=clock*tau/h.period+h.start;
  const s=Math.sin(theta), c=Math.cos(theta);
  let x=s, dx=c, y=-.72*c, dy=.72*s, effort=.82+.22*c*c;
  let bankLimit=.34;

  switch(h.gait) {
    case 'surface': {
      // The animal lifts into a shallow breathing arc, then rolls over and dives.
      const angle=2*theta+.6;
      y=-.64*Math.cos(angle)+.24*s;
      dy=1.28*Math.sin(angle)+.24*c;
      effort=.72+.59*(1+Math.sin(angle))*.5;
      if(kind==='dolphin') {
        const leap=(1+Math.cos(3*theta-.2))*.5;
        y=.44*y-.65*leap*leap+.25;
        dy=.44*dy+1.95*leap*Math.sin(3*theta-.2);
        effort+=.56*leap*leap;bankLimit=.53;
      }
      break;
    }
    case 'bank': {
      y=.56*Math.sin(2*theta+.36)-.4*c;
      dy=1.12*Math.cos(2*theta+.36)+.4*s;
      effort=.68+.53*(1+Math.cos(2*theta+.40))*.5;
      if(kind==='humpback') bankLimit=.38;
      if(kind==='manta' || kind==='ray' || kind==='eagleray') bankLimit=.54;
      break;
    }
    case 'dart': {
      // The barracuda briefly accelerates along the straight leg and coasts into each bend.
      const dash=theta-.25*Math.sin(2*theta), rate=1-.50*Math.cos(2*theta);
      x=Math.sin(dash);dx=Math.cos(dash)*rate;
      y=.56*Math.sin(2*dash+.21);dy=1.12*Math.cos(2*dash+.21)*rate;
      effort=.53+1.13*Math.abs(dx);break;
    }
    case 'hover':
      x=.68*s+.19*Math.sin(2*theta);dx=.68*c+.38*Math.cos(2*theta);
      y=.84*Math.cos(theta+.33);dy=-.84*Math.sin(theta+.33);
      effort=.69+.27*c*c;bankLimit=.14;break;
    case 'ribbon':
      x=.69*s+.21*Math.sin(2*theta);dx=.69*c+.42*Math.cos(2*theta);
      y=.87*c;dy=-.87*s;effort=.77+.22*c*c;break;
  }

  // Different phases of the depth current separate bodies when two surface lanes cross.
  const swell=.25*Math.sin(current+theta*.73);
  y+=swell;dy+=.25*(.73+.107*h.period/(tau*rate))*Math.cos(current+theta*.73);
  const width=projectedPelagicSpan(h.width,aspect);
  // Enclose a fully extended tail, a rolled ray wing, and an off-centre sprite origin through a turn.
  const xMargin=.015+.71*width/aspect;
  const yMargin=.020+width*(kind==='oarfish'?.66:.51);
  const centerX=clamp(h.x,xMargin+.018,1-xMargin-.018);
  const reach=Math.min(h.reach,centerX-xMargin,1-xMargin-centerX);
  const portrait=clamp((.93-aspect)/.43,0,1);
  // The composer covers the middle of very narrow glass. Keep the two hovering silhouettes
  // beside its upper and lower corners, preserving a continuous path through resizes.
  const preferredY=h.y+portrait*(kind==='sunfish' ? -.118 : kind==='oarfish' ? -.143 : 0);
  const centerY=clamp(preferredY,yMargin+h.rise*1.23,.916-yMargin-h.rise*1.23);
  a.x=centerX+reach*x;
  a.y=centerY+h.rise*y;
  turnToCourse(a,kind==='oarfish' ? 1 : dx*reach*aspect*tau*rate/h.period,dt,screenSeconds,width);
  const slope=Math.atan2(h.rise*dy,Math.abs(dx)*reach*aspect+.025);
  const pitch=kind==='oarfish' ? -1.06-.19*c : clamp(a.facing*slope,-bankLimit,bankLimit);
  a.tilt+=(pitch-a.tilt)*(dt>0?1-Math.exp(-dt*(3.2+2*rate)):1);
  a.depth=1+.075*Math.cos(theta+.6)+.038*Math.sin(current);
  a.z=h.z+.14*(a.depth-1);
  a.phase+=dt*h.beat*effort*(.91+.26*Math.cos(stroke+.55))*(1+.22*(1-Math.abs(a.facing)));
}
