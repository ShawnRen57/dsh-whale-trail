/**
 * Bake the panorama, its registered occlusion mask and the whale keeper's action sheet.
 * The source drawings and their matte live next to this file; no runtime colour filters.
 */
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
import {bakeCompanion} from './gallery-maid.mjs';

const here = name => fileURLToPath(new URL(name,import.meta.url));
const asset = name => here('../../src/pixel/art/' + name);
const rgb = value => [0,2,4].map(c=>parseInt(value.slice(c,c+2),16));
const mix = (a,b,t) => a.map((v,i)=>Math.round(v+(b[i]-v)*t));

const gradient = chips => chips.map(([t,hex])=>[t,rgb(hex)]);
const wash=gradient([[0,'26334e'],[.20,'3a4668'],[.32,'495d83'],[.47,'587ca9'],[.61,'679fc3'],
  [.70,'79b2d1'],[.80,'91ced8'],[.89,'aaded4'],[1,'d7f2d8']]);
const rock=gradient([[0,'1c293d'],[.16,'273349'],[.28,'39405c'],[.40,'4d526e'],[.52,'686982'],
  [.64,'848398'],[.82,'a8a5ad'],[1,'d4d1ca']]);
const coral=gradient([[0,'332e45'],[.21,'64374d'],[.42,'9e445b'],[.59,'ce565c'],
  [.72,'e36d62'],[.85,'f29679'],[1,'f8b997']]);
const plant=gradient([[0,'23384b'],[.25,'365b6c'],[.51,'55858b'],[.75,'83afa4'],[1,'b8d8ba']]);
const sand=gradient([[0,'302e46'],[.24,'645668'],[.43,'977475'],[.64,'be967f'],
  [.78,'d5b395'],[.91,'ecd1a8'],[1,'f7e4bc']]);
function ramp(steps,n) {
  for(let j=1;j<steps.length;j++)if(n<=steps[j][0]){
    const [t,c]=steps[j-1],[u,d]=steps[j];
    return mix(c,d,(Math.max(t,n)-t)/(u-t));
  }
  return steps.at(-1)[1];
}
function seawater(r,g,b,x,y){
  const light=(.25*r+.52*g+.23*b)/255;
  if(y>.62 && r>g*1.14 && b>g*1.10 && r>b*.68) return ramp(coral,light);
  if(y>.63 && r>g*.35 && g>r*1.09 && g>=b*.97) return ramp(plant,light);
  if(x>.77 && y>.71 && r>g*1.16 && g>b*1.32) {
    return ramp([[0,[50,45,67]],[.4,[131,84,79]],[.65,[193,135,92]],[.8,[225,171,109]],[1,[250,215,150]]],light);
  }
  if(r>g*.86 && g>b*.98 && r>=b*.97) {
    return y<.18 ? mix(ramp(sand,light),[223,240,214],.68) : ramp(sand,light);
  }
  if(r<Math.max(34,g*.65) && g>=r && b>r*1.4 || y<.12 && g>r && b>r){
    const plane=(g*.64+b*.36)/255;
    const stone= Math.min(1, Math.max(0,(y-.52)*3)) * Math.min(1,Math.max(0,(.58-plane)*4));
    const depth=Math.min(1,Math.max(0,(y-.18)*3))*Math.min(1,Math.max(0,(plane-.41)*4));
    const bluewash=mix(ramp(wash,plane),[105,156,205],depth*.32);
    return mix(bluewash,ramp(rock,plane),stone*.78);
  }
  if(b>r*1.02 && b>g*1.01) return ramp(rock,light);
  return mix([r,g,b],ramp(sand,light),.65);
}

// Mid-distance basalt arch, in composition pixels for an 800 × 450 pane. The opening preserves
// the farther blue water and its small natural arch. Front sandstone and coral keep occluding it.
const basalt=[
  [477,364],[497,351],[517,347],[532,332],[541,331],[550,317],[558,315],[564,298],[570,295],
  [577,278],[584,276],[590,262],[597,260],[604,249],[615,248],[623,241],[638,242],
  [646,237],[661,238],[670,233],[688,234],[696,239],[710,237],[719,242],[735,243],
  [745,249],[760,249],[774,257],[780,257],[800,270],[800,366],[750,372],[580,374],
];
const opening=[
  [529,365],[550,353],[561,337],[570,331],[575,316],[583,313],[590,299],[596,298],
  [605,283],[616,280],[623,273],[640,272],[647,267],[660,270],[672,269],[683,276],
  [690,278],[695,289],[699,291],[706,309],[711,311],[720,336],[728,343],[732,361],[743,373],[519,377],
];
const lip=[[548,325],[578,277],[607,250],[621,244],[638,245],[650,240],[664,241],[673,236],
  [691,236],[699,241],[708,241],[707,246],[687,244],[677,247],[659,246],[635,252],
  [622,253],[612,261],[601,263],[586,288],[580,289],[571,307]];
