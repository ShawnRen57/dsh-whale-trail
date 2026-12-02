import * as THREE from 'three';
import {createWhale, createManta} from './large.ts';
import {createJelly, createSchool} from './small.ts';
import {createHabitat} from './habitat.ts';

type Animal = ReturnType<typeof createWhale>;
export interface Vivarium {
  prepare(): Promise<void>;
  resize(width: number, height: number): void;
  advance(dt: number, screenSeconds?: number): void;
  draw(): void;
  feed(x: number, y: number): void;
  typingBubble?(x: number, y: number): void;
  dispose(): void;
}

const path = (points: number[][]) => new THREE.CatmullRomCurve3(
  points.map(([x, y, z]) => new THREE.Vector3(x, y, z)), true, 'centripetal'
);
const whaleRoute = path([
  [-4.8, 2.13, -2.8], [-2.6, 2.44, -1.3], [0.55, 2.25, 0.38],
  [2.5, 2.12, 1.02], [4.35, 1.87, -0.2], [4.85, 1.95, -2.55],
  [2.3, 2.2, -4.0], [-1.4, 2.18, -4.2], [-4.55, 1.52, -4.15], [-5.7, 1.48, -3.85],
]);
const mantaRoute = path([
  [5.75, -1.34, .02], [4.1, .05, .15], [2.7, .98, .78],
  [1.45, 1.73, .44], [1.18, 1.65, -.75], [2.7, 1.23, -2.4],
  [5.1, .56, -2.7], [6.05, -1.15, -1.38],
]);
const axisUp = new THREE.Vector3(0, 1, 0);

function swimmer(animal: Animal, curve: THREE.CatmullRomCurve3, duration: number, scale: number, isRay: boolean) {
  const point = new THREE.Vector3(), tangent = new THREE.Vector3(), ahead = new THREE.Vector3();
  const side = new THREE.Vector3(), up = new THREE.Vector3(), basis = new THREE.Matrix4();
  animal.object.scale.setScalar(scale);
  return (time: number, horizontalFit: number) => {
    const rhythm = time * Math.PI * 2 / (isRay ? 7 : 9);
    // The derivative of distance along the route also drives the propulsion cycle.
    const effort = .59 + .31 * Math.cos(rhythm);
    const distance = time / duration + .31 * Math.sin(rhythm) * (isRay ? 7 : 9) / (2 * Math.PI * duration);
    const t = distance % 1;
    curve.getPointAt(t, point);
    curve.getTangentAt(t, tangent);
    curve.getTangentAt((t + .022) % 1, ahead);
    point.x *= horizontalFit;
    tangent.x *= horizontalFit;
    ahead.x *= horizontalFit;
    tangent.normalize();
    ahead.normalize();
    const curvature = THREE.MathUtils.clamp(tangent.z * ahead.x - tangent.x * ahead.z, -1, 1);
    side.crossVectors(tangent, axisUp).normalize();
    up.crossVectors(side, tangent);
    basis.makeBasis(tangent, up, side);
    animal.object.position.copy(point);
    animal.object.quaternion.setFromRotationMatrix(basis);
    animal.object.rotateX(-curvature * (isRay ? .99 : .42) + (isRay ? .10 * Math.sin(rhythm * .5) : 0));
    animal.animate(time, effort, curvature);
  };
}

