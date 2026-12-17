import type {Placement} from '../placements.ts';
import {waterCrop,frontEdge} from './reef-depth.ts';

export type WaterLayer = 'far'|'mid'|'near';
export interface Anchor {
  /** x and foot are in the visible pane, size in units of water height. */
  x:number; foot:number; size:number; layer:WaterLayer;
  /** A ledge extends the painted bank under a prop on cropped or very narrow panes. */
  ledge:boolean; flip?:boolean;
}
type Bank = 'west' | 'east';
type Site = readonly [x:number, foot:number, size:number, layer:WaterLayer, bank?:Bank];
const sites:Record<string,Site> = {
  // Two staggered shelves recede towards the channel. Keep the composer and centre sand open.
  'west-tower':     [.177,.565,.166,'far','west'],
  'west-grass':     [.047,.617,.245,'mid','west'],
  'west-shelf':     [.233,.822,.249,'mid'],
  'west-coral':     [.106,.874,.230,'near'],
  'west-crystal':   [.043,.942,.156,'near'],
  'west-sand':      [.197,.943,.055,'near'],
  'anemone-bed':    [.316,.877,.138,'mid'],
  'star-bed':       [.287,.960,.062,'near'],
  'sanddollar-bed': [.413,.910,.038,'near'],
  'festival-west':  [.354,.764,.126,'far','west'],
  'central-station':[.421,.827,.121,'far'],
  'east-wreck':     [.678,.829,.202,'far'],
  'east-arch':      [.864,.815,.324,'mid'],
  'east-fan':       [.944,.520,.193,'far','east'],
  'vent-bed':       [.692,.638,.124,'far','east'],
  'east-coral':     [.974,.921,.204,'near'],
  'east-pot':       [.787,.887,.073,'mid'],
  'clam-bed':       [.724,.958,.098,'near'],
  'cowrie-bed':     [.578,.951,.039,'near'],
  'worm-bed':       [.925,.841,.083,'mid'],
  'east-cache':     [.641,.886,.100,'mid'],
  'festival-east':  [.858,.979,.137,'near'],
  'trophy':         [.476,.969,.102,'near'],
};
// Tables measured on the uncropped 1664 × 936 paintings. Rows describe the *top* of
// each shelf, not the lower outline used for occlusion. A portrait pane usually crops out
// the highest ledges and lands on the lower steps. Do not leave ornaments hanging there.
type Shoreline = readonly (readonly [x:number, y:number])[];
const profiles:Record<string,Record<Bank,Shoreline>> = {
  base:{
    west:[[0,.481],[.100,.488],[.157,.582],[.233,.589],[.275,.666],[.37,.670],[.42,.739],[.5,.829]],
    east:[[.5,.84],[.643,.715],[.725,.682],[.76,.618],[.828,.612],[.850,.485],[1,.436]],
  },
  'water-moon':{
    west:[[0,.43],[.1,.438],[.18,.482],[.251,.527],[.32,.591],[.375,.686],[.47,.762],[.5,.785]],
    east:[[.5,.847],[.66,.834],[.73,.81],[.796,.78],[.852,.685],[.91,.651],[.947,.548],[1,.52]],
  },
  'water-sunlit':{
    west:[[0,.515],[.181,.521],[.23,.583],[.293,.601],[.36,.684],[.420,.728],[.5,.777]],
    east:[[.5,.813],[.662,.790],[.765,.761],[.815,.631],[.86,.630],[.89,.445],[1,.45]],
  },
  'water-harbour':{
    west:[[0,.447],[.092,.454],[.135,.564],[.2,.643],[.278,.709],[.340,.763],[.5,.794]],
    east:[[.5,.84],[.620,.775],[.671,.672],[.704,.627],[.802,.616],[.851,.581],[.900,.513],[1,.49]],
  },
  'water-ice':{
    west:[[0,.654],[.084,.677],[.128,.727],[.249,.786],[.347,.808],[.500,.840]],
    east:[[.5,.741],[.594,.679],[.647,.556],[.71,.509],[.769,.425],[.837,.352],[1,.25]],
  },
};
// Different silhouettes sharing a purchase slot need a different apparent scale.
const scaleById:Record<string,number>={
  'sand-ripple-rock':.87, 'milky-way-loom-2027':.63, 'driftwood':.68,
  'c4-lighthouse':1.16, 'astrolabe':.58, 'horn-beacon-2027':1.12,
  'table-coral':.93, 'coral-bonsai':.54, 'voyager-sextant-2027':.49,
  'vase-sponges':.69, 'sea-lily':.72, 'tube-sponge':1.14, 'coral-lace':.86,
  'blue-torii':.86, 'obsidian-spires':.81, 'blossom-bridge':.88, 'crescent-pavilion-2027':.68,
  'ruined-columns':.93, 'pearl-throne':1.45, 'hermit-jack-2027':1.38, 'little-anchor':.7,
  'sea-dome':1.30, 'mini-sub':.75, 'blue-survey-buoy-2027':.83, 'dragon-boat':.76,
  'jade-dragon-drum-2027':.64, 'paper-boat-lantern-2027':1.3, 'lotus-lamp':2.15,
  'kelp-tree':1.29, 'moon-rabbit':.87, 'heart-letter':.73, 'orrery-2027':1.24,
};
const cap=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
function shelfY(profile:Shoreline,x:number) {
  for(let i=1;i<profile.length;i++) {
    const [x0,y0]=profile[i-1], [x1,y1]=profile[i];
    if(x<=x1) return y0+(y1-y0)*cap((x-x0)/(x1-x0),0,1);
  }
  return profile.at(-1)![1];
}

