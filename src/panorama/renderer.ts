import type { OceanEntity, OceanState } from './model.ts';
import type { AtlasArt } from '../client/panorama-art.ts';

export interface SceneArt {
  marine: Readonly<Record<string, AtlasArt>>;
  habitat: string;
}
export interface SceneImages {
  habitat?: HTMLImageElement;
  marine: Map<string, HTMLImageElement>;
}
export interface ScenePainter {
  draw(width: number, height: number, state: OceanState, reduced: boolean): void;
  dispose(): void;
}

function poseAt(entity: OceanEntity, art: AtlasArt, seconds: number, reduced: boolean) {
  if (reduced) return 0;
  const offset = entity.placement.route.at(-1)! + entity.phase;
  return ((seconds / entity.placement.period + offset) % 1) * art.frames;
}

function turnsSideways(entity: OceanEntity) {
  return !entity.fixed && entity.placement.rig !== 'jellyfish' && entity.placement.rig !== 'seahorse';
}

function horizontalScale(entity: OceanEntity) {
  if (!turnsSideways(entity)) return 1;
  const nativeDirection = entity.id === 'c4-moonfish' || entity.id === 'c8-oarfish' ? -1 : 1;
  // A turn foreshortens the body before it shows the opposite flank.
  const direction = entity.facing < 0 ? -1 : 1;
  return nativeDirection * direction * (.24 + .76 * Math.sin(Math.abs(entity.facing) * Math.PI / 2));
}

function reverseFlank(entity: OceanEntity) {
  if (!turnsSideways(entity)) return 0;
  const t = Math.min(1, Math.abs(entity.facing) / .32);
  return .5 * (1 - t * t * (3 - 2 * t));
}

function inDepthOrder() {
  let source: OceanEntity[] | undefined;
  let ordered: OceanEntity[] = [];
  return (state: OceanState) => {
    if (source !== state.entities) {
      source = state.entities;
      ordered = [...source].sort((a, b) => a.depth - b.depth);
    }
    return ordered;
  };
}

function softwarePainter(canvas: HTMLCanvasElement, art: SceneArt, images: SceneImages): ScenePainter | undefined {
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;
  const sorted = inDepthOrder();
  canvas.dataset.panoramaRenderer = 'canvas2d';
  return {
    draw(width, height, state, reduced) {
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      ctx.clearRect(0, 0, width, height);
      for (const entity of sorted(state)) {
        const atlas = art.marine[entity.id], image = images.marine.get(entity.id);
        if (!atlas || !image) continue;
        const cycle = poseAt(entity, atlas, state.seconds, reduced);
        const frame = Math.floor(cycle), next = (frame + 1) % atlas.frames, mix = cycle - frame;
        const size = entity.width * width / (1600 * Math.max(.1, atlas.bounds[2]!));
        const x = -size * atlas.anchor[0]!, y = -size * atlas.anchor[1]!, c = atlas.cell;
        const drawFrame = (i: number) => ctx.drawImage(image, (i % atlas.columns) * c,
          Math.floor(i / atlas.columns) * c, c, c, x, y, size, size);
        const opacity = entity.fixed ? 1 : .78 + entity.depth * .22;

        ctx.save();
        ctx.translate(entity.x * width / 1600, entity.y * height / 1000);
        ctx.rotate(entity.angle);
        ctx.scale(horizontalScale(entity), 1);
        // Keep opaque bodies solid while the lightweight fallback blends to the incoming pose.
        ctx.globalAlpha = opacity;
        if (mix < .999) drawFrame(frame);
        if (mix > .001) {
          ctx.globalAlpha = opacity * mix;
          drawFrame(next);
        }
        ctx.restore();
      }
    },
    dispose() { delete canvas.dataset.panoramaRenderer; },
  };
}