export function createVivarium(canvas: HTMLCanvasElement, selected: readonly string[], density: number, onArtworkReady?: () => void): Vivarium {
  const gl = canvas.getContext('webgl2', {alpha:false, antialias:true, powerPreference:'low-power'});
  if (!gl) throw Error('WebGL 2 is unavailable');
  const renderer = new THREE.WebGLRenderer({canvas, context:gl, antialias:true, alpha:false});
  renderer.debug.checkShaderErrors = false;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 75);
  camera.position.z = 13;
  scene.background = new THREE.Color(0x175574);
  scene.fog = new THREE.FogExp2(0x337e8c, .031);
  scene.add(new THREE.HemisphereLight(0xe6fffb, 0x7191a5, 1.85));
  const sun = new THREE.DirectionalLight(0xffeed1, 2);
  sun.position.set(-4, 8, 5);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x93dfe9, .8);
  rim.position.set(3, 4, -4);
  scene.add(rim);
  const tank = createHabitat(onArtworkReady);
  scene.add(tank.object);
  const ids = new Set(selected);
  let whale: ReturnType<typeof createWhale> | undefined, manta: ReturnType<typeof createManta> | undefined;
  let jelly: ReturnType<typeof createJelly> | undefined, school: ReturnType<typeof createSchool> | undefined;
  let swimWhale: ReturnType<typeof swimmer> | undefined, swimManta: ReturnType<typeof swimmer> | undefined;
  let canceled = false;
  const yieldForInput = () => new Promise<void>(resolve => setTimeout(resolve, 0));
  async function prepare() {
    await yieldForInput();
    if (canceled) return;
    if (ids.has('c8-bluewhale')) {
      whale = createWhale();
      scene.add(whale.object);
      swimWhale = swimmer(whale, whaleRoute, 32, 3.95, false);
      await yieldForInput();
    }
    if (canceled) return;
    if (ids.has('c5-manta')) {
      manta = createManta();
      scene.add(manta.object);
      swimManta = swimmer(manta, mantaRoute, 22, 2.65, true);
      await yieldForInput();
    }
    if (canceled) return;
    if (ids.has('c4-jellyfish')) {
      jelly = createJelly();
      jelly.object.scale.setScalar(1.24);
      scene.add(jelly.object);
    }
    if (ids.has('c3-sardines')) {
      school = createSchool(density);
      scene.add(school.object);
    }
    update(0);
    await yieldForInput();
    if (canceled) return;
    // Three's public compileAsync polls until every GPU program is ready.
    // Deferring disposal keeps polling valid if the page switches during compilation.
    compilation = renderer.compileAsync(scene, camera);
    try { await compilation; }
    finally {
      compilation = undefined;
      if (canceled) release();
    }
  }
  let compilation: Promise<THREE.Object3D> | undefined;
  const absentWhale = new THREE.Vector3(100, 100, -90);
  const ray = new THREE.Raycaster();
  const water = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const ndc = new THREE.Vector2(), target = new THREE.Vector3(), schoolWhale = new THREE.Vector3();
  let width = 0, height = 0, fit = 1, seconds = 0, feedUntil = -1;
  function update(dt: number) {
    seconds += dt;
    tank.animate(seconds);
    swimWhale?.(seconds, fit);
    swimManta?.(seconds, fit);
    if (jelly) {
      jelly.object.position.set(fit * (4.6 + .38 * Math.sin(seconds * .23)), -1.68 + .36 * Math.sin(seconds * .24), 1.05 + .36 * Math.cos(seconds * .25));
      jelly.object.rotation.z = -.12 + .10 * Math.cos(seconds * .33);
      jelly.animate(seconds, .65, 0);
    }
    if (school) {
      schoolWhale.copy(whale?.object.position ?? absentWhale);
      schoolWhale.x /= fit;
      school.update(dt, seconds, schoolWhale, seconds < feedUntil ? target : null, fit);
    }
  }
  canvas.dataset.panoramaRenderer = 'webgl2-vivarium';
  return {
    prepare,
    resize(w, h) {
      const dpr = Math.min(1.25, canvas.ownerDocument.defaultView?.devicePixelRatio || 1);
      const pixelsW = Math.max(1, Math.round(w * dpr)), pixelsH = Math.max(1, Math.round(h * dpr));
      if (w === width && h === height && canvas.width === pixelsW && canvas.height === pixelsH) return;
      width = w;
      height = h;
      camera.aspect = w / h;
      fit = camera.aspect / 1.88;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      tank.object.scale.x = fit;
      renderer.setSize(pixelsW, pixelsH, false);
      update(0);
    },
    advance: update,
    draw() { renderer.render(scene, camera); },
    feed(x, y) {
      if (!school) return;
      ndc.set(x * 2 - 1, 1 - y * 2);
      ray.setFromCamera(ndc, camera);
      if (!ray.ray.intersectPlane(water, target)) return;
      target.x = THREE.MathUtils.clamp(target.x / fit, -6.8, 6.8);
      target.y = THREE.MathUtils.clamp(target.y, -2.6, 3.1);
      feedUntil = seconds + 6;
    },
    dispose() {
      canceled = true;
      delete canvas.dataset.panoramaRenderer;
      if (!compilation) release();
    },
  };
  function release() {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    const textures = new Set<THREE.Texture>();
    scene.traverse(obj => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry) geometries.add(mesh.geometry);
      if (mesh.material) for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) materials.add(m);
      if (obj instanceof THREE.InstancedMesh) obj.dispose();
      if (obj instanceof THREE.SkinnedMesh) obj.skeleton.dispose();
    });
    for (const mat of materials) {
      for (const v of Object.values(mat)) if (v instanceof THREE.Texture) textures.add(v);
      if (mat instanceof THREE.ShaderMaterial) for (const u of Object.values(mat.uniforms)) if (u.value instanceof THREE.Texture) textures.add(u.value);
      mat.dispose();
    }
    geometries.forEach(g => g.dispose());
    textures.forEach(t => t.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
  }
}
