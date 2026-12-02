import {
  BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Float32BufferAttribute,
  Group, InstancedBufferAttribute, InstancedMesh, Mesh, Object3D,
  ShaderMaterial, UniformsLib, UniformsUtils, Vector3,
} from 'three';

const tau = 2 * Math.PI;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi));
const smooth = (v: number) => { const n = clamp(v, 0, 1); return n * n * (3 - 2 * n); };
type Point = [number, number, number];

/** Small surfaces sharing a material are assembled into one indexed mesh. */
class Surface {
  positions: number[] = [];
  colors: number[] = [];
  indices: number[] = [];
  private palette = new Map<string, Color>();

  vertex(point: Point, hex: string) {
    let color = this.palette.get(hex);
    if (!color) { color = new Color(hex); this.palette.set(hex, color); }
    this.positions.push(...point);
    this.colors.push(color.r, color.g, color.b);
    return this.positions.length / 3 - 1;
  }

  grid(rows: number, columns: number, sample: (v: number, u: number) => [Point, string]) {
    const begin = this.positions.length / 3;
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j <= columns; j++) {
        this.vertex(...sample(i / rows, j / columns));
        if (i === rows || j === columns) continue;
        const a = begin + i * (columns + 1) + j;
        const b = a + columns + 1;
        this.indices.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  }

  tube(curve: Point[], radius: (t: number) => number, color: string) {
    const up = new Vector3(0, 1, 0), right = new Vector3(1, 0, 0);
    const tangent = new Vector3(), n = new Vector3(), b = new Vector3();
    const points = curve.map(p => new Vector3(...p));
    this.grid(curve.length - 1, 5, (v, u) => {
      const i = Math.round(v * (curve.length - 1));
      tangent.subVectors(points[Math.min(i + 1, points.length - 1)], points[Math.max(0, i - 1)]).normalize();
      n.crossVectors(tangent, Math.abs(tangent.y) > .92 ? right : up).normalize();
      b.crossVectors(tangent, n);
      const point = points[i], nr = Math.cos(tau * u) * radius(v), br = Math.sin(tau * u) * radius(v);
      return [[point.x + nr * n.x + br * b.x, point.y + nr * n.y + br * b.y, point.z + nr * n.z + br * b.z], color];
    });
  }

  geometry() {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(this.positions, 3));
    g.setAttribute('color', new Float32BufferAttribute(this.colors, 3));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
}

function bellPoint(v: number, angle: number): Point {
  const theta = Math.max(.004, v) * 1.72;
  const scallop = smooth((v - .72) / .28) * Math.cos(angle * 16);
  const radius = .385 * Math.sin(theta) * (1 + .025 * scallop + .014 * Math.sin(angle * 3));
  return [radius * Math.cos(angle), .185 + .28 * Math.cos(theta) - .01 * scallop, .91 * radius * Math.sin(angle)];
}

const jellyVertex = `
  uniform float time, effort;
  varying vec3 ink, viewNormal, viewDir;
  #include <fog_pars_vertex>
  float squeeze(float clock) {
    float p = fract(clock / 2.65);
    return smoothstep(.02,.24,p) * (1. - smoothstep(.24,.85,p));
  }
  void main(){
    vec3 p = position;
    float lengthBelow = clamp((.16-p.y)/.55,0.,1.);
    float beat = squeeze(time-.24*lengthBelow);
    float rim = clamp((.49-p.y)/.35,0.,1.);
    float narrowing = 1.-(.115+.045*effort)*beat*rim;
    p.xz *= narrowing;
    p.y += .046*beat*rim;
    p.x += .065*lengthBelow*lengthBelow*sin(time*2.18 + lengthBelow*4.7 + position.z*8.);
    p.z += .041*lengthBelow*lengthBelow*cos(time*1.5 + lengthBelow*5.2 + position.x*9.);
    ink = color; viewNormal = normalize(normalMatrix*normal);
    vec4 mvPosition=modelViewMatrix*vec4(p,1.);
    viewDir = -mvPosition.xyz; gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
  }`;
