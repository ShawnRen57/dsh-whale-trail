import {DECOR} from '../aquarium.ts';
import {habitatOf, isExhibitKind, type ExhibitKind} from './habitat.ts';
import {isPelagic, pelagicLayers, projectedPelagicSpan, swimPelagic, type PelagicLayer} from './pelagic.ts';
import {createPixelMotion, turnToCourse, type Swimmer} from './motion.ts';

const rewardIds = new Set(DECOR.map(exhibit => exhibit.id));
const tau = 2 * Math.PI;
const clamp = (n:number, low:number, high:number) => Math.max(low,Math.min(high,n));
const ease = (n:number) => {n=clamp(n,0,1);return n*n*(3-2*n);};

export interface Inhabitant extends Swimmer {
  kind:ExhibitKind;
  readonly visible:true;
  pelagicLayer?:PelagicLayer;
  /** Nearness, across all habitats, determines back-to-front paint order. */
  z:number;
  width:number;
  anchored:boolean;
  /** 0..1 of the body above the burrow. The root remains fixed when an eel ducks. */
  exposed:number;
}
interface Actor extends Inhabitant {
  restX:number; restY:number;
  foodAt:number; foodAffinity:number; interceptX:number; interceptY:number;
  vx:number; vy:number; seed:number; avoidance:number; follower:number;
  lane:number; next?:Actor;
}

function actor(kind:ExhibitKind, seed:number):Actor {
  const h=habitatOf(kind);
  return {kind,seed,visible:true,x:h.x,y:h.y,restX:h.x,restY:h.y,z:h.z,
    width:h.width,anchored:h.anchored,exposed:1,phase:h.start+seed,facing:1,heading:{side:0,progress:1,backtrack:0,hold:0},tilt:0,depth:1,
    foodAt:-Infinity,foodAffinity:0,interceptX:0,interceptY:0,vx:0,vy:0,avoidance:0,follower:0,lane:0};
}

