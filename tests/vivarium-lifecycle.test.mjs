import test, {after} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, rm} from 'node:fs/promises';
import {basename, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {setImmediate as flush} from 'node:timers/promises';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React, {act} from 'react';
import {createRoot} from 'react-dom/client';

const dir = await mkdtemp('node_modules/.vivarium-test-');
after(() => rm(dir, {recursive: true, force: true}));
const outfile = resolve(dir, 'aquarium.mjs');
await build({
  entryPoints: ['src/client/Aquarium.tsx'], outfile,
  bundle: true, platform: 'node', format: 'esm', packages: 'external',
  plugins: [{name: 'vivarium-fixtures', setup(build) {
    build.onLoad({filter: /vivarium\/scene\.ts$/}, () => ({
      contents: 'export const createVivarium = canvas => canvas.ownerDocument.defaultView.makeTestTank();',
    }));
    build.onLoad({filter: /\.webp$/}, ({path}) => ({
      contents: 'export default ' + JSON.stringify(basename(path)),
    }));
  }}],
});
const {Aquarium} = await import(pathToFileURL(outfile));

async function mount(t) {
  const dom = new JSDOM('<main></main><textarea></textarea>', {pretendToBeVisual: true});
  const view = dom.window, doc = view.document;
  const globals = new Map();
  for (const [name, value] of Object.entries({window: view, document: doc, IS_REACT_ACT_ENVIRONMENT: true})) {
    globals.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
    Object.defineProperty(globalThis, name, {configurable: true, value});
  }
  const frames = new Map(), images = [], feeds = [], painted = [];
  let sequence = 0, clock = 0, draws = 0, disposals = 0, preparations = 0;
  view.requestAnimationFrame = fn => { frames.set(++sequence, fn); return sequence; };
  view.cancelAnimationFrame = id => frames.delete(id);
  view.Image = class { set src(url) { this.url = url; images.push(url); queueMicrotask(() => this.onload?.()); } };
  const context = {drawImage: image => painted.push(image.url), clearRect(){}, setTransform(){},
    save(){}, restore(){}, translate(){}, rotate(){}, scale(){}};
  view.HTMLCanvasElement.prototype.getContext = kind => kind === '2d' ? context : null;
  view.HTMLCanvasElement.prototype.getBoundingClientRect = () => ({left: 20, top: 10, width: 1000, height: 500});
  const ready = Promise.withResolvers();
  view.makeTestTank = () => ({
    prepare() { preparations++; return ready.promise; },
    draw() { draws++; }, dispose() { disposals++; },
    resize(){}, advance(){}, feed: (x,y) => feeds.push([x,y]),
  });
  const root = createRoot(doc.querySelector('main'));
  let mounted = true;
  async function unmount() {
    if (!mounted) return;
    await act(async () => root.unmount());
    mounted = false;
  }
  t.after(async () => {
    try { await unmount(); }
    finally {
      dom.window.close();
      for (const [name, prior] of globals) {
        if (prior) Object.defineProperty(globalThis, name, prior);
        else delete globalThis[name];
      }
    }
  });
  const preferences = {enabled: true, selected: ['c8-bluewhale'], density: 12, speed: 1, reducedMotion: false};
  const show = mode => act(async () => root.render(React.createElement(Aquarium, {mode, preferences, study: true})));
  function step() {
    const callbacks = [...frames.values()];
    frames.clear();
    clock += 16;
    for (const callback of callbacks) callback(clock);
  }
  function click(target) {
    for (const type of ['pointerdown', 'pointerup']) {
      target.dispatchEvent(new view.MouseEvent(type, {bubbles: true, button: 0, clientX: 270, clientY: 310}));
    }
  }
  await show('full');
  await act(async () => { step(); await flush(); });
  assert.equal(preparations, 1, 'start the pending 3D renderer on the first frame');
  return {doc, unmount, show, step, ready, images, painted, feeds, click, frames,
    get draws() { return draws; }, get disposals() { return disposals; }};
}

test('an existing conversation disposes pending 3D preparation and prevents late animation', async t => {
  const s = await mount(t);
  await s.show('composer');
  assert.equal(s.disposals, 1);
  await act(async () => { s.ready.resolve(); await flush(); });
  assert.equal(s.doc.querySelector('[data-panorama-scene]'), null);
  assert.equal(s.frames.size, 0);
  assert.equal(s.draws, 0);
  assert.equal(s.painted.length, 0);
  await s.unmount();
});

test('a 3D preparation failure falls back to rendering selected illustrations', async t => {
  const s = await mount(t);
  t.mock.method(console, 'warn', () => {});
  await act(async () => { s.ready.reject(new Error('WebGL initialization failed')); await flush(); });
  assert.equal(s.disposals, 1);
  assert.equal(s.doc.querySelector('[data-vivarium-glass]').hidden, true);
  assert.ok(s.images.includes('c8-bluewhale.webp'));
  assert.ok(s.painted.includes('c8-bluewhale.webp'), 'fallback actually paints the selected whale');
  assert.equal(s.frames.size, 1);
  await s.unmount();
  assert.equal(s.frames.size, 0);
});

test('a ready 3D scene receives normalized feeding coordinates only from open water', async t => {
  const s = await mount(t);
  await act(async () => { s.ready.resolve(); await flush(); });
  assert.equal(s.doc.querySelector('[data-vivarium-glass]').hidden, false);
  s.step();
  assert.ok(s.draws >= 2);
  assert.equal(s.painted.length, 0);
  s.click(s.doc.body);
  assert.deepEqual(s.feeds, [[.25, .6]]);
  s.click(s.doc.querySelector('textarea'));
  assert.equal(s.feeds.length, 1, 'the composer retains its click');
  await s.unmount();
  assert.equal(s.disposals, 1);
  assert.equal(s.frames.size, 0);
});
