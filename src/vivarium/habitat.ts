import {
  BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group,
  Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, TextureLoader, Vector3,
} from 'three';
import lagoon from './lagoon.webp';
import leftReef from './reef-left.webp';
import rightReef from './reef-right.webp';

export {lagoon as lagoonPoster};

type Point = [x: number, y: number, z: number];

function noiseSource(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/** One draw for stone/coral and one for plants. Tint is painted in linear space. */
class ReefGeometry {
  private xyz: number[] = [];
  private rgb: number[] = [];
  private flex: number[] = [];
  triangle(a: Point, b: Point, c: Point, ca: Color, cb = ca, cc = ca, wa = 0, wb = 0, wc = 0) {
    this.xyz.push(...a, ...b, ...c);
    this.rgb.push(ca.r,ca.g,ca.b, cb.r,cb.g,cb.b, cc.r,cc.g,cc.b);
    this.flex.push(wa,wb,wc);
  }
  finish() {
    const geo = new BufferGeometry();
    geo.setAttribute('position',new Float32BufferAttribute(this.xyz,3));
    geo.setAttribute('color',new Float32BufferAttribute(this.rgb,3));
    geo.setAttribute('flex',new Float32BufferAttribute(this.flex,1));
    geo.computeBoundingSphere();
    return geo;
  }
}

const paint = (hex: string) => new Color(hex);
const mix = (a: Color, b: Color, amount: number) => a.clone().lerp(b, amount);
const add = (a: Point, b: Point): Point => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];

/** Worn flutes project beneath a narrow, lighter sediment cap. All sizes are in world units. */
function ledge(out: ReefGeometry, base: Point, radii: Point, seed: number, shaded = false) {
  const rand = noiseSource(seed);
  const [rx,h,rz] = radii;
  const count = 10 + Math.floor(rand()*3);
  const rimAngles = Array.from({length:count},(_,i) => (i+(rand()-.5)*.43)*2*Math.PI/count);
  const variation = rimAngles.map(()=>.88+rand()*.18);
  const yStep = rimAngles.map(()=>rand()*.12-.06);
  const flankShade = paint(shaded?'#133b56':'#184e61');
  const mid = paint(shaded?'#235569':'#367779');
  const lit = paint(shaded?'#5e8c86':'#91ae91');
  const gleam = paint(shaded?'#7ca69b':'#c4c799');
  const levels = [
    {r:.72, y:0, shift:-.06},
    {r:.94, y:.48, shift:-.02},
    {r:.98, y:.67, shift:.018},
    {r:.93, y:.78, shift:.02},
    {r:1, y:.84, shift:.045},
    {r:.945, y:1, shift:.035},
    {r:.38, y:1.025, shift:.005},
  ];
  const rings = levels.map(({r,y,shift})=>rimAngles.map((a,i):Point=>add(base,[
    rx*(Math.cos(a)*r*variation[i]!+shift),
    h*(y+yStep[i]!*.82)-rx*.048*Math.cos(a)*r,
    rz*Math.sin(a)*r*variation[i]!,
  ])));
  for(let k=0;k<rings.length-1;k++) {
    for(let i=0;i<count;i++) {
      const j=(i+1)%count, a=rimAngles[i]!;
      const light=(.5-.43*Math.cos(a)+.08*Math.sin(a));
      let color: Color;
      if(k<3) {
        color=mix(flankShade,mid,.07+.69*light+(k===1?.08:k===2?-.05:0));
      } else if(k===3) {
        color=mix(mid,lit,.20+.28*light);
      } else if(k===4) {
        color=mix(mid,lit,.33+.52*light);
      } else {
        color=mix(lit,gleam,.16+.37*light);
      }
      color.multiplyScalar(.94+rand()*.11);
      const lower=rings[k]!,upper=rings[k+1]!;
      const shadow=color.clone().multiplyScalar(k<4?.86:.94);
      out.triangle(lower[i]!,upper[i]!,lower[j]!,shadow,color,shadow);
      out.triangle(lower[j]!,upper[i]!,upper[j]!,shadow,color,color);
    }
  }
  const last=rings[rings.length-1]!;
  const top=add(base,[.007*rx,1.045*h,0]);
  for(let i=0;i<count;i++) out.triangle(top,last[i]!,last[(i+1)%count]!,mix(lit,gleam,.48));
}

/** A tapering sea-fan branch is a solid five-sided prism viewed from any direction. */
function branch(out: ReefGeometry, start: Point, end: Point, radius: number, tip: number, color: Color) {
  const axis=new Vector3(end[0]-start[0],end[1]-start[1],end[2]-start[2]).normalize();
  const across=new Vector3(-axis.y,axis.x,0).normalize();
  const normal=new Vector3().crossVectors(axis,across);
  const points=(origin:Point, r:number) => Array.from({length:5},(_,i):Point=>{
    const a=i*2*Math.PI/5, s=Math.sin(a)*r, c=Math.cos(a)*r;
    return add(origin,[across.x*c+normal.x*s,across.y*c+normal.y*s,across.z*c+normal.z*s]);
  });
  const low=points(start,radius), high=points(end,tip);
  for(let i=0;i<5;i++){
    const j=(i+1)%5;
    const tint=color.clone().multiplyScalar(.75+.22*(1+Math.cos(i*2*Math.PI/5)));
    out.triangle(low[i]!,high[i]!,low[j]!,tint);
    out.triangle(low[j]!,high[i]!,high[j]!,tint);
  }
}

