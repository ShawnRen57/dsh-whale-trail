/** A short, versioned, local-only composition. No profile, diary, price, name or activity fields. */
import {z} from 'zod';
import {placements,weatherMode,type Layout,type Placement,activeLayout,sameLayout} from '../placements.ts';
import {anchorFor} from '../pixel/reef-layout.ts';
import {tiles} from '../pixel/art/shop/index.ts';
import {furnishings} from './shop-rules.ts';
import {species,type Settings} from './habitat.ts';
import type {WeatherMode} from '../pixel/weather.ts';

const inventory=new Map(furnishings.map(i=>[i.id,i]));
export const codeSchema=z.strictObject({
  selected:z.array(z.string().max(80).refine(v=>species.has(v))).max(species.size)
    .refine(ids=>new Set(ids).size===ids.length),
  equipped:z.array(z.string().max(80).refine(v=>inventory.has(v))).max(inventory.size)
    .refine(ids=>new Set(ids.map(id=>inventory.get(id)?.slot)).size===ids.length),
  layout:placements,
  timeOfDay:z.enum(['auto','dawn','day','dusk','night']),
  weather:weatherMode,density:z.number().int().min(1).max(100),speed:z.number().min(.1).max(3)
}).refine(scene=>scene.layout.every(p=>scene.equipped.includes(p.id)));
export type SceneDraft=z.infer<typeof codeSchema>;
export type Template='lagoon'|'harbour'|'polar';
export function draftOf(tank:Settings,equipped:readonly string[],weather:WeatherMode):SceneDraft{
  const {density,speed,selected}=tank;
  return {selected:[...selected],equipped:[...equipped],layout:activeLayout(tank.layout,equipped),
    timeOfDay:tank.timeOfDay??'auto',weather,density,speed};
}
// This checksum detects copy errors. Catalog and wallet checks below enforce permissions.
function check(body:string){
  let hash=0x811c9dc5;
  for(let i=0;i<body.length;i++)hash=Math.imul(hash^body.charCodeAt(i),0x01000193);
  return (hash>>>0).toString(36);
}
export function sceneCode(scene:SceneDraft) {
  // Construct a fresh list of fields. Calling code may hold a larger snapshot.
  const {selected,equipped,layout,timeOfDay,weather,density,speed}=scene;
  const data=codeSchema.parse({selected,equipped,layout:activeLayout(layout,equipped),timeOfDay,weather,density,speed});
  const body=btoa(JSON.stringify(data)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  return 'WT4.'+check(body)+'.'+body;
}
export function decodeScene(raw:string):SceneDraft {
  if(raw.length>16384)throw Error('size');
  const match=/^WT4\.([a-z0-9]{1,8})\.([0-9a-zA-Z_-]+)$/.exec(raw.replace(/\s/g,''));
  if(!match||match[1]!==check(match[2]))throw Error('checksum');
  const json=atob(match[2].replaceAll('-','+').replaceAll('_','/'));
  return codeSchema.parse(JSON.parse(json));
}
export function importPlan(raw:string,current:SceneDraft,unlocked:readonly string[],owned:readonly string[]) {
  const draft=decodeScene(raw);
  const missingFish=draft.selected.filter(id=>!unlocked.includes(id));
  const missingGoods=draft.equipped.filter(id=>!owned.includes(id));
  const selected=draft.selected.filter(id=>unlocked.includes(id));
  const equipped=draft.equipped.filter(id=>owned.includes(id));
  const delta=(before:string[],after:string[])=>({
    plus:after.filter(id=>!before.includes(id)),minus:before.filter(id=>!after.includes(id))
  });
  const layout=activeLayout(draft.layout,equipped);
  const adjusted=equipped.filter(id=>{
    if(!current.equipped.includes(id))return false;
    const a=current.layout.find(item=>item.id===id), b=layout.find(item=>item.id===id);
    return a?.x!==b?.x||a?.foot!==b?.foot||a?.scale!==b?.scale||a?.layer!==b?.layer||a?.flip!==b?.flip;
  });
  return {draft:{...draft,selected,equipped,layout},adjusted,
    fish:delta(current.selected,selected),items:delta(current.equipped,equipped),missingFish,missingGoods};
}

const round=(x:number)=>Math.round(x*1000)/1000;
export function boundProp(scene:SceneDraft,id:string,patch:Partial<Placement>,aspect:number):Placement{
  const item=inventory.get(id);
  const theme=scene.equipped.find(key=>key.startsWith('water-'))??'base';
  const home=item&&anchorFor(id,item.slot,theme,aspect);
  if(!item||!home)throw Error('Not a movable prop');
  const base=scene.layout.find(p=>p.id===id)??{x:home.x,foot:home.foot,scale:1,layer:home.layer,flip:false};
  const request={...base,...patch,id};
  request.scale=round(Math.max(.65,Math.min(1.55,request.scale)));
  const at=anchorFor(id,item.slot,theme,aspect,request)!;
  return {...request,x:round(at.x),foot:round(at.foot)};
}
export function replaceProp(scene:SceneDraft,item:Placement){
  return {...scene,layout:[...scene.layout.filter(v=>v.id!==item.id),item]};
}
// Compare against the original even when the bounded undo queue has dropped it.
// The order in which furniture was edited has no visual significance.
export function sameScene(a:SceneDraft,b:SceneDraft){
  return a===b||a.density===b.density&&a.speed===b.speed&&a.weather===b.weather&&a.timeOfDay===b.timeOfDay
    &&a.selected.join(' ')===b.selected.join(' ')&&a.equipped.join(' ')===b.equipped.join(' ')
    &&sameLayout(a.layout,b.layout,a.equipped);
}

type Footprint={left:number;right:number;top:number;bottom:number;area:number};
function overlap(a:Footprint,b:Footprint){
  const dx=Math.min(a.right,b.right)-Math.max(a.left,b.left);
  const dy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
  return dx>0&&dy>0?dx*dy/Math.min(a.area,b.area):0;
}

export function applyTemplate(scene:SceneDraft,template:Template):SceneDraft{
  const still=scene.equipped.filter(id=>!id.startsWith('water-')&&!id.startsWith('frame-'));
  const theme=scene.equipped.find(key=>key.startsWith('water-'))??'base';
  const aspect=16/9;
  const framed=scene.equipped.some(id=>inventory.get(id)?.slot==='frame');
  const base=(id:string)=>anchorFor(id,inventory.get(id)!.slot,theme,aspect)!;
  still.sort((a,b)=>base(b).size-base(a).size);
  // Compose the two banks first. Smaller pieces fill gaps around their painted
  // silhouettes, accounting for the same ground clamps as the actual renderer.
  const occupied:Footprint[]=[];
  const layout:Layout=still.map((id,i)=>{
    const slot=inventory.get(id)!.slot;
    const [,,,width,height]=tiles[id];
    const home=base(id);
    const right=template==='harbour'?i%3===1:template==='polar'?i%2===0:i%2===1;
    const rank=Math.floor(i/2);
    const inset=(template==='polar'?.144:.088)+.055*(rank%6);
    const target=right?1-inset:inset;
    const layer=i<2?'far':i<6?'mid':'near';
    const foot=layer==='far'?.63:layer==='mid'?.815:.901+.031*(rank%3);
    const scale=template==='harbour'?.89:template==='polar'?1.06:1;
    let best:Placement|undefined,box:Footprint|undefined,score=Infinity;
    for(const y of [foot,foot-.083,foot+.075,foot-.155]){
      for(let step=0;step<=38;step++){
        const x=step===0?target:.032+(step-1)*.0253;
        const request:Placement={id,x,foot:Math.min(y,framed?.945:.972),layer,scale,flip:(x>.5)!==(home.x>.5)};
        const a=anchorFor(id,slot,theme,aspect,request)!;
        const unit=a.size/Math.max(width,height);
        const w=unit*width/aspect,h=unit*height;
        const rect={left:a.x-w/2,right:a.x+w/2,top:a.foot-h,bottom:a.foot,area:w*h};
        const crowd=occupied.reduce((sum,r)=>sum+overlap(rect,r)**2,0);
        // Keep a clear channel above the central sand. Allow a little overlap at the edges.
        const cost=crowd*22+Math.abs(a.x-target)+.65*Math.abs(a.foot-foot)
          +((rect.top<.7&&rect.right>.41&&rect.left<.59)?1:0)
          +(framed&&(rect.left<.025||rect.right>.975)?.3:0);
        if(cost>=score)continue;
        score=cost;box=rect;
        best={...request,x:round(a.x),foot:round(a.foot)};
      }
    }
    occupied.push(box!);
    return best!;
  });
  if(template==='lagoon')return {...scene,layout,timeOfDay:'day',weather:'clear'};
  if(template==='harbour')return {...scene,layout,timeOfDay:'dusk',weather:'rain'};
  return {...scene,layout,timeOfDay:'night',weather:'aurora'};
}