/** A path's circuit determines position; local gait determines where the animal pushes or coasts. */
function route(a:Actor,time:number,aspect:number) {
  const h=habitatOf(a.kind);
  // A pulse of current alternates fin strokes and coasting. Followers share the main
  // wave but feel its shorter eddies at slightly different moments.
  const drifting=!a.anchored && h.gait!=='shoal';
  const eddy=drifting?Math.sin(time*.93+h.start*2+a.seed*.06):0;
  const tide=drifting?Math.sin(time*.21+h.start):0;
  const theta=(time+.31*eddy+.66*tide)*tau/h.period+h.start;
  const s=Math.sin(theta), c=Math.cos(theta);
  const wavelength=theta*2+a.seed;
  let u=s, v=Math.cos(wavelength+.3)*.73+.24*Math.sin(theta+a.seed);
  let power=1, turn=c, pitchLimit=.48, depthChange=.065;

  switch(h.gait) {
    case 'shoal':
      u=Math.sin(theta);v=.72*Math.sin(2*theta+.2);
      power=.83+.30*(1+c)*.5;pitchLimit=.39;
      break;
    case 'cruise':
      // Tuna hold a flatter course. Slower cetaceans and sharks describe a deeper returning arc.
      v=-c*.74+.26*Math.sin(wavelength);
      power=.84+.23*(1+c)*.5;
      break;
    case 'surface': {
      // A shallow breath at the crest, followed by a deeper, more gradual descent.
      const crest=(.5+.5*Math.sin(theta*2+.4))**2;
      v=.46-1.36*crest;
      power=.69+.66*crest;
      if(a.kind==='flyingfish') {v=.32-1.26*crest**3;power=.66+1.47*crest**2;pitchLimit=.65;}
      if(a.kind==='dolphin') {v=.25-1.2*crest+.20*Math.sin(3*theta);power+=.27*crest;}
      break;
    }
    case 'bank':
      v=Math.sin(2*theta+.75)*.59-c*.39;
      power=.74+.45*(.5+.5*Math.sin(wavelength+.85));
      if(a.kind==='turtle') {u=Math.sin(theta+.11*Math.sin(3*theta));power=.49+.85*(.5+.5*c)**2;}
      if(a.kind==='hammerhead') v+=.14*Math.sin(theta*4.3);
      break;
    case 'dart': {
      // A smooth fast departure and a hold between passes, never a position discontinuity.
      const sweep=theta-.70*Math.sin(2*theta)*.5;
      u=Math.sin(sweep); v=.65*Math.sin(2*sweep+.6)+.22*c;
      power=.53+1.48*(.5-.5*Math.cos(2*theta));
      turn=Math.cos(sweep);
      break;
    }
    case 'hover':
      u=.8*Math.sin(theta)+.17*Math.sin(2*theta+.45);
      v=Math.cos(theta*.91+a.seed)*.65+.30*Math.sin(wavelength);
      power=.77+.24*Math.cos(theta*1.8);depthChange=.028;pitchLimit=.15;
      break;
    case 'graze': {
      const approach=(.5+.5*Math.sin(2*theta+.22))**3;
      u=.82*s+.12*Math.sin(3*theta);
      v=-.62*c+.65*approach;
      power=.77+.63*approach;pitchLimit=.72;
      break;
    }
    case 'station':
      u=.68*s+.25*Math.sin(3*theta+.7);
      v=.65*Math.sin(theta*2+.4)+.30*c;
      power=.85+.63*(.5+.5*Math.cos(3*theta+.7));
      depthChange=.018;
      if(a.kind==='seahorse') {u*=.4;v*=.65;pitchLimit=.12;turn=1;}
      break;
    case 'plankton': {
      // A loose shoal stations itself in the current, rises for a morsel, then regains its lane.
      const pluck=(.5+.5*Math.sin(3*theta+a.seed*.15))**5;
      u=Math.sin(theta+.10*Math.sin(2*theta));
      v=.55*Math.sin(2*theta+.34)-.65*pluck;
      power=.77+.77*pluck;depthChange=.049;pitchLimit=.46;
      break;
    }
    case 'finHover':
      u=.65*s+.20*Math.sin(2*theta+.04);
      v=.59*Math.sin(theta*1.48)+.24*Math.sin(2*theta+.64);
      turn=c;power=.83+.27*Math.cos(2*theta+a.seed);
      depthChange=.025;pitchLimit=a.kind==='pipefish'?.11:.21;
      break;
    case 'shelter': {
      // A dartfish leaves cover smoothly, hovers, then shoots the shorter way back.
      const departure=theta-.62*Math.sin(theta);
      u=.75*Math.sin(departure)+.17*c;
      v=-.75*(.5+.5*s)+.20*Math.sin(2*theta);
      power=.64+.96*(.5-.5*c);depthChange=.02;pitchLimit=.46;
      break;
    }
    case 'inspect': {
      // Pectoral sculling while browsing; the snout dips briefly to pick at a surface.
      const peck=(.5+.5*Math.cos(3*theta+a.seed*.17))**5;
      u=Math.sin(theta+.12*Math.sin(2*theta));
      v=.62*Math.sin(2*theta+.65)+.48*peck;
      power=.78+.53*peck;depthChange=.032;pitchLimit=.56;
      break;
    }
    case 'weave': {
      const bend=theta+.22*Math.sin(2*theta);
      u=Math.sin(bend);
      v=.51*Math.sin(3*bend+.4)+.41*Math.cos(theta);
      power=.79+.57*(.5+.5*Math.cos(2*theta));pitchLimit=.63;
      break;
    }
    case 'restHop': {
      // Alternate between two rock perches. During the holds only the fins and gills move.
      const cycle=(theta/tau+.5)%1;
      const hop = cycle<.5 ? ease((cycle-.11)/.19) : ease((cycle-.61)/.19);
      u=cycle<.5 ? -1+2*hop : 1-2*hop;
      const lift=Math.sin(Math.PI*hop);
      v=-lift*(a.kind==='longnosehawk'?.054:a.kind==='yasha'?.016:.030);
      turn=cycle<.5 ? 1 : -1;
      power=.26+1.42*lift;pitchLimit=.28;depthChange=0;
      break;
    }
    case 'pulse': {
      const bell=time*h.beat+a.seed;
      // The pulse lifts the bell rapidly; the longer relaxation sinks with the current.
      u=.73*s+.23*Math.sin(theta*2.3);
      v=.72*c+.23*Math.cos(bell+.23)+.06*Math.sin(2*bell);
      power=1;depthChange=.022;turn=1;pitchLimit=.12;
      break;
    }
    case 'jet': {
      const surge=theta+.20*Math.sin(3*theta-.3);
      u=Math.sin(surge);
      v=.72*Math.cos(surge+.45)+.20*Math.sin(surge*2);
      power=.56+.84*(.5+.5*Math.cos(theta*3-.3));
      turn=Math.cos(surge);pitchLimit=.39;
      break;
    }
    case 'ribbon':
      u=.67*s+.26*Math.sin(wavelength);
      v=.88*c+.14*Math.cos(3*theta);
      power=.87+.21*c;turn=1;pitchLimit=.65;
      break;
    case 'perch':
    case 'crawl': {
      // An octopus crawls between dens and has a short jet. A goby lifts off, then settles again.
      const push=theta-.37*Math.sin(2*theta);
      u=Math.sin(push);
      v=0;power=.42+1.03*Math.abs(Math.cos(push));turn=Math.cos(push);
      pitchLimit=.14;depthChange=0;
      const lift=(.5+.5*Math.cos(theta*2.1+.3))**8;
      if(a.kind==='octopus') {u+=.32*Math.sin(2*theta)*lift;v=-.047*lift;power+=.78*lift;}
      if(a.kind==='goby') {v=-.021*lift;power+=.65*lift;}
      if(a.kind==='shrimp') {v=-.008*lift;power+=.45*lift;}
      if(a.kind==='moray') {u=.5*c;v= -.004*Math.sin(2*theta);turn=-1;}
      break;
    }
    case 'root':
    case 'relic':
      a.restX=h.x; a.restY=h.y; a.facing=1; a.depth=1;
      return {power:1,turn:1,pitchLimit:0};
  }
  // In portrait layouts compress long circuits before the animal reaches the pane, not its anatomy.
  const halfSpan=h.width*(h.gait==='ribbon'?.20:.51);
  const margin=Math.min(.20,halfSpan/Math.max(.45,aspect)+.014);
  const minimumLane=Math.min(.025,h.reach);
  const center=clamp(h.x,margin+minimumLane,1-margin-minimumLane);
  const span=Math.min(h.reach,center-margin,1-margin-center);
  a.restX=center+span*u;
  a.restY=h.y+(a.anchored?v:h.rise*(v+.14*eddy+.18*tide));
  a.depth=1+depthChange*(c+.41*tide);
  power*=1+.21*eddy+.09*tide;
  return {power,turn,pitchLimit};
}

