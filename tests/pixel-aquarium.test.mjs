import test from 'node:test';
import assert from 'node:assert/strict';
import {createPixelMotion} from '../src/pixel/motion.ts';
import {storedView} from '../src/client/study-choice.ts';

test('a previous local view survives upgrading to the pixel aquarium', () => {
  assert.equal(storedView('study'), 'spatial');
  assert.equal(storedView('spatial'), 'spatial');
  assert.equal(storedView('illustration'), 'illustration');
  assert.equal(storedView('pixel'), 'pixel');
  assert.equal(storedView(null), 'pixel');
});

test('sardines converge on food at different times, then return to their cruising lanes', () => {
  const tank = createPixelMotion(36, true, true);
  const step = n => { for (let i = 0; i < n; i++) tank.advance(1 / 60, 1.65); };
  const target = [.75, .21];
  const distance = () => tank.sardines.map(f => Math.hypot(1.65 * (f.x - target[0]), f.y - target[1])).sort((a, b) => a - b)[14];
  const before = distance();
  tank.feed(...target);
  assert.ok(new Set(tank.sardines.map(f => f.respondsAt)).size > 12);
  step(210);
  assert.ok(distance() < before * .2);
  step(450);
  assert.ok(distance() > .30);
  const noSchool = createPixelMotion(100, false, false);
  noSchool.feed(1, 1); noSchool.advance(.3, .4);
  assert.equal(noSchool.sardines.length, 0);
});

test('tank speed and a lower refresh rate preserve swimming distances and safe water bounds', () => {
  const a = createPixelMotion(45, true, true);
  const b = createPixelMotion(45, true, true);
  a.feed(.02, .9); b.feed(.02, .9);
  for (let i = 0; i < 180; i++) a.advance(1 / 60, 1.25);
  for (let i = 0; i < 30; i++) b.advance(.1, 1.25);
  for (let i = 0; i < a.sardines.length; i++) {
    const fa = a.sardines[i], fb = b.sardines[i];
    assert.ok(Math.abs(fa.x - fb.x) < 1e-6 && Math.abs(fa.y - fb.y) < 1e-6);
    assert.ok(fa.x > 0 && fa.x < 1 && fa.y > 0 && fa.y < .89);
  }
});