/** The same projection is used by the painter, swimming routes and observation replays. */
export function anchorFor(id:string,slot:string,theme='base',aspect=16/9,custom?:Placement):Anchor | undefined {
  if(!Object.hasOwn(sites,slot)) return;
  const [x,baseFoot,span,layer,bank]=sites[slot];
  const crop=waterCrop(1664,936,aspect,1);
  let foot=baseFoot, ledge=false;
  const size=span*(scaleById[id]??1)*cap((aspect+.06)/1.51,.36,1);
  if(bank) {
    const sourceX=(x*crop.width+crop.left)/1664;
    const line=(profiles[theme]??profiles.base)[bank];
    const shore=(shelfY(line,sourceX)*936-crop.top)/crop.height;
    const maxFoot=baseFoot+(bank==='west'?.055:.116);
    foot=cap(shore+.022,size+.108,maxFoot);
    ledge=shore>foot+.01 || aspect<1.08;
  }
  // A near rock painted over an object hides the whole purchase on e.g. the ice plate.
  // Small objects at its foot belong to that rock's plane. Arches can stand behind it.
  if(custom?.id===id){
    const depth={far:.79,mid:1,near:1.135}[custom.layer];
    const span=Math.min(.385,size*custom.scale*depth);
    const pad=cap(.012+span*.5/aspect,.025,.4);
    const at=cap(custom.x,pad,1-pad);
    const floor=ground(at,theme,aspect);
    const floating=['mini-sub','blue-survey-buoy-2027','dragon-boat','paper-boat-lantern-2027'].includes(id);
    // Low, wide bases need sand. Other props can perch on a painted rock shelf.
    const sand=['west-sand','star-bed','sanddollar-bed','east-pot','cowrie-bed','clam-bed','east-cache','trophy'].includes(slot);
    const end=custom.layer==='near'?.978:Math.min(custom.layer==='far'?.835:.914,frontEdge(theme,aspect,at)-.006);
    const low=(at<.276||at>.724)&&!sand?.49:sand?.867:.786;
    const min= Math.max(span+.06,Math.min(end,floating?.30:Math.min(floor+.028,low)));
    const atY=cap(custom.foot,min,Math.max(end,min));
    return {x:at,foot:atY,size:span,layer:custom.layer,flip:custom.flip,
      ledge:!floating&&atY<floor-.009};
  }
  const inFront=slot==='east-pot'||slot==='worm-bed'||slot==='east-cache';
  return {x,foot,size,layer:inFront?'near':layer,ledge};
}

function ground(x:number,theme:string,aspect:number){
  const crop=waterCrop(1664,936,aspect,1);
  const source=(x*crop.width+crop.left)/1664;
  const shore=(profiles[theme]??profiles.base)[source<.5?'west':'east'];
  return cap((shelfY(shore,source)*936-crop.top)/crop.height,.40,.873);
}
