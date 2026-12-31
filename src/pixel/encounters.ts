import type {WeatherMode,WeatherKind} from "./weather.ts";
import {getEncounters} from '../symbiosis.ts';
import {SHOP_ITEMS} from '../shop-catalog.ts';
import type {Inhabitant} from './ecosystem.ts';
import {turnToCourse} from './motion.ts';
import {anchorFor,type Anchor} from './reef-layout.ts';
import type {TimeOfDay} from '../collection.ts';

import type {Layout} from '../placements.ts';
import type {ReefLook} from '../reef.ts';
export interface PixelTankOptions {
  /** Decorative signals only. These callbacks never add residents or grant rewards. */
  reef?:()=>ReefLook|undefined;
  friends?:()=>ReadonlyMap<string,number>|undefined;
  rarities?:ReadonlySet<string>;
  abyss?:number;
  layout?:Layout;
  onPass?:(x:number)=>void;
  weather?:WeatherMode;
  onWeather?:(id:WeatherKind)=>void;
  isVisible?:()=>boolean;
  lighting?:TimeOfDay;
  revisit?:boolean;
  replay?:string;
  reducedMotion?:boolean;
  economical?:boolean;
  newYear?:boolean;
  onEncounter?:(id:string)=>void;
}
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
const ease=(x:number)=> {x=clamp(x,0,1);return x*x*(3-2*x);};
const tau=2*Math.PI;
type Link={source:Inhabitant, view:Inhabitant & {targetX:number;targetY:number}, rank:number};
type Moment={id:string, lead:Link[], guest?:Inhabitant, site?:Anchor, item?:string, slot?:string,
  start:number, length:number, blend:number, seen:boolean};

/**
 * Each encounter borrows its swimmers from the permanent exhibit. Their underlying gait and
 * feeding simulation continue, so a return to open water needs no respawn, pause or teleport.
 * Only participating swimmers need a separate display pose.
 */
