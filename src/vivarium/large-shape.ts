import {
  Bone, BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Group,
  MeshStandardMaterial, Skeleton, SkinnedMesh, Uint16BufferAttribute, Vector3,
} from 'three';

export type Point = readonly [number, number, number];
export type Skin = readonly [first: number, second: number, secondWeight: number];
export const solid = (bone: number): Skin => [bone, bone, 0];
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
export const smooth = (lo: number, hi: number, x: number) => {
  const t = clamp((x - lo) / (hi - lo));
  return t * t * (3 - 2 * t);
};
export const tau = 2 * Math.PI;

export function pigment(hex: number) { return new Color(hex); }
export function wash(base: Color, paint: Color, amount: number) {
  return base.clone().lerp(paint, clamp(amount));
}

/** Cubic interpolation with bounded monotone slopes. Keeps thin foil sections from inverting. */
export function profile(rows: readonly (readonly number[])[], u: number, column: number): number {
  let i = 0;
  while (i < rows.length - 2 && u > rows[i + 1][0]) i++;
  const a = rows[i], b = rows[i + 1], width = b[0] - a[0];
  const t = clamp((u - a[0]) / width), secant = (b[column] - a[column]) / width;
  const slope = (s: number) => s * secant <= 0 ? 0 : 2 * s * secant / (s + secant);
  const previous = rows[i - 1], next = rows[i + 2];
  const m0 = previous ? slope((a[column] - previous[column]) / (a[0] - previous[0])) : secant;
  const m1 = next ? slope((next[column] - b[column]) / (next[0] - b[0])) : secant;
  return mix(a[column], b[column], t*t*(3-2*t)) + width*t*(1-t)*(m0*(1-t) - m1*t);
}

interface Sample { point: Point; skin: Skin; color: Color; paint?: readonly [number, number]; }
export class PaintedAnimal {
  readonly object = new Group();
  readonly bones: Bone[] = [];
  private readonly rest: Point[] = [];
  private positions: number[] = [];
  private colors: number[] = [];
  private paintCoords: number[] = [];
  private indices: number[] = [];
  private skinIndices: number[] = [];
  private skinWeights: number[] = [];
  private roots: Bone[] = [];