const VERTEX_SHADER = `
attribute vec3 strip;
uniform vec2 origin;
uniform vec4 axes;
uniform vec2 anchor;
uniform vec4 cells;
uniform float blend;
uniform float reverse;
varying highp vec2 coordA;
varying highp vec2 coordB;
void main() {
  vec2 local = strip.xy - anchor;
  gl_Position = vec4(origin + axes.xy * local.x + axes.zw * local.y, 0.0, 1.0);
  // Follow each painted body's centreline while moving between neighbouring poses.
  float shift = strip.z * (1. - 2. * reverse);
  coordA = (cells.xy + vec2(strip.x, strip.y - shift * blend)) / vec2(3., 2.);
  coordB = (cells.zw + vec2(strip.x, strip.y + shift * (1.0-blend))) / vec2(3., 2.);
}`;
const FRAGMENT_SHADER = `
precision highp float;
uniform sampler2D atlas;
uniform vec4 cells;
uniform vec2 inset;
uniform float blend;
uniform float opacity;
uniform float reverse;
varying highp vec2 coordA;
varying highp vec2 coordB;
void main() {
  vec2 cellSize = vec2(1./3., .5);
  vec2 a = clamp(coordA, cells.xy * cellSize + inset, (cells.xy + 1.) * cellSize - inset);
  vec2 b = clamp(coordB, cells.zw * cellSize + inset, (cells.zw + 1.) * cellSize - inset);
  vec4 pose = mix(texture2D(atlas, a), texture2D(atlas, b), blend);
  if (reverse > 0.) {
    a.x = (2. * cells.x + 1.) / 3. - a.x;
    b.x = (2. * cells.z + 1.) / 3. - b.x;
    pose = mix(pose, mix(texture2D(atlas, a), texture2D(atlas, b), blend), reverse);
  }
  gl_FragColor = pose * opacity;
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function link(gl: WebGLRenderingContext) {
  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (vs && fs && program) {
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
  }
  if (vs) gl.deleteShader(vs);
  if (fs) gl.deleteShader(fs);
  if (program && vs && fs && gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
  return null;
}

interface Sprite {
  texture: WebGLTexture;
  strips: WebGLBuffer;
  vertices: number;
}

function upload(gl: WebGLRenderingContext, art: AtlasArt, image: HTMLImageElement, warp: boolean): Sprite | undefined {
  const strips = gl.createBuffer(), texture = gl.createTexture();
  if (!strips || !texture) {
    gl.deleteBuffer(strips);
    gl.deleteTexture(texture);
    return undefined;
  }
  const bins = warp ? art.curves[0]!.length : 0;
  const vertices = (bins + 2) * 2;
  const mesh = new Float32Array(art.frames * vertices * 3);
  let offset = 0;
  for (let frame = 0; frame < art.frames; frame++) {
    const a = art.curves[frame]!, b = art.curves[(frame + 1) % art.frames]!;
    for (let col = -1; col <= bins; col++) {
      const x = col < 0 ? 0 : col === bins ? 1 : (col + .5) / bins;
      const bin = Math.max(0, Math.min(bins - 1, col));
      const shift = warp ? b[bin]! - a[bin]! : 0;
      for (let y = 0; y <= 1; y++) {
        mesh[offset++] = x;
        mesh[offset++] = y;
        mesh[offset++] = shift;
      }
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, strips);
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  return { texture, strips, vertices };
}

function gpuPainter(gl: WebGLRenderingContext, art: SceneArt, images: SceneImages): ScenePainter | undefined {
  const program = link(gl);
  if (!program) return undefined;
  const strips = gl.getAttribLocation(program, 'strip');
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const origin = uniform('origin'), axes = uniform('axes'), anchor = uniform('anchor');
  const cells = uniform('cells'), blend = uniform('blend'), inset = uniform('inset'), opacity = uniform('opacity');
  const reverse = uniform('reverse');
  const sprites = new Map<string, Sprite>(), sorted = inDepthOrder();
  gl.useProgram(program);
  gl.enableVertexAttribArray(strips);
  gl.activeTexture(gl.TEXTURE0);
  gl.uniform1i(uniform('atlas'), 0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);
  return {
    draw(width, height, state, reduced) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (const entity of sorted(state)) {
        const atlas = art.marine[entity.id], image = images.marine.get(entity.id);
        if (!atlas || !image) continue;
        let sprite = sprites.get(entity.id);
        if (!sprite) {
          sprite = upload(gl, atlas, image, !entity.fixed);
          if (!sprite) continue;
          sprites.set(entity.id, sprite);
        }
        const size = 2 * entity.width / (1600 * Math.max(.1, atlas.bounds[2]!));
        const sy = size * width / height, facing = horizontalScale(entity);
        const c = Math.cos(entity.angle), s = Math.sin(entity.angle);
        const cycle = poseAt(entity, atlas, state.seconds, reduced);
        const frame = Math.floor(cycle), next = (frame + 1) % atlas.frames;
        gl.uniform2f(origin, entity.x / 800 - 1, 1 - entity.y / 500);
        gl.uniform4f(axes, c * size * facing, -s * sy * facing, -s * size, -c * sy);
        gl.uniform2f(anchor, atlas.anchor[0]!, atlas.anchor[1]!);
        gl.uniform4f(cells, frame % 3, Math.floor(frame / 3), next % 3, Math.floor(next / 3));
        gl.uniform2f(inset, .5 / (atlas.cell * atlas.columns), .5 / (atlas.cell * atlas.rows));
        gl.uniform1f(blend, cycle - frame);
        gl.uniform1f(reverse, reverseFlank(entity));
        gl.uniform1f(opacity, entity.fixed ? 1 : .78 + entity.depth * .22);
        gl.bindTexture(gl.TEXTURE_2D, sprite.texture);
        gl.bindBuffer(gl.ARRAY_BUFFER, sprite.strips);
        gl.vertexAttribPointer(strips, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, frame * sprite.vertices, sprite.vertices);
      }
    },
    dispose() {
      for (const { texture, strips } of sprites.values()) {
        gl.deleteTexture(texture);
        gl.deleteBuffer(strips);
      }
      sprites.clear();
      gl.deleteProgram(program);
    },
  };
}

/** The habitat is a separate static layer; only moving collectibles enter this canvas. */
export function createScenePainter(canvas: HTMLCanvasElement, art: SceneArt, images: SceneImages): ScenePainter | undefined {
  const gl = canvas.ownerDocument.defaultView?.WebGLRenderingContext && canvas.getContext('webgl', {
    alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false,
    powerPreference: 'low-power',
  });
  if (!gl) return softwarePainter(canvas, art, images);

  let painter = gpuPainter(gl, art, images);
  let fallback: HTMLCanvasElement | undefined;
  let lastFrame: Parameters<ScenePainter['draw']> | undefined;
  function switchToSoftware() {
    if (fallback) return;
    // A WebGL canvas cannot acquire a second context type. Preserve its DOM/interaction
    // identity and draw on a temporary sibling until its GPU context has recovered.
    fallback = canvas.ownerDocument.createElement('canvas');
    fallback.style.cssText = canvas.style.cssText;
    fallback.style.pointerEvents = 'none';
    fallback.setAttribute('aria-hidden', 'true');
    canvas.after(fallback);
    painter = softwarePainter(fallback, art, images);
    canvas.dataset.panoramaRenderer = 'canvas2d';
  }
  const draw: ScenePainter['draw'] = (w, h, state, reduced) => {
    lastFrame = [w, h, state, reduced];
    if (fallback) {
      if (fallback.width !== canvas.width) fallback.width = canvas.width;
      if (fallback.height !== canvas.height) fallback.height = canvas.height;
    }
    painter?.draw(w, h, state, reduced);
  };
  function lost(event: Event) {
    event.preventDefault();
    switchToSoftware();
    if (lastFrame) draw(...lastFrame);
  }
  function restored() {
    const replacement = gpuPainter(gl!, art, images);
    if (!replacement) return;
    painter?.dispose();
    fallback?.remove();
    fallback = undefined;
    painter = replacement;
    canvas.dataset.panoramaRenderer = 'webgl';
    if (lastFrame) draw(...lastFrame);
  }
  if (painter) canvas.dataset.panoramaRenderer = 'webgl';
  else switchToSoftware();
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', restored);
  return { draw, dispose() {
    canvas.removeEventListener('webglcontextlost', lost);
    canvas.removeEventListener('webglcontextrestored', restored);
    painter?.dispose();
    fallback?.remove();
    lastFrame = undefined;
    delete canvas.dataset.panoramaRenderer;
  } };
}