function seaFan(out: ReefGeometry, base: Point, height: number, seed: number, palette: [string,string]) {
  const rand=noiseSource(seed),stem=paint(palette[0]),tip=paint(palette[1]);
  const grow=(start:Point, length:number, angle:number, radius:number, level:number)=>{
    const end=add(start,[Math.sin(angle)*length,Math.cos(angle)*length,(rand()-.49)*length*.27]);
    branch(out,start,end,radius,radius*.7,mix(stem,tip,level/5));
    if(level>=5)return;
    const left=.25+rand()*.31, right=.22+rand()*.34;
    grow(end,length*(.71+.09*rand()),Math.max(-1.12,angle-left),radius*.63,level+1);
    grow(end,length*(.69+.09*rand()),Math.min(1.10,angle+right),radius*.67,level+1);
  };
  grow(base,height*.31,-.13,height*.033,0);
  grow(base,height*.27,.45,height*.024,1);
}

function seaGrass(out: ReefGeometry, at: Point, height: number, count: number, seed: number) {
  const rand=noiseSource(seed);
  const shade=paint('#125965'), light=paint('#6dac8a'), core=paint('#a6bfa0');
  for(let blade=0;blade<count;blade++){
    const h=height*(.42+.64*rand());
    const width=h*(.027+.045*rand()), sweep=(rand()-.48)*h*.96;
    const base=add(at,[(rand()-.5)*height*.44,0,(rand()-.5)*height*.28]);
    const curl=rand()*5;
    const segments=9;
    let last:Point[]=[],lastW=0;
    for(let i=0;i<=segments;i++){
      const t=i/segments;
      const axis=add(base,[sweep*t**1.52+.075*h*t*Math.sin(4.4*t+curl),
        h*t-.14*Math.abs(sweep)*t*t,
        .15*h*t*Math.cos(2.9*t+curl)]);
      const rib=width*(.22+1.05*Math.sin(Math.PI*t))*(1-t**4);
      const ring:Point[]=[add(axis,[-rib,0,-rib*.18]), add(axis,[0,0,rib*.45]), add(axis,[rib,0,-rib*.48])];
      const w=t*t;
      if(last.length) {
        const edge=mix(shade,light,.12+.45*t);
        const center=mix(light,core,.17+.19*t);
        const back=mix(shade,light,.07+.22*t);
        out.triangle(last[0]!,ring[0]!,last[1]!,edge,edge,center,lastW,w,lastW);
        out.triangle(last[1]!,ring[0]!,ring[1]!,center,edge,center,lastW,w,w);
        out.triangle(last[1]!,ring[1]!,last[2]!,center,center,back,lastW,w,lastW);
        out.triangle(last[2]!,ring[1]!,ring[2]!,back,center,back,lastW,w,w);
      }
      last=ring;lastW=w;
    }
  }
}

function sceneryMaterial(time: {value:number}, plants: boolean) {
  const mat=new MeshBasicMaterial({vertexColors:true,side:DoubleSide,fog:false,toneMapped:false});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.stageTime=time;
    shader.vertexShader=shader.vertexShader.replace('#include <common>',
      '#include <common>\nattribute float flex;\nuniform float stageTime;\nvarying vec3 reefPos;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      reefPos=position;
      ${plants?`float phase=stageTime*.94+position.x*1.7+position.z*1.1-position.y*.55;
      transformed.x+=flex*(.075*sin(phase)+.025*sin(phase*1.83));
      transformed.z+=flex*.027*cos(phase*.81);`:''}`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',
      '#include <common>\nuniform float stageTime;\nvarying vec3 reefPos;')
      .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=reefPos.xz;
      float ripples=sin(p.x*8.6+p.y*13.4+sin(p.y*5.1+stageTime*.37)*1.45+stageTime*.59);
      float crossed=sin(p.y*15.0-p.x*6.5+sin(p.x*3.1-stageTime*.32)*1.8);
      float light=smoothstep(1.3,1.86,ripples+crossed);
      diffuseColor.rgb*=1.0+light*.15;`);
  };
  mat.customProgramCacheKey=()=>plants?'vivarium-kelp-1':'vivarium-rocks-1';
  return mat;
}

