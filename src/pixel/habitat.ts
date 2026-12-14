import {marineFish} from '../marine-fish.ts';
/** Widths are in tank heights. Habitat coordinates describe the room viewed through the glass. */
type Gait = 'cruise' | 'surface' | 'bank' | 'dart' | 'hover' | 'graze' | 'station' |
  'pulse' | 'jet' | 'ribbon' | 'crawl' | 'perch' | 'root' | 'relic' | 'shoal' |
  'plankton' | 'shelter' | 'inspect' | 'restHop' | 'finHover' | 'weave';
interface Habitat {
  gait:Gait;
  width:number;
  z:number;
  x:number;
  y:number;
  reach:number;
  rise:number;
  period:number;
  beat:number;
  start:number;
  anchored:boolean;
  foodRange:number;
}

/** One open-water circuit, measured around a preferred depth and lane. */
function swim(gait:Gait, width:number, z:number, x:number, y:number, reach:number, rise:number,
    period:number, beat:number, start:number, foodRange = 0):Habitat {
  return {gait,width,z,x,y,reach,rise,period,beat,start,foodRange,anchored:false};
}
/** y is the sand contact point; width controls both the silhouette and its contact shadow. */
function bed(gait:Gait, width:number, z:number, x:number, y:number, beat:number, start:number,
    reach = 0, period = 28):Habitat {
  return {gait,width,z,x,y,beat,start,reach,rise:0,period,anchored:true,foodRange:0};
}