export function createEcosystem(selected:readonly string[],density:number) {
  const kinds=new Set<ExhibitKind>();
  for(const id of selected) {
    if(!rewardIds.has(id)) continue;
    const suffix=id.slice(id.indexOf('-')+1);
    if(isExhibitKind(suffix)) kinds.add(suffix);
  }
  const fullness=ease((kinds.size-4)/32);
  const core=createPixelMotion(density,kinds.has('sardines'),false,kinds.size);
  const actors:Actor[]=[];
  const pelagics:{actor:Actor;kind:keyof typeof pelagicLayers}[]=[];
  const residents:Inhabitant[]=[];
  // The phase seed is a property of the species, independent of the user's selection order.
  for(const kind of kinds) {
    const seed=[...kind].reduce((n,c)=>(n*31+c.charCodeAt(0))%6521,7)*.011;
    if(kind==='sardines') continue;
    const a=actor(kind,seed);
    residents.push(a);
    if(isPelagic(kind)) {
      a.pelagicLayer=pelagicLayers[kind];
      pelagics.push({actor:a,kind});
      continue;
    }
    actors.push(a);
    // Anthias and chromis form shoals, cardinals keep a loose cluster beside cover,
    // whereas territorial blennies, gobies and dottybacks retain independent stations.
    let followers=0;
    if(kind==='baitball') {
      a.width*=1.08;
      followers=23+Math.round(density*.16);
    } else if(kind==='rayschool') {
      followers=4+Math.round(density*.035);
    } else if(kind==='chromis' || kind==='anthias') {
      followers=1+Math.round(density*(kind==='chromis'?.054:.043));
    } else if(kind==='banggai' || kind==='pajamacardinal') {
      followers=Number(density>=16)+Number(density>=62);
    } else if(kind==='flyingfish') {
      followers=Number(density>=15)+Number(density>=56);
    } else if(kind==='butterflyfish' || kind==='raccoonbutterfly' || kind==='zebradart') {
      followers=Number(density>=18);
    }
    for(let rank=1;rank<=followers;rank++) {
      const follower=actor(kind,seed+1.13*rank);
      follower.follower=rank;
      follower.width*=kind.endsWith('butterfly') || kind==='butterflyfish' ? .91 : .93-.055*(1+(rank-1)%4);
      actors.push(follower);residents.push(follower);
    }
  }
  const crowd=ease((kinds.size-15)/125);
  const schools=actors.filter(a=>!a.anchored&&a.kind!=='baitball'&&a.kind!=='jellyfish');
  // A reusable, sparse grid limits a fish's attention to nearby silhouettes. Separation
  // acts normal to the current, so two fish will pass rather than jitter nose-to-nose.
  const grid=new Map<number,Actor>();
  const cell=.126;
  function separate(aspect:number) {
    grid.clear();
    for(const a of schools){
      a.lane=0;
      const x=Math.floor(a.x*aspect/cell), y=Math.floor(a.y/cell);
      for(let col=x-1;col<=x+1;col++){
        for(let row=y-1;row<=y+1;row++){
          for(let b=grid.get(col*32+row);b;b=b.next) {
            if(Math.abs(a.z-b.z)>.28||a.kind===b.kind)continue;
            const w=(a.width+b.width)*.51;
            const dx=(a.x-b.x)*aspect/w, dy=(a.y-b.y)/(w*.59);
            const overlap=1-dx*dx-dy*dy;
            if(overlap<=0)continue;
            const lift=Math.sign(dy||a.seed-b.seed)*overlap*w*.32;
            a.lane+=lift;b.lane-=lift;
          }
        }
      }
      const key=x*32+y;
      a.next=grid.get(key);grid.set(key,a);
    }
  }
  const largePassers=residents.filter(a=>!a.anchored && a.width>=.135);
  const bluewhale=pelagics.find(p=>p.kind==='bluewhale')?.actor;
  const school=core.sardines.map((fish):Inhabitant=>({...fish,kind:'sardines',
    z:fish.school===1?.29:.79,visible:true,width:habitatOf('sardines').width,anchored:false,exposed:1}));
  residents.push(...school);
  let time=0;

  function arrange(dt:number,aspect:number,screenSeconds=dt) {
    time+=dt;
    for(const p of pelagics) swimPelagic(p.actor,p.kind,time,dt,aspect,screenSeconds);
    core.advance(dt,aspect,bluewhale,screenSeconds);
    if(kinds.size>4)separate(aspect);
    for(const a of actors) {
      const h=habitatOf(a.kind);
      if(a.kind==='jellyfish') {
        const jelly=core.jelly;
        a.x=jelly.x;a.y=jelly.y;a.tilt=jelly.tilt;a.facing=jelly.facing;a.phase=jelly.phase;a.depth=jelly.depth;
        a.width=.125+(h.width-.125)*fullness;
        continue;
      }
      const oldX=a.restX,oldY=a.restY;
      const delay=h.gait==='plankton' ? .28 : h.gait==='finHover' ? .55 : .64;
      const {power,turn,pitchLimit}=route(a,time-(a.kind==='baitball'?0:a.follower*delay),aspect);
      if(a.kind==='baitball') {
        // A single schooling fish is paid for as one collection, while its actors
        // orbit a moving centre on three overlapping ribbons at different depths.
        const ring=a.follower%3, phase=a.follower*2.399963+time*(.68+ring*.068);
        const pulse=1+.19*Math.sin(time*.29);
        const rx=(.071+.011*ring)*pulse, ry=(.037+.009*ring)*pulse;
        const orbitX=Math.cos(phase), orbitY=Math.sin(phase);
        a.restX+=rx*orbitX/aspect;
        a.restY+=ry*orbitY+.012*Math.sin(phase*2+time*.19);
        a.z=.61+.17*(.5+.5*Math.cos(phase-ring*.48));
        a.depth=.74+.22*(.5+.5*Math.cos(phase-ring*.48));
      } else if(a.follower) {
        const row=Math.ceil(a.follower/2);
        const side=a.follower%2===0 ? -1 : 1;
        const spacing=h.gait==='plankton'?1.28:.93;
        // Compress the shoal's trailing ranks before the leading fish reaches a side pane.
        const glassRoom=ease((Math.min(a.restX,1-a.restX)-.045)/.19);
        a.restX-=glassRoom*Math.tanh(turn*3)*a.width*spacing*(row+(side>0?.12:.54))/aspect;
        a.restY+=side*(.013+.009*row)+.006*Math.sin(time*.84+a.seed);
      }
      // Tall, narrow glass has little open water beside the chat controls. Move medium
      // lanes progressively above or below the composer, retaining the depths of rooted exhibits.
      const narrow=ease((1.03-aspect)/.47);
      if(narrow>0 && !a.anchored && h.y>.29 && h.y<.66) {
        a.restY+=narrow*(h.y<.47 ? -.045 : .071)*(1-.44*crowd);
      }

      if(!dt && time===0) {a.x=a.restX;a.y=a.restY;turnToCourse(a,turn,0,0,a.width);if(h.gait==='ribbon') a.tilt=-1.29;}
      const moving=h.gait!=='relic' && h.gait!=='root';
      const since=time-a.foodAt;
      const interest=a.foodAffinity*ease(since/.6)*(1-ease((since-3.5)/2.4));
      let tx=0,ty=0;
      if(interest>0 && h.foodRange) {
        const orbit=time*(1.36+(a.seed%3)*.32)+a.seed;
        const ring=kinds.size>8 ? .027+.034*(a.seed%1)+.007*a.follower : .023;
        tx=interest*(core.food.x+ring*Math.cos(orbit)/aspect-a.restX);
        ty=interest*(core.food.y+ring*.72*Math.sin(orbit)+.007*Math.min(core.food.age,4)-a.restY);
      }
      // Damped offsets carry each reef fish from home to the food and back without snapping.
      if(h.foodRange) {
        const k=18, damping=8;
        a.vx+=(k*(tx-a.interceptX)-damping*a.vx)*dt;
        a.vy+=(k*(ty-a.interceptY)-damping*a.vy)*dt;
        a.interceptX+=a.vx*dt;a.interceptY+=a.vy*dt;
      }
      let yieldOffset=0;
      if(!a.anchored && moving && kinds.size>4 && a.kind!=='cleanerwrasse') {
        // Same-depth small swimmers give large bodies room. Crossings on different planes are retained.
        for(const passer of largePassers) {
          if(passer===a || passer.width<=a.width*1.12 || Math.abs(passer.z-a.z)>.27) continue;
          const dx=(a.restX+a.interceptX-passer.x)*aspect/(passer.width*.57+a.width*.5);
          const dy=(a.restY+a.interceptY-passer.y)/(passer.width*.19+.042);
          const overlap=1-dx*dx-dy*dy;
          if(overlap>0) yieldOffset+=Math.sign(dy||a.seed-10)*overlap*.034;
        }
      }
      const previousLift=a.avoidance;
      const avoid=clamp(yieldOffset+a.lane*(1-interest*.91),-.066,.066);
      a.avoidance+=(avoid-a.avoidance)*(1-Math.exp(-4.0*dt));
      a.x=clamp(a.restX+a.interceptX,.017,.983);
      a.y=clamp(a.restY+a.interceptY+a.avoidance,.042,.911);
      const dx=dt?(a.restX-oldX)*aspect/dt+a.vx*aspect:0;
      const dy=dt?(a.restY-oldY+.47*(a.avoidance-previousLift))/dt+a.vy:0;
      if(moving && dt) {
        const rootedFacing=a.kind==='seahorse'||a.kind==='moray'||h.gait==='pulse'||h.gait==='ribbon';
        turnToCourse(a,rootedFacing ? turn : dx,dt,screenSeconds,a.width);
        const incline=a.kind==='razorfish' ? 1.19+.14*Math.sin(time*.18)
          : h.gait==='ribbon' ? -1.05-.24*Math.cos(time*.20)
          : clamp(Math.atan2(dy,Math.abs(dx)+.021)*a.facing,-pitchLimit,pitchLimit);
        a.tilt+=(incline-a.tilt)*(1-Math.exp(-dt*3.7));
      }
      a.phase+=dt*(h.beat*power+Math.min(2,14*Math.hypot(a.vx,a.vy)));
      if(a.kind!=='baitball') a.z=h.z+.08*(a.depth-1)-.025*a.follower;
      if(a.kind==='gardeneel' || a.kind==='yasha') {
        // A nearby disturbance sends the colony into its sand burrows; it eases back out afterwards.
        const response=a.foodAffinity*(1-Math.exp(-Math.max(0,since)*18))*(1-ease((since-.55)/2.3));
        a.exposed=1-.73*response;
      }
    }
    for(let i=0;i<school.length;i++) {
      const fish=core.sardines[i]!,a=school[i]!;
      a.x=fish.x;a.y=fish.y;a.tilt=fish.tilt;a.phase=fish.phase;a.facing=fish.facing;
      a.depth=fish.depth*(fish.school===1?.85:1);
      a.z=(fish.school===1?.23:.74)+.13*(fish.depth-.65);
      a.width=.056+(habitatOf('sardines').width-.056)*fullness;
    }
  }
  arrange(0,1.6);
  return {residents, food:core.food, get time(){return time;},
    reframe(aspect:number) { arrange(0,Math.max(.30,aspect)); },
    projectedWidth(p:Inhabitant,w:number,h:number) {
      if(p.pelagicLayer) {
        const stretch=p.kind==='whale'?1+.45*(1-fullness):1;
        return h*projectedPelagicSpan(p.width,w/h)*p.depth*stretch*(1-crowd*(p.pelagicLayer==='far'?.116:.078));
      }
      // A narrow pane looks into a smaller patch of reef. Keep room to read neighbouring silhouettes.
      const portrait=ease((1.04-w/h)/.60)*fullness;
      const perspective=.80+.24*p.z;
      const sparse=p.anchored?.14:.33;
      const scale=(1-portrait*(p.anchored ? .29 : .34))*perspective*(1+sparse*(1-fullness)-crowd*.132);
      return Math.min(h*p.width*scale,w*(p.anchored ? .188 : .395))*p.depth;
    },
    advance(dt:number,aspect:number,screenSeconds=dt) {
      if(dt<=0) return;
      const steps=Math.max(1,Math.ceil(dt*45));
      for(let i=0;i<steps;i++) arrange(dt/steps,Math.max(.30,aspect),screenSeconds/steps);
    },
    feed(x:number,y:number,aspect:number) {
      core.feed(x,y);
      const approaching:{a:Actor; distance:number; affinity:number}[]=[];
      for(const a of actors) {
        const h=habitatOf(a.kind);
        const distance=Math.hypot((a.x-core.food.x)*aspect,a.y-core.food.y);
        if(h.foodRange>0) {
          a.foodAffinity=0;
          const affinity=ease((h.foodRange+.10-distance)/.16);
          if(affinity>0) approaching.push({a,distance,affinity});
        } else if(a.kind==='gardeneel' || a.kind==='yasha') {
          a.foodAffinity=ease((.29-distance)/.14);a.foodAt=time;
        }
      }
      // Only the closest reef residents break formation. Different arrival times keep the
      // pecking circle legible, and slower hosts stay on station while the shoals pass.
      approaching.sort((a,b)=>a.distance-b.distance);
      const count=Math.min(approaching.length,8+Math.round(density*.07));
      for(let i=0;i<count;i++) {
        const {a,distance,affinity}=approaching[i];
        a.foodAffinity=affinity;
        a.foodAt=time+.06+distance*.45+i*.038;
      }
    },
  };
}