  bone(name: string, point: Point, parent?: number): number {
    const bone = new Bone();
    bone.name = name;
    const pivot: Point = parent === undefined ? [0, 0, 0] : this.rest[parent];
    bone.position.set(point[0] - pivot[0], point[1] - pivot[1], point[2] - pivot[2]);
    if (parent === undefined) this.roots.push(bone);
    else this.bones[parent].add(bone);
    this.rest.push(point);
    this.bones.push(bone);
    return this.bones.length - 1;
  }
  /** Each loop is closed, skin weights and painted colour follow the same surface during a turn. */
  loft(rings: number, sides: number, sample: (t: number, a: number) => Sample) {
    const start = this.positions.length / 3;
    for (let r = 0; r <= rings; r++) {
      for (let k = 0; k < sides; k++) {
        const {point, color, skin, paint} = sample(r/rings, tau*k/sides);
        this.positions.push(...point);
        this.colors.push(color.r, color.g, color.b);
        this.paintCoords.push(paint?.[0] ?? -1, paint?.[1] ?? 0);
        this.skinIndices.push(skin[0], skin[1], 0, 0);
        this.skinWeights.push(1-skin[2], skin[2], 0, 0);
      }
    }
    const v = (r: number, k: number) => new Vector3().fromArray(this.positions, 3*(start+r*sides+k));
    const mid = Math.floor(rings / 2);
    const origin = v(mid, 0), axis = v(mid+1, 0).sub(origin);
    const radial = origin.clone().sub(v(mid, Math.floor(sides/2)));
    const outward = axis.cross(v(mid, 1).sub(origin)).dot(radial) > 0;
    for (let r=0; r<rings; r++) {
      for(let k=0; k<sides; k++) {
        const a=start+r*sides+k, b=start+r*sides+(k+1)%sides;
        if(outward) this.indices.push(a,a+sides,b, b,a+sides,b+sides);
        else this.indices.push(a,b,a+sides, b,b+sides,a+sides);
      }
    }
  }
  bead(at: Point, radius: Point, color: Color, bone: number) {
    this.loft(8, 14, (t, a) => {
      const polar = t*Math.PI, radial = Math.max(.001,Math.sin(polar));
      return {point: [at[0]+radius[0]*Math.cos(a)*radial, at[1]+radius[1]*Math.cos(polar), at[2]+radius[2]*Math.sin(a)*radial], color, skin: solid(bone)};
    });
  }
  stroke(points: Point[], radius: (t: number) => number, color: Color, skin: (p: Point,t:number)=>Skin, sides=7) {
    const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p)));
    const n = Math.max(8,points.length*3), frames = curve.computeFrenetFrames(n,false);
    const centers = curve.getSpacedPoints(n);
    this.loft(n,sides,(t,a) => {
      const i=Math.round(t*n), p=centers[i].clone(), w=radius(t);
      p.addScaledVector(frames.normals[i],w*Math.cos(a)).addScaledVector(frames.binormals[i],w*Math.sin(a));
      const point: Point = [p.x,p.y,p.z];
      return {point,color,skin:skin(point,t)};
    });
  }
  finish(name: string, paintedDetails?: string) {
    const mesh = new BufferGeometry();
    mesh.setAttribute('position',new Float32BufferAttribute(this.positions,3));
    if (paintedDetails) mesh.setAttribute('paintCoord', new Float32BufferAttribute(this.paintCoords, 2));
    mesh.setAttribute('color',new Float32BufferAttribute(this.colors,3));
    mesh.setAttribute('skinIndex',new Uint16BufferAttribute(this.skinIndices,4));
    mesh.setAttribute('skinWeight',new Float32BufferAttribute(this.skinWeights,4));
    mesh.setIndex(this.indices);
    // The live rig retains its bones; the temporary JS arrays can be released after baking.
    this.positions = [];
    this.colors = [];
    this.paintCoords = [];
    this.indices = [];
    this.skinIndices = [];
    this.skinWeights = [];
    mesh.computeVertexNormals();
    mesh.computeBoundingSphere();
    const material = new MeshStandardMaterial({vertexColors:true, roughness:.85, metalness:.015});
    material.onBeforeCompile = shader => {
      if (paintedDetails) {
        shader.vertexShader = 'attribute vec2 paintCoord; varying vec2 paintUV;\n'+shader.vertexShader;
        shader.vertexShader = shader.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\npaintUV=paintCoord;');
        shader.fragmentShader = 'varying vec2 paintUV;\n'+shader.fragmentShader;
        shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+paintedDetails);
      }
      shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance += .16 * diffuseColor.rgb;');
    };
    material.customProgramCacheKey = () => name;
    const model = new SkinnedMesh(mesh,material);
    model.name=name;
    model.add(...this.roots);
    model.bind(new Skeleton(this.bones));
    // Three's bind-pose culling sphere doesn't encompass every up/down wing pose near the viewport edge.
    model.frustumCulled=false;
    this.object.name=name;
    this.object.add(model);
    return this.object;
  }
}

/** Weights between two adjacent pivots on a fin, from root to tip. */
export function chainWeight(u: number, spans: readonly number[], bones: readonly number[]): Skin {
  if (u <= spans[0]) return solid(bones[0]);
  for (let i=1; i<spans.length; i++) {
    if (u < spans[i]) return [bones[i-1],bones[i],smooth(spans[i-1],spans[i],u)];
  }
  return solid(bones[bones.length-1]);
}

/** Accumulate phase from speed so a change of effort never jumps to a different key pose. */
export function strokeClock(offset: number) {
  let last = NaN, phase = offset;
  return (time: number, cyclesPerSecond: number) => {
    if (!Number.isFinite(last) || time < last || time-last>2) phase=offset+time*cyclesPerSecond*tau;
    else phase+=(time-last)*cyclesPerSecond*tau;
    last=time;
    return phase;
  };
}