const jellyFragment = `
  uniform float alpha, isBell;
  varying vec3 ink, viewNormal, viewDir;
  #include <fog_pars_fragment>
  void main(){
    vec3 n=normalize(viewNormal), v=normalize(viewDir);
    float edge=pow(1.-abs(dot(n,v)),2.);
    vec3 key=normalize(vec3(-.4,.74,.54));
    float light=.68+.32*abs(dot(n,key));
    float sheen=pow(max(dot(n,normalize(key+v)),0.),9.);
    vec3 col=ink*light + (.025+.18*isBell)*edge*vec3(.63,.86,1.)
             + .18*sheen*isBell*vec3(.8,1.,1.);
    gl_FragColor=vec4(col,alpha+edge*.26*isBell);
    #include <fog_fragment>
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

function jellyMaterial(alpha: number, isBell: boolean) {
  return new ShaderMaterial({
    uniforms: UniformsUtils.merge([UniformsLib.fog, {
      alpha: {value: alpha}, isBell: {value: isBell ? 1 : 0}, time: {value: 0}, effort: {value: .5},
    }]),
    vertexShader: jellyVertex, fragmentShader: jellyFragment, vertexColors: true,
    side: DoubleSide, transparent: true, depthWrite: false, fog: true, forceSinglePass: true,
  });
}

export function createJelly() {
  const canopy = new Surface(), tissue = new Surface();
  canopy.grid(15, 64, (v, u) => [
    bellPoint(v, u * tau),
    v < .24 ? '#f4d9ee' : v < .58 ? '#d8d2f9' : v < .8 ? '#b6a8e3' : '#d3b6ef',
  ]);
  // A scalloped rim, fine radial canals and four horseshoes identify a moon jelly.
  const rim = Array.from({length: 97}, (_, i) => bellPoint(.99, tau * i / 96));
  tissue.tube(rim, () => .0045, '#decbea');
  for (let k = 0; k < 16; k++) {
    const a = k * tau / 16;
    const vein = Array.from({length: 13}, (_, j) => {
      const v = .38 + .57 * j / 12;
      const p = bellPoint(v, a + .045 * Math.sin(j / 3 + k));
      p[1] -= .009;
      return p;
    });
    tissue.tube(vein, v => .0025 * (.38 + .62 * v), '#f6d1e5');
  }
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + .3;
    const curve = Array.from({length: 21}, (_, i): Point => {
      const q = .68 + 4.92 * i / 20;
      const x = .096 + .067 * Math.cos(q), z = .050 * Math.sin(q);
      return [x * Math.cos(a) - z * Math.sin(a), .372 - .65 * (x*x + z*z), x * Math.sin(a) + z * Math.cos(a)];
    });
    tissue.tube(curve, v => .009 + .004 * Math.sin(v * Math.PI), '#dc8bbe');
    tissue.grid(24, 4, (v, u) => {
      const spin = a + v * 2.7;
      const r = .058 + .032 * Math.sin(v * 5 + k);
      const fold = Math.sin(v * 24 + k * 1.4);
      const width = .090 * Math.pow(1 - v, .62) * (.8 + .25 * fold) + .002;
      const side = width * (u * 2 - 1);
      return [[r * Math.cos(spin) - side * Math.sin(spin),
        .21 - v * (.60 + .037 * Math.sin(k*2)) + .014 * Math.cos(u*tau+v*22),
        r * Math.sin(spin) + side * Math.cos(spin) + .012 * Math.sin(v * 17 + u * 3)],
        u < .24 || u > .76 ? '#f8cde3' : fold < -.3 ? '#b89ed8' : '#debbec'];
    });
  }
  for (let k = 0; k < 32; k++) {
    const a = k*tau/32, origin = bellPoint(.97, a);
    const length = .055 + .03 * (1 + Math.sin(k * 1.93));
    const strand = Array.from({length: 6}, (_, i): Point => {
      const u = i / 5;
      return [origin[0] * (1 + .03*u), origin[1] - length*u, origin[2] * (1 + .03*u)];
    });
    tissue.tube(strand, t => .0035 * (1 - .78*t), '#d9cbf2');
  }
  const object = new Group(), animal = new Group();
  object.name = 'moon-jelly';
  const outer = jellyMaterial(.43, true), inner = jellyMaterial(.91, false);
  animal.add(new Mesh(tissue.geometry(), inner), new Mesh(canopy.geometry(), outer));
  object.add(animal);
  function animate(time: number, effort: number, turn: number) {
    outer.uniforms.time.value = inner.uniforms.time.value = time;
    outer.uniforms.effort.value = inner.uniforms.effort.value = clamp(effort, 0, 1);
    const t = time / 2.65;
    // Fast contraction lifts the bell, then it coasts while refilling.
    animal.position.y = .049*Math.sin(tau*t-.94) + .012*Math.sin(2*tau*t-2.2);
    animal.rotation.set(.31+.075*Math.sin(time*.45), .13*Math.sin(time*.18), .06*Math.sin(time*.51)+clamp(turn,-1,1)*.06);
  }
  animate(0, .5, 0);
  return {object, animate};
}

function sardineGeometry() {
  const s = new Surface();
  // The narrower caudal peduncle, keeled belly and blunt forehead give a pilchard silhouette.
  const rings = [
    [-.37,.007,.012,.006],[-.33,.026,.032,.004],[-.26,.05,.063,0],
    [-.15,.082,.106,-.002],[0,.097,.130,0],[.14,.085,.124,.003],
    [.25,.069,.092,.010],[.32,.05,.061,.015],[.375,.013,.025,.007],[.39,.002,.004,.002],
  ];
  s.grid(rings.length-1,24,(v,u)=>{
    const [x,zr,yr,cy]=rings[Math.round(v*(rings.length-1))];
    const a=u*tau, h=Math.cos(a);
    const color=h>.64?'#315669':h>.18?'#598e9c':h>-.05?'#a4e3e4':h>-.32?'#87acbc':'#cededc';
    return [[x,cy+yr*h,zr*Math.sin(a)],color];
  });
  // Thin embossed fin surfaces with pointed free edges.
  function fin(base: Point, tip: Point, end: Point, ridge: Point) {
    const a=s.vertex(base,'#597d89'), b=s.vertex(tip,'#355e73'), c=s.vertex(end,'#a8c6c5'), d=s.vertex(ridge,'#93bac1');
    s.indices.push(a,d,b,b,d,c,c,d,a);
  }
  fin([-.29,.02,0],[-.54,.145,-.012],[-.455,.01,0],[-.413,.057,.006]);
  fin([-.29,-.015,0],[-.525,-.115,-.007],[-.455,.01,0],[-.42,-.046,.007]);
  fin([-.13,.087,0],[-.13,.174,-.014],[.012,.127,0],[-.08,.129,.01]);
  fin([-.23,-.072,0],[-.22,-.103,.006],[-.13,-.095,0],[-.18,-.079,.01]);
  for (const side of [-1,1]) {
    fin([.16,-.027,side*.084],[.035,-.10,side*.109],[.157,-.05,side*.084],[.12,-.065,side*.10]);
    for (const [z,r,color] of [[.071,.024,'#e8cd99'],[.074,.0155,'#233144'],[.076,.005,'#f2f7e8']] as const) {
      s.grid(1,12,(v,u)=>[[.251+Math.cos(u*tau)*v*r,.036+Math.sin(u*tau)*v*r,side*z],color]);
    }
    const gill: Point[]=[[.198,.076,side*.062],[.169,.040,side*.082],[.158,.003,side*.085],[.17,-.042,side*.075]];
    s.tube(gill,()=>.0035,'#688b94');
  }
  return s.geometry();
}

const fishVertex = `
  attribute vec2 swim;
  varying vec3 ink, viewNormal, viewDir;
  #include <fog_pars_vertex>
  void main(){
    vec3 p=position;
    float aft=clamp((.24-p.x)/.78,0.,1.);
    float wave=swim.x+aft*3.8;
    p.z+=sin(wave)*aft*aft*(.052+.115*swim.y);
    vec3 n=normal;
    n.x+=n.z*cos(wave)*aft*.19;
    ink=color;viewNormal=normalize(normalMatrix*mat3(instanceMatrix)*n);
    vec4 mvPosition=modelViewMatrix*instanceMatrix*vec4(p,1.);
    viewDir=-mvPosition.xyz;gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
  }`;
const fishFragment = `
  varying vec3 ink, viewNormal, viewDir;
  #include <fog_pars_fragment>
  void main(){
    vec3 n=normalize(viewNormal), v=normalize(viewDir);if(!gl_FrontFacing)n=-n;
    vec3 light=normalize(vec3(-.33,.78,.59));
    float diffuse=.83+.17*max(dot(n,light),0.);
    float flash=.25*pow(max(dot(n,normalize(light+v)),0.),18.);
    gl_FragColor=vec4(ink*diffuse+vec3(.68,.9,1.)*flash,1.);
    #include <fog_fragment>
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

interface Minnow {
  position: Vector3; velocity: Vector3; acceleration: Vector3; homeOffset: Vector3;
  scale: number; beat: number; noticeAt: number; feeding: number;
}

export function createSchool(density = 24) {
  const count = 20 + Math.round(clamp(density, 0, 100) * .28);
  const object = new Group();
  const geometry = sardineGeometry();
  const swim = new InstancedBufferAttribute(new Float32Array(count*2), 2).setUsage(DynamicDrawUsage);
  geometry.setAttribute('swim', swim);
  const material = new ShaderMaterial({uniforms:UniformsUtils.merge([UniformsLib.fog]), vertexShader:fishVertex,
    fragmentShader:fishFragment, vertexColors:true, side:DoubleSide, fog:true});
  const mesh = new InstancedMesh(geometry, material, count);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  // The school changes its shape and position every frame.
  mesh.frustumCulled = false;
  object.name='silver-sardine-school';
  object.add(mesh);
  const matrix = new Object3D(), anchor = new Vector3(), targetPoint = new Vector3();
  const dest = new Vector3(), sep = new Vector3(), align = new Vector3(), cohort = new Vector3();
  const recentClick = new Vector3();
  let activeTarget = false;
  const members: Minnow[] = [];
  for (let i=0; i<count; i++) {
    const longitude=i*2.399963, vertical=1-2*(i+.5)/count;
    const r=Math.sqrt(1-vertical*vertical)*(.65+.35*((i*17)%count)/count);
    const slot = new Vector3(1.12*r*Math.cos(longitude), .47*vertical, .67*r*Math.sin(longitude));
    members.push({position:slot.clone().add(new Vector3(3.38,1.78,-.83)),
      homeOffset:slot, velocity:new Vector3(-.28, .02*Math.cos(i), .08), acceleration:new Vector3(),
      scale:.34+.16*((i*13)%count)/count, beat:i*1.94, noticeAt:0, feeding:0});
  }
  function update(dt: number, time: number, whaleWorld: Vector3, target: Vector3|null, horizontalFit = 1) {
    dt = clamp(dt, 0, .06);
    if (target && (!activeTarget || recentClick.distanceToSquared(target)>.0004)) {
      recentClick.copy(target);
      const ranked = [...members].sort((a,b)=>a.position.distanceToSquared(target)-b.position.distanceToSquared(target));
      ranked.forEach((fish,rank)=>{fish.noticeAt=time+.07+.05*rank;fish.feeding=0;});
    }
    activeTarget = target !== null;
    anchor.set(3.52*Math.cos(time*.14+.22)-.05, 1.59+.43*Math.sin(time*.23+.28)+.11*Math.cos(time*.42),
      -1.19+.57*Math.sin(time*.17+.63));
    for (let i=0; i<count; i++) {
      const fish=members[i], p=fish.position, v=fish.velocity;
      const responding=activeTarget && time>=fish.noticeAt;
      fish.feeding += ((responding?1:0)-fish.feeding)*(1-Math.exp(-(responding?4.1:1.5)*dt));
      const f=fish.feeding, phase=i*2.399963;
      dest.copy(anchor).add(fish.homeOffset);
      dest.x += .12*Math.sin(time*.65+phase);
      dest.y += .075*Math.cos(time*.74+phase);
      targetPoint.copy(recentClick);
      targetPoint.x += .33*Math.cos(phase+time*.58)+fish.homeOffset.x*.42;
      targetPoint.y += .22*Math.sin(phase+time*.6)+fish.homeOffset.y*.55;
      targetPoint.z += fish.homeOffset.z*.7+.23*Math.sin(phase+time*.41);
      dest.lerp(targetPoint, f);
      sep.set(0,0,0); align.set(0,0,0); cohort.set(0,0,0);
      let neighbours=0;
      for (let j=0; j<count; j++) {
        if (j===i) continue;
        const other=members[j], dx=p.x-other.position.x, dy=p.y-other.position.y, dz=p.z-other.position.z;
        const d2=dx*dx+dy*dy+dz*dz;
        if (d2>.81) continue;
        neighbours++;
        align.add(other.velocity);cohort.add(other.position);
        if(d2<.0729 && d2>1e-7){
          const d=Math.sqrt(d2), push=4.5*(.27-d)/d;
          sep.x+=dx*push;sep.y+=dy*push;sep.z+=dz*push;
        }
      }
      const force=fish.acceleration.copy(dest).sub(p).multiplyScalar(1.27+f*.08);
      force.clampLength(0, .92+1.69*f);
      if(neighbours){
        align.multiplyScalar(1/neighbours).sub(v);
        cohort.multiplyScalar(1/neighbours).sub(p);
        force.addScaledVector(align,.28).addScaledVector(cohort,.12);
      }
      force.add(sep);
      const wx=(p.x-whaleWorld.x)/1.45, wy=(p.y-whaleWorld.y)/.83, wz=(p.z-whaleWorld.z)/.91;
      const d=Math.max(.001, Math.hypot(wx,wy,wz));
      if(d<1.75){
        const repulsion=(1.75-d)*(1.75-d)/d;
        force.x+=wx*repulsion*.8;force.y+=wy*repulsion*1.8;force.z+=wz*repulsion*1.7;
      }
      force.sub(v).multiplyScalar(3.1).clampLength(0,5.8);
    }
    for (let i=0; i<count; i++) {
      const fish=members[i], v=fish.velocity, p=fish.position;
      v.addScaledVector(fish.acceleration,dt).clampLength(0,3.05);
      p.addScaledVector(v,dt);
      p.set(clamp(p.x,-6.65,6.65),clamp(p.y,-2.95,2.95),clamp(p.z,-2.9,1.95));
      const speed=v.length();
      const vx=v.x*horizontalFit;
      const yaw=-Math.atan2(v.z,vx), pitch=Math.atan2(v.y,Math.hypot(vx,v.z));
      const bank=clamp((v.x*fish.acceleration.z-v.z*fish.acceleration.x)*.18,-.38,.38);
      matrix.position.set(p.x*horizontalFit, p.y, p.z);
      matrix.rotation.set(bank, yaw, pitch, 'YZX');
      matrix.scale.setScalar(fish.scale);
      matrix.updateMatrix();
      mesh.setMatrixAt(i,matrix.matrix);
      const effort=clamp(speed/2.5,0,1);
      fish.beat+=dt*(5.8+9*effort+.34*Math.sin(i));
      swim.setXY(i,fish.beat,effort);
    }
    mesh.instanceMatrix.needsUpdate=true;swim.needsUpdate=true;
  }
  update(0,0,new Vector3(100,100,100),null);
  return {object, update};
}