// Widths are fractions of the tank height. Locomotion and depth follow the body plan;
// the golden-ratio sequence separates the home territories within each ecological layer.
const bodyRoutes:Record<string,[Gait,number,number,number]> = {
  clown:['station',.049,.78,18], goby:['restHop',.040,.86,21], blenny:['inspect',.053,.78,22],
  wrasse:['weave',.058,.65,19], bass:['shelter',.055,.61,25], dart:['shelter',.048,.53,19],
  tang:['graze',.069,.67,28], beak:['graze',.065,.66,26], banner:['finHover',.078,.60,31],
  angel:['inspect',.073,.65,30], trigger:['finHover',.062,.52,31], parrot:['graze',.068,.70,32],
  anthias:['plankton',.044,.35,29], leaf:['finHover',.061,.66,42], wing:['restHop',.066,.85,31],
  box:['finHover',.051,.48,33], eel:['weave',.079,.72,42], pennant:['finHover',.064,.52,34],
  needle:['weave',.060,.45,28], ray:['bank',.081,.72,39], flat:['restHop',.069,.87,39],
  perch:['graze',.062,.74,28], runner:['cruise',.070,.27,32], disk:['hover',.075,.42,34],
  bill:['cruise',.092,.21,31], hatchet:['hover',.052,.51,35], shark:['cruise',.104,.26,45],
  taper:['hover',.066,.62,38], tripod:['restHop',.067,.83,47], betta:['finHover',.126,.39,37],
};
function expeditionHabitat(fish:typeof marineFish[number],i:number):Habitat {
  const [gait,size,level,period]=bodyRoutes[fish.form];
  const spread=(i*.61803398875+.29)%1, stagger=(i*.41421356237+.13)%1;
  const side=.09+.82*spread;
  const start=stagger*Math.PI*2;
  // A billfish cuts across open water instead of staying against the pane. Its larger
  // excursion leaves room for the baitball to scatter to either side of the bill.
  if(fish.kind==='marlin') return swim('cruise',.113,.464,.49,.275,.231,.083,28,5.1,-1.24);
  if(fish.kind==='baitball') return swim('shoal',.034,.67,.66,.30,.13,.071,40,6.7,.42);
  if(fish.kind==='rayschool') return swim('bank',.058,.52,.42,.29,.19,.071,47,3.7,1.56);
  if(fish.kind==='galaxybetta') return swim('finHover',.118,.91,.78,.36,.087,.085,36,3.2,-.56,.22);
  if(gait==='restHop') return bed(gait,size,.65+.30*spread,side,.804+.099*stagger,3.1+2*stagger,start,.022,period);
  const distant=fish.chapter==='c15';
  const z=distant ? .31+.17*spread : (gait==='cruise' ? .36 : .57)+.23*stagger;
  const reach=gait==='cruise' ? .15 : gait==='weave' ? .105 : gait==='plankton' ? .14 : .056;
  const lane=level+(stagger-.5)*.17;
  const bite=gait==='cruise'||distant ? 0 : gait==='plankton' ? .44 : .26;
  return swim(gait,size*(.92+.14*stagger),z,side,lane,reach,.034+.029*spread,
    period*(.93+.14*spread),gait==='cruise' ? 3.9 : 4.2+2.2*spread,start,bite);
}
const expeditionHabitats = Object.fromEntries(marineFish.map((fish,i) => [fish.kind,expeditionHabitat(fish,i)]));
export const habitats:Record<string,Habitat> = {
  ...expeditionHabitats,

  // Five open-water lanes share the glass with the reef. Long bodies use wide, shallow
  // circuits; dolphins and rays take steeper dives. Width is the unturned side silhouette.
  bluewhale:   swim('surface', .345,.89,.282,.186,.167,.048,54,2.25,-.46),
  whaleshark:  swim('cruise', .264,.80,.754,.198,.157,.048,61,2.35,.29),
  humpback:    swim('bank', .282,.85,.244,.676,.123,.051,53,2.35,-.47),
  orca:        swim('surface', .224,.91,.729,.663,.102,.036,39,3.4,3.52),
  beluga:      swim('surface', .168,.86,.773,.349,.085,.032,36,3.2,-.66),
  dolphin:     swim('surface', .146,.84,.175,.324,.104,.048,24,4.1,.39),
  eagleray:    swim('bank', .201,.78,.531,.677,.140,.042,41,3.3,-.24),
  whale:       swim('surface', .102,.36,.416,.095,.095,.023,47,2.8,.66),
  spermwhale:  swim('cruise', .138,.25,.679,.083,.125,.024,64,1.9,-.79),
  hammerhead:  swim('bank', .103,.39,.163,.100,.090,.029,38,2.9,-.67),
  tuna:        swim('cruise', .071,.41,.401,.306,.139,.033,24,5.3,-.37),
  barracuda:   swim('dart', .081,.35,.601,.090,.087,.024,32,3.8,-.61),
  flyingfish:  swim('surface', .068,.70,.38,.091,.29,.049,23,6.4,.44),
  manta:       swim('bank', .112,.32,.554,.280,.102,.042,38,2.7,.34),
  ray:         swim('bank', .089,.44,.661,.767,.087,.029,42,3.1,-.72),
  sawfish:     swim('cruise', .113,.43,.571,.743,.066,.019,52,2.4,.79),
  turtle:      swim('bank', .134,.75,.408,.287,.224,.064,50,1.9,.37),
  moonfish:    swim('hover', .089,.32,.920,.49,.041,.095,35,2.6,-1.62),
  sunfish:     swim('hover', .078,.38,.925,.445,.029,.077,51,2.1,-.63),
  coelacanth:  swim('hover', .122,.39,.11,.67,.071,.061,51,2.2,.66),
  oarfish:     swim('ribbon', .123,.36,.065,.518,.027,.060,43,3.8,.60),
  jellyfish:   swim('pulse', .087,.78,.10,.39,.033,.062,32,2.3,.30),
  lanternfish: swim('hover', .058,.38,.85,.69,.081,.040,34,4.0,-1.12),
  nautilus:    swim('jet', .074,.53,.18,.673,.081,.051,39,1.8,-.46),
  squid:       swim('jet', .121,.57,.68,.67,.19,.060,30,3.2,-1.72),
  cuttlefish:  swim('jet', .106,.86,.42,.707,.076,.043,34,2.7,-.73),
  sardines:    swim('shoal', .045,.73,.43,.70,.19,.065,36,6.2,-.76),
  // Small reef fish have a home, an excursion radius, and a limited response to food.
  clownfish:   swim('station', .056,.90,.266,.737,.046,.040,12,6.1,.46,.42),
  tang:        swim('graze', .075,.80,.75,.693,.090,.046,23,4.2,3.77,.42),
  butterflyfish:swim('graze', .068,.94,.40,.635,.074,.053,19,4.4,.35,.40),
  damselfish:  swim('dart', .048,.81,.08,.512,.047,.054,11,7.2,2.29,.50),
  cleanerwrasse:swim('station', .060,.86,.67,.749,.044,.055,13,6.4,.61,.26),
  pufferfish:  swim('hover', .077,.81,.91,.31,.051,.069,32,5.5,-.10,.25),
  lionfish:    swim('hover', .087,.80,.085,.60,.046,.076,34,2.0,-.61),
  seahorse:    swim('station', .042,.87,.765,.76,.019,.032,26,4.5,-.35),
  // Reef shelf communities. Active zooplankton feeders range above the banks. Station keepers
  // and grazers occupy separate niches around shelter, so groups have places to disperse to.
  royalgramma: swim('shelter',.072,.83,.173,.314,.071,.054,21,5.8,.48,.38),
  firegoby:    swim('shelter',.061,.90,.718,.712,.047,.053,17,6.2,2.18,.37),
  banggai:     swim('finHover',.073,.85,.267,.673,.079,.041,27,4.2,.47,.42),
  mandarinfish:swim('inspect',.078,.96,.356,.783,.073,.028,30,4.7,.84,.15),
  neongoby:    swim('station',.044,.86,.694,.771,.053,.036,16,5.7,-1.10,.26),
  longnosehawk:bed('restHop',.077,.75,.171,.800,2.5,1.73,.036,23),
  yasha:       bed('restHop',.052,.97,.512,.894,4.2,.37,.024,28),
  lawnmowerblenny:bed('restHop',.071,.88,.790,.831,3.1,-1.34,.045,19),
  chromis:     swim('plankton',.051,.72,.600,.237,.197,.049,31,6.7,.02,.62),
  anthias:     swim('plankton',.061,.87,.290,.243,.179,.056,35,7.0,-.43,.59),
  pajamacardinal:swim('finHover',.069,.79,.818,.351,.059,.057,31,4.7,.71,.40),
  zebradart:   swim('shelter',.062,.72,.745,.649,.072,.047,16,6.7,-.45,.49),
  flameangel:  swim('inspect',.089,.90,.148,.675,.082,.048,25,4.4,2.15,.40),
  coralbeauty: swim('inspect',.082,.85,.840,.678,.111,.050,29,4.0,-.42,.34),
  sixline:     swim('weave',.062,.83,.317,.732,.143,.048,15,7.2,2.62,.46),
  orchiddottyback:swim('weave',.066,.86,.091,.463,.048,.074,20,6.1,.74,.31),
  orangefilefish:swim('inspect',.074,.78,.931,.549,.035,.049,33,3.7,2.64,.32),
  raccoonbutterfly:swim('graze',.080,.91,.640,.275,.130,.042,24,4.6,.78,.46),
  boxfish:     swim('finHover',.083,.92,.552,.207,.079,.041,34,5.6,-.40,.34),
  pipefish:    swim('finHover',.090,.83,.092,.718,.030,.041,38,3.4,.50,.18),
  // Three uneven ground shelves. A quiet sandy foreground separates the living reef vignettes.
  kelp:        bed('root', .105,.70,.063,.858,1.0,.35),
  coral:       bed('root', .135,.76,.32,.849,.52,2.0),
  anemone:     bed('root', .089,.90,.26,.870,1.8,-.8),
  seafan:      bed('root', .130,.48,.833,.812, .79,1.1),
  blackcoral:  bed('root', .087,.67,.929,.849,.69,.5),
  tubeworm:    bed('root', .063,.78,.594,.852,1.9,2.5),
  gardeneel:   bed('root', .062,.95,.49,.880,2.0,.96),
  shell:       bed('relic',.036,.90,.163,.889,0,0),
  cowrie:      bed('relic',.029,.96,.62,.900,0,0),
  sanddollar:  bed('relic',.038,.97,.398,.904,0,0),
  giantclam:   bed('root', .077,.86,.731,.884,.62,1.1),
  starfish:    bed('crawl',.054,.95,.368,.882,.52,-.4,.012,120),
  hermitcrab:  bed('crawl',.044,.98,.198,.902,4.4,.8,.050,44),
  shrimp:      bed('crawl',.050,.93,.601,.877,5.7,-1.6,.035,31),
  octopus:     bed('crawl',.105,.90,.55,.871,2.7,-2.2,.065,49),
  goby:        bed('perch',.063,.86,.37,.843,3.5,-1.2,.041,19),
  moray:       bed('perch',.108,.78,.689,.836,1.9,.15,.014,20),
  lighthouse:  bed('relic',.065,.64,.155,.790,0,0),
  reef:        bed('relic',.154,.63,.261,.806,0,0),
  shipwreck:   bed('relic',.187,.41,.602,.804,0,0),
  vent:        bed('relic',.089,.62,.874,.855,1.2,1.4),
  observatory: bed('relic',.100,.60,.442,.809,0,0),
  amphora:     bed('relic',.061,.79,.793,.871,0,0),
} satisfies Record<string,Habitat>;

export type ExhibitKind = string;
export function isExhibitKind(name:string):name is ExhibitKind {
  return Object.hasOwn(habitats,name);
}
export function habitatOf(kind:ExhibitKind):Habitat { return habitats[kind]; }