const profile=[[678,247],[706,248],[718,252],[744,252],[761,257],[779,267],[800,273],
  [800,358],[754,361],[733,345],[730,323],[719,299],[714,280],[697,265],[690,255]];
// Broken strata step down diagonally from the crest. Their contour widths follow the same
// 1–3 pixel staircase as the original ledge, softening into the distant waterline at the base.
const seams=[
  [[579,286],[587,279],[591,269],[605,264],[609,258],[626,256],[621,259],[612,260],[607,266],[594,271],[589,280]],
  [[603,267],[620,263],[629,257],[639,257],[648,249],[664,248],[663,251],[649,252],[644,257],[633,259],[625,263]],
  [[678,253],[686,253],[690,256],[702,258],[718,280],[715,279],[711,271],[705,268],[699,260],[685,255]],
  [[714,260],[722,260],[736,269],[745,271],[754,281],[751,280],[742,273],[733,271],[724,263]],
  [[731,281],[741,283],[746,288],[752,290],[758,299],[764,302],[771,313],[766,312],[761,305],[755,303],[748,293],[742,290]],
  [[757,260],[773,263],[790,273],[799,275],[799,279],[784,276],[774,269],[762,267]],
  [[556,325],[567,315],[573,305],[581,303],[570,315],[565,317],[561,324]],
];
function inside(x,y,points) {
  let value=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [ax,ay]=points[i],[bx,by]=points[j];
    if((ay>y)!==(by>y) && x<(bx-ax)*(y-ay)/(by-ay)+ax) value=!value;
  }
  return value;
}
function bankColour(x,y,r,g,b,base){
  if(x<477 || y<233 || y>374 || r>55 || b<163 || g<113 || !inside(x,y,basalt) || inside(x,y,opening))return base;
  const solid=seams.some(line=>inside(x,y,line))?[103,141,171]:inside(x,y,profile)?[80,106,148]:inside(x,y,lip)?[119,160,183]:[98,131,164];
  const lower=Math.max(0,Math.min(1,(y-310)/64));
  return mix(solid,base,.17+lower*.49);
}
async function environment(){
  const w=800,h=450;
  const rgbIn=await sharp(here('gallery-setting-source.webp')).resize(w,h,{kernel:'nearest'}).removeAlpha().raw().toBuffer();
  const alpha=await sharp(here('gallery-occlusion.png')).resize(w,h,{kernel:'nearest'}).greyscale().raw().toBuffer();
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*3, r=rgbIn[i],g=rgbIn[i+1],b=rgbIn[i+2];
    const col=bankColour(x,y,r,g,b,seawater(r,g,b,x/w,y/h));
    rgbIn[i]=col[0];rgbIn[i+1]=col[1];rgbIn[i+2]=col[2];
  }
  const indexed=await sharp(rgbIn,{raw:{width:w,height:h,channels:3}}).png({palette:true,colours:128,dither:0,effort:9}).toBuffer();
  const back=await sharp(indexed).removeAlpha().raw().toBuffer();
  const rgba=Buffer.alloc(w*h*4);
  for(let i=0;i<w*h;i++)if(alpha[i]>=128){
    rgba[i*4]=back[i*3];rgba[i*4+1]=back[i*3+1];rgba[i*4+2]=back[i*3+2];rgba[i*4+3]=255;
  }
  await Promise.all([
    sharp(back,{raw:{width:w,height:h,channels:3}}).webp({lossless:true,effort:6}).toFile(asset('gallery-water.webp')),
    sharp(rgba,{raw:{width:w,height:h,channels:4}}).webp({lossless:true,effort:6}).toFile(asset('gallery-reef.webp')),
  ]);
}
if (process.argv.includes('--companion')) await bakeCompanion();
else await Promise.all([environment(),bakeCompanion()]);
