import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';

test('the aquarium presents native Retina detail independently of the painted reef grid', async () => {
  const {outputFiles} = await build({
    entryPoints: ['src/pixel/scene.ts'], bundle: true, platform: 'node', format: 'esm', write: false,
    loader: {'.webp': 'empty'},
  });
  const {createPixelTank} = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
  const defaultView = {devicePixelRatio: 1};
  const ctx = {setTransform(...args) { this.transform = args; }};
  const canvas = {
    dataset: {}, style: {}, width: 0, height: 0, getContext: () => ctx,
    ownerDocument: {defaultView, createElement: () => ({})},
  };
  const tank = createPixelTank(canvas, [], 0);
  tank.resize(1196, 820);
  assert.deepEqual([canvas.width, canvas.height], [1196, 820]);
  assert.deepEqual(ctx.transform, [1, 0, 0, 1, 0, 0]);
  defaultView.devicePixelRatio = 2;
  tank.resize(1196, 820);
  assert.deepEqual([canvas.width, canvas.height], [2392, 1640]);
  assert.deepEqual(ctx.transform, [2, 0, 0, 2, 0, 0]);
  assert.equal(ctx.imageSmoothingEnabled, false);
  tank.resize(3300, 2100);
  assert.ok(canvas.width * canvas.height <= 2048 * 2048);
  assert.ok(Math.abs(canvas.width / canvas.height - 3300 / 2100) < .002);
  tank.dispose();
});
