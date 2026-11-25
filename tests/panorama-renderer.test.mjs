import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import { createScenePainter } from '../src/panorama/renderer.ts';
import { createOcean } from '../src/panorama/model.ts';

const { marine } = JSON.parse(await readFile('assets/aquarium-v2/manifest.json', 'utf8'));

function fixture(useGpu = true) {
  const dom = new JSDOM('<canvas width="1000" height="700"></canvas>');
  const { window } = dom, canvas = window.document.querySelector('canvas');
  const calls = [];
  const gl = new Proxy({}, {
    get(_, name) {
      if (/^[A-Z_0-9]+$/.test(name)) return name;
      if (name === 'drawingBufferWidth') return 1000;
      if (name === 'drawingBufferHeight') return 700;
      return (...args) => {
        calls.push([name, ...args]);
        if (name === 'getUniformLocation') return args[1];
        if (name === 'getAttribLocation') return 0;
        if (name === 'getShaderParameter' || name === 'getProgramParameter') return true;
        if (name.startsWith('create')) return {};
      };
    },
  });
  const ctx = new Proxy({}, { get: (_, name) => (...args) => calls.push([name, ...args]) });
  window.WebGLRenderingContext = useGpu ? class {} : undefined;
  window.HTMLCanvasElement.prototype.getContext = type => type === '2d' ? ctx : gl;
  const ids = Object.keys(marine);
  const state = createOcean(ids);
  const images = { marine: new Map(ids.map(id => [id, new window.Image()])) };
  const painter = createScenePainter(canvas, { marine, habitat: '' }, images);
  return { dom, canvas, calls, painter, state };
}

test('the full tank uploads each atlas once and submits one continuously interpolated draw per animal', () => {
  const { dom, canvas, calls, painter, state } = fixture();
  painter.draw(1000, 700, state, false);
  assert.equal(canvas.dataset.panoramaRenderer, 'webgl');
  assert.equal(calls.filter(([name]) => name === 'texImage2D').length, 36);
  for (const [, , mesh] of calls.filter(([name]) => name === 'bufferData')) {
    assert.ok(mesh.every(Number.isFinite), 'painted poses supply finite continuous body geometry');
  }
  const poses = [];
  for (let sample = 0; sample < 7; sample++) {
    state.seconds += .002;
    calls.length = 0;
    painter.draw(1000, 700, state, false);
    assert.equal(calls.filter(([name]) => name === 'drawArrays').length, state.entities.length);
    assert.equal(calls.filter(([name]) => name === 'texImage2D' || name === 'bufferData').length, 0);
    poses.push(calls.find(([name, location]) => name === 'uniform1f' && location === 'blend')[2]);
  }
  assert.equal(new Set(poses).size, poses.length);
  painter.dispose();
  assert.equal(calls.filter(([name]) => name === 'deleteTexture').length, 36);
  assert.equal(calls.filter(([name]) => name === 'deleteBuffer').length, 36);
  dom.window.close();
});

test('context loss keeps the current scene visible and restoration recreates the GPU assets once', () => {
  const { dom, canvas, calls, painter, state } = fixture();
  painter.draw(1000, 700, state, true);
  const lost = new dom.window.Event('webglcontextlost', { cancelable: true });
  canvas.dispatchEvent(lost);
  assert.equal(lost.defaultPrevented, true);
  assert.equal(canvas.dataset.panoramaRenderer, 'canvas2d');
  assert.equal(canvas.nextElementSibling.width, canvas.width);
  assert.equal(calls.filter(([name]) => name === 'drawImage').length, state.entities.length);
  canvas.dispatchEvent(new dom.window.Event('webglcontextrestored'));
  assert.equal(canvas.dataset.panoramaRenderer, 'webgl');
  assert.equal(canvas.nextElementSibling, null);
  assert.equal(calls.filter(([name]) => name === 'texImage2D').length, 72);
  painter.dispose();
  canvas.dispatchEvent(new dom.window.Event('webglcontextlost'));
  assert.equal(canvas.nextElementSibling, null);
  dom.window.close();
});

test('a device without WebGL paints the selected residents on the original canvas', () => {
  const { dom, canvas, calls, painter, state } = fixture(false);
  painter.draw(1000, 700, state, true);
  assert.equal(canvas.dataset.panoramaRenderer, 'canvas2d');
  assert.equal(calls.filter(([name]) => name === 'drawImage').length, state.entities.length);
  assert.equal(canvas.nextElementSibling, null);
  painter.dispose();
  dom.window.close();
});

test('a turning whale narrows and blends both flanks, while a drifting jellyfish stays upright', () => {
  const { dom, calls, painter, state } = fixture();
  function sample(entity, facing) {
    calls.length = 0;
    entity.facing = facing;
    painter.draw(1000, 700, { entities: [entity], seconds: 4 }, false);
    return {
      width: calls.find(([name, location]) => name === 'uniform4f' && location === 'axes')[2],
      reverse: calls.find(([name, location]) => name === 'uniform1f' && location === 'reverse')[2],
    };
  }
  const whale = state.entities.find(e => e.id === 'c1-whale');
  const broadside = sample(whale, 1);
  const fromRight = sample(whale, .0001), fromLeft = sample(whale, -.0001);
  assert.equal(broadside.reverse, 0);
  assert.ok(fromRight.reverse > .499 && fromRight.reverse <= .5);
  assert.equal(fromRight.reverse, fromLeft.reverse);
  assert.equal(fromRight.width, -fromLeft.width);
  assert.ok(fromRight.width > broadside.width * .15 && fromRight.width < broadside.width * .35);
  const jellyfish = state.entities.find(e => e.id === 'c4-jellyfish');
  assert.deepEqual(sample(jellyfish, -.01), sample(jellyfish, 1));
  painter.dispose();
  dom.window.close();
});