function waterBackdrop(time:{value:number}, onReady?: () => void) {
  const texture=new TextureLoader().load(lagoon,onReady);
  texture.colorSpace=SRGBColorSpace;
  const mat=new MeshBasicMaterial({map:texture,fog:false,depthWrite:false,depthTest:false,toneMapped:false});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.stageTime=time;
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','gl_Position=vec4(position.xy,0.99999,1.);');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float stageTime;')
      .replace('#include <map_fragment>',`vec2 waterUv=vMapUv;
      float surface=smoothstep(.86,1.0,waterUv.y);
      waterUv.x+=.0009*surface*sin(stageTime*.82+waterUv.x*42.);
      vec4 sampledDiffuseColor=texture2D(map,waterUv);
      float shaft=sin(waterUv.x*34.+waterUv.y*11.+sin(waterUv.x*19.)+stageTime*.24);
      float falloff=waterUv.y*waterUv.y*(1.-smoothstep(.36,.8,waterUv.x));
      sampledDiffuseColor.rgb*=1.+.035*shaft*falloff;
      diffuseColor*=sampledDiffuseColor;`);
  };
  const mesh=new Mesh(new PlaneGeometry(2,2),mat);
  mesh.name='Distant painted lagoon'; mesh.renderOrder=-100; mesh.frustumCulled=false;
  return mesh;
}

/** The illustrated faces follow the convex shelves and participate in the depth buffer. */
function paintedShelf(art: string, width: number, height: number, center: Point, onReady?: () => void) {
  const texture=new TextureLoader().load(art,onReady);
  texture.colorSpace=SRGBColorSpace;
  const geometry=new PlaneGeometry(width,height,14,10);
  const vertices=geometry.getAttribute('position');
  for(let i=0;i<vertices.count;i++){
    const u=vertices.getX(i)/width+.5, v=vertices.getY(i)/height+.5;
    vertices.setZ(i,.38*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)+.15*(1-v));
  }
  const material=new MeshBasicMaterial({map:texture,alphaTest:.38,fog:false,toneMapped:false});
  const mesh=new Mesh(geometry,material);
  mesh.position.set(...center);
  return mesh;
}

/** Near shelves really interrupt the swimmers' sight lines; the far pool is a single matte. */
export function createHabitat(onReady?: () => void) {
  const group=new Group();
  group.name='Lagoon habitat';
  const time={value:0};
  const reef=new ReefGeometry(), plants=new ReefGeometry();
  group.add(waterBackdrop(time,onReady));

  // Left: a tall fractured shelf, with a projecting lip and a split in the lower mass.
  ledge(reef,[-7.59,-4.02,.82],[2.04,2.01,.96],12,true);
  ledge(reef,[-7.23,-2.42,.84],[1.61,1.27,.80],23,true);
  ledge(reef,[-6.84,-1.69,1.02],[1.70,.58,.79],10);
  ledge(reef,[-6.20,-3.69,1.38],[1.42,1.41,.85],15);
  ledge(reef,[-5.65,-3.08,1.52],[1.11,.58,.71],71);
  ledge(reef,[-5.01,-3.67,1.68],[1.05,.49,.56],94);
  // Right: a smaller high spur hangs above a long, low ridge.
  ledge(reef,[7.44,-3.93,.53],[1.92,1.77,1.05],104,true);
  ledge(reef,[7.36,-2.67,.50],[1.25,1.43,.87],35,true);
  ledge(reef,[6.59,-3.34,1.15],[1.19,1.13,.78],27);
  ledge(reef,[5.77,-3.69,1.49],[1.49,.69,.91],58);
  ledge(reef,[4.60,-3.68,1.50],[.91,.38,.56],65);

  seaFan(reef,[-5.59,-2.48,1.57],.83,138,['#794651','#e39779']);
  seaFan(reef,[-6.32,-1.11,1.05],.63,70,['#70524e','#d49773']);
  seaFan(reef,[5.25,-3.02,1.55],.75,7,['#574f6e','#c08da6']);
  seaGrass(plants,[-6.89,-1.09,1.18],.74,13,62);
  seaGrass(plants,[-5.20,-2.51,1.59],.50,11,63);
  seaGrass(plants,[-5.07,-3.22,1.73],.75,13,64);
  seaGrass(plants,[5.88,-3.0,1.84],.66,14,32);
  seaGrass(plants,[4.33,-3.36,1.62],.48,9,34);

  const shelf=new Mesh(reef.finish(),sceneryMaterial(time,false)); shelf.name='Foreground reef and sea fans';
  const kelp=new Mesh(plants.finish(),sceneryMaterial(time,true)); kelp.name='Anchored sea grass';
  shelf.scale.set(1.08,.75,1);
  kelp.scale.copy(shelf.scale);
  shelf.position.y=kelp.position.y=-.8;
  group.add(shelf,kelp);
  group.add(paintedShelf(leftReef,4.24,4.26,[-6.12,-1.56,2.02],onReady));
  group.add(paintedShelf(rightReef,4.82,3.04,[5.76,-2.12,2.14],onReady));
  return {object:group,animate(seconds:number){time.value=seconds;}};
}