export function createEncounters(source:Inhabitant[],selected:readonly string[],equipped:readonly string[],options:PixelTankOptions) {
  const rules=getEncounters(selected,equipped,options.revisit).filter(r=>!options.replay || options.replay===r.id);
  const theme=equipped.find(id=>id.startsWith('water-'))??'base';
  const linked=new Map<Inhabitant,Link>();
  const moments:Moment[]=[];
  for(const rule of rules){
    const [kind,partner]=rule.fish.map(id=>id.slice(id.indexOf('-')+1));
    const guest=source.find(a=>a.kind===partner);
    const lead=source.filter(a=>a.kind===kind).map((actor,rank)=>{
      const link=linked.get(actor)??{source:actor,view:{...actor,heading:{...actor.heading},targetX:actor.x,targetY:actor.y},rank};
      linked.set(actor,link);
      return link;
    });
    if(!lead.length || (partner&&!guest))continue;
    const item=rule.equipped[0], slot=SHOP_ITEMS.find(p=>p.id===item)?.slot;
    let start=options.replay?0:moments.length*2.3;
    // Revisit and the calf duet share the same calf. Let one complete before the other.
    for(const prior of moments)if(prior.lead[0]===lead[0])start=Math.max(start,prior.start+11);
    moments.push({id:rule.id,lead,guest,item,slot,start,length:options.replay?12:22+rules.length*2.3,blend:0,seen:false});
  }
  const residents=linked.size?source.map(r=>linked.get(r)?.view??r):source;
  let aspect=0, layout:Layout|undefined;
  const shot=options.replay?moments[0]:undefined;
  const zoom:Record<string,number>={
    home:3.55, cleaning:4, return:1.92, calf:1.88, silver:2.05, moon:2.46,
    sentinel:3.92, kelp:2.98, shell:4.15, wing:2.35, escort:3.22, jar:3.1,
    garden:2.84, mast:2.66, arches:2.39, chime:3.66, flying:2.24, silk:1.92,
    shimmer:2.38, spring:2.61,
  };
  const camera={x:0,y:0,scale:shot?zoom[shot.id]??2:1};
  function compose(m:Moment,dt:number){
    const focus=m.lead[0].view;
    const b=m.guest;
    const centerX=m.site?.x??b?.x??focus.x;
    const centerY=m.site?(m.site.foot-m.site.size*.66)*.93:b?.y??focus.y;
    // Keep the whole group in view. Do not follow the orbit of one schooling fish.
    const weight=m.lead.length>1?.11:m.site?.24:.46;
    const factor=dt>0?1-Math.exp(-dt*3.25):1;
    const pad=.5/camera.scale;
    const x=clamp(centerX+(focus.x-centerX)*weight-pad,0,1-2*pad);
    const y=clamp(centerY+(focus.y-centerY)*weight-pad,0,.93-2*pad);
    camera.x+=(x-camera.x)*factor;
    camera.y+=(y-camera.y)*factor;
  }
  function update(t:number,dt:number,screen:number,ratio:number,foodAge:number) {
    if(!moments.length)return;
    const resized=ratio!==aspect||options.layout!==layout;
    layout=options.layout;
    aspect=ratio;
    for(const link of linked.values()) {
      const {view,source:s}=link;
      view.targetX=s.x;view.targetY=s.y;
      view.phase=s.phase;view.depth=s.depth;
      view.z=s.z;view.width=s.width;view.exposed=s.exposed;
    }
    for(const m of moments){
      if(resized && m.item&&m.slot)m.site=anchorFor(m.item,m.slot,theme,aspect/.93,layout?.find(p=>p.id===m.item));
      const elapsed=t-m.start;
      const age=options.reducedMotion?5.6:elapsed%m.length;
      const curious=m.id==='silver'||m.id==='home'||m.id==='mast'||m.id==='garden';
      const settle=curious?1-ease((5-foodAge)/1.4):1;
      const w=m.blend=ease(age/3.7)*(1-ease((age-6.6)/4))*settle;
      if(!w && !m.site)continue;
      const b=m.guest;
      const site=m.site;
      const x=site?.x??b?.x??.5, y=site?site.foot*.93:b?.y??.5;
      const size=(site?.size??b?.width??.08)*.93;
      const a=age-3.7;
      const sin=Math.sin(a*1.7), cos=Math.cos(a*1.7);
      for(const {source:s,view:p,rank:i} of m.lead){
        // Food briefly takes precedence over an encounter. A startled shoal then reforms.
        const strength=w;
        // A paired animal lives around its shelter. It should not cross the width of
        // the pane at sprint speed each time the kelp sways or the vent starts to bubble.
        if(site&&(m.id==='kelp'||m.id==='spring'||m.id==='wing'||m.id==='garden'||m.id==='mast')){
          const extent=m.id==='kelp'?.059:m.id==='wing'?.18:.102;
          const side=x<.5?1:-1;
          p.targetX+=(x+side*extent*(1.25+.6*Math.sin(t*.42-i*.73))/aspect-s.x)*settle;
          p.targetY+=(y-size*.68-.065+.04*Math.cos(t*.57+i*.91)-s.y)*settle;
        }
        let tx=s.x,ty=s.y;
        switch(m.id){
          case 'home':{
            const hide=ease((a+.5)/1.15)*(1-ease((a-1.18)/.72));
            tx=x+size*(.19*cos+.18*(1-hide))/aspect;
            ty=y-size*(.98+.20*sin-.53*hide);
            p.z=s.z-(s.z-.565)*hide;
            break;
          }
          case 'cleaning':
            tx=x-(.045+.007*Math.cos(a*5.2))/aspect;
            ty=y-size*.29+.009*Math.sin(a*4);
            break;
          case 'return':
            tx=.50+.185*Math.sin(a*.56);
            ty=.185-.046*cos;
            p.depth*=1+w*.51;
            break;
          case 'calf':
            // Follow the breathing arc beside the adult. Leave space for the calf's own turn.
            tx=x+.075*Math.sin(a*.54)/aspect;ty=y-.081+.017*sin;
            p.depth*=1+w*.26; break;
          case 'silver':{
            const side=i%2?1:-1;
            const offset=(Math.floor(i/2)%9)*.037;
            const along=.196-.102*a-offset;
            const lane=.027+.071*Math.exp(-along*along/.012)+.032*Math.floor(i/18);
            tx=x+along/aspect;ty=y+side*(lane+.008*Math.sin(i+t*2));
            p.z=.74+.013*(i%5); break;
          }
          case 'moon':
            tx=.233+.044*Math.sin(age*.76);
            ty=.336-.095*Math.sin(a*.75)-.018*Math.sin(s.phase);
            p.depth*=1+w*.14;
            break;
          case 'sentinel':
            tx=x-.051/aspect;ty=y-.042*Math.max(0,Math.sin((a-.49)*3.4))**3;
            break;
          case 'kelp':
            tx=x+size*(.17+.035*Math.sin(t*.94))/aspect;ty=y-size*(.73+.05*cos);
            p.tilt=s.tilt+.12*w*Math.sin(t*.94);
            break;
          case 'shell':
            tx=x+(.028+.006*Math.cos(a*1.06))/aspect;ty=y;
            break;
          case 'wing':
            tx=x-(size*.53+.087*(1-Math.cos(a*.85)))/aspect;
            ty=y-size*.68-.048*sin;break;
          case 'escort':
            tx=x+.044*Math.sin(a*.7)/aspect;ty=y+.041+.006*sin;
            break;
          case 'jar':{
            const tuck=ease(a+.15)*(1-ease((a-1.44)/.69));
            tx=x+size*(.86-.72*tuck)/aspect;ty=y;
            p.z=s.z-(s.z-.55)*tuck; break;
          }
          case 'garden':
            tx=x+(.020*Math.cos(a*1.5)+.086*i)/aspect;
            ty=y-size*.91-.023+.043*Math.max(0,Math.sin(a*4.3-i))**2;
            p.z=.963;break;
          case 'mast':
            tx=x+(.09*Math.sin(a*1.12+i*.74))/aspect;
            ty=y-size*.75-.053*Math.cos(a+i*.83)-.034;
            p.z=.31+.31*(.5+.5*Math.sin(a*1.12+i*.74));break;
          case 'arches':
            tx=x+size*.47*Math.sin(a*.97)/aspect;
            ty=y-size*(.39+.13*Math.sin(a*1.43));
            p.z=.49;break;
          case 'chime':
            tx=x-.069/aspect;ty=y+.024*sin;
            break;
          case 'flying':
            tx=x+(.016+.042*i+.11*Math.sin(a*.62))/aspect;
            ty=y-.081-.066*Math.sin(a*2.1-i*1.5);break;
          case 'silk':{
            const n=Math.floor(i/2)+1;
            tx=x-(.079+n*.057)*Math.tanh(3*Math.cos(t*tau/41-.24))/aspect;
            ty=y+(i%2?1:-1)*(.025+n*.027)+.007*Math.sin(a-i*.41);
            p.z=.728-.011*n;break;
          }
          case 'shimmer':{
            const angle=i*2.399963+a*(.51+.055*(i%3));
            const ring=.074+.052*Math.exp(-((a-1)**2))+.022*Math.sin(i*73);
            tx=x+(Math.cos(angle)*ring+.14*Math.sin(a*.87-.8))/aspect;
            ty=y+.66*Math.sin(angle)*ring;break;
          }
          case 'spring':
            tx=x+.043*Math.sin(a*1.66)/aspect;
            ty=y-size*.79-.115-.067*Math.sin(a*1.28);
            p.z=.72;break;
        }
        p.targetX+=(tx-p.targetX)*strength;
        p.targetY+=(ty-p.targetY)*strength;
        // A single visit cannot instantaneously change the apparent depth of the whole school.
        if(m.id!=='home'&&m.id!=='jar')p.z=s.z+(p.z-s.z)*strength;
      }
    }
    for(const {view:p,source:s} of linked.values()){
      const margin=Math.min(.12,.49*p.width/aspect);
      const x=clamp(p.targetX,margin,1-margin),y=clamp(p.targetY,.054,.910);
      const dx=(x-p.x)*aspect, dy=y-p.y;
      // Limit abrupt reversals even if two wide-screen routes are at opposite ends of the tank.
      const cap=p.pelagicLayer ? .215 : p.anchored ? .16 : .48;
      const k=resized||!dt?1:Math.min(1,cap*dt/Math.max(.00001,Math.hypot(dx,dy)));
      p.x+=k*dx/aspect; p.y+=k*dy;
      if(s.kind==='seahorse'||s.kind==='jellyfish'||!dt){
        p.facing=s.facing;
        if(s.kind!=='seahorse')p.tilt=s.tilt;
        continue;
      }
      turnToCourse(p,dx*k/dt,dt,screen,p.width);
      const slope=clamp(Math.atan2(dy*k,Math.abs(dx)*k+.019*dt),-.49,.49);
      const weight=s.anchored?0:ease(Math.abs(p.x-s.x)/.025)*.81;
      const angle=s.tilt+(p.facing*slope-s.tilt)*weight;
      p.tilt+=(angle-p.tilt)*(1-Math.exp(-dt*7.2));
    }
    if(shot)compose(shot,resized?0:dt);
  }
  function draw(ctx:CanvasRenderingContext2D,w:number,h:number,t:number) {
    const u=Math.max(1,Math.round(h/480));
    for(const m of moments){
      if(m.blend<.1)continue;
      const lead=m.lead[0].view;
      if(m.blend>.90&&!m.seen){
        m.seen=true; options.onEncounter?.(m.id);
      }
      if(m.id!=='return'&&m.id!=='chime'&&m.id!=='moon')continue;
      ctx.save();
      const x=lead.x*w,y=lead.y*h;
      if(m.id==='return'){
        for(let i=0;i<3;i++){
          const px=Math.round(x-h*(.087+.037*i)),py=Math.round(y+h*(.008+.019*Math.sin(t*1.38+i*.74)));
          ctx.globalAlpha=m.blend*(.64+.36*Math.cos(t*2-i*.8));
          ctx.fillStyle='#ffda8e';ctx.fillRect(px-3*u,py,u*7,u);ctx.fillRect(px,py-u*3,u,u*7);
          ctx.fillStyle='#fffee6';ctx.fillRect(px-u,py-u,3*u,3*u);
        }
      }else if(m.id==='moon'){
        const age=((lead.phase/tau)%1+1)%1;
        ctx.fillStyle='#acefff';ctx.globalAlpha=m.blend*(1-age)*.78;
        const radius=(.34+age*.55)*lead.width*h;
        for(let j=0;j<34;j++){
          const a=j*tau/34;
          ctx.fillRect(Math.round(x+radius*Math.cos(a)),Math.round(y+age*h*.035+radius*.32*Math.sin(a)),2*u,u);
        }
      }else if(m.guest){
        const phase=.5+.5*Math.sin(t*4.2);
        for(const p of [lead,m.guest]){
          const r=Math.ceil(p.width*h*.76),cx=p.x*w,cy=p.y*h;
          const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,r);
          glow.addColorStop(0,p===lead?'#ffe798':'#bbfcff');glow.addColorStop(1,'#89ebff00');
          ctx.globalAlpha=m.blend*(p===lead?phase:1-phase);ctx.fillStyle=glow;ctx.fillRect(cx-r,cy-r,2*r,2*r);
        }
      }
      ctx.restore();
    }
  }
  return {residents,update,draw,camera};
}
