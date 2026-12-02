import test from 'node:test';
import assert from 'node:assert/strict';
import {Matrix4, Vector3} from 'three';
import {createJelly, createSchool} from '../src/vivarium/small.ts';

const farWhale = new Vector3(100, 100, 100);
const step = 1 / 60;
function positions(school) {
  const mesh = school.object.children[0];
  const m = new Matrix4();
  return Array.from({length:mesh.count}, (_, i) => {
    mesh.getMatrixAt(i, m);
    return new Vector3().setFromMatrixPosition(m);
  });
}
function medianDistance(school, target) {
  const distances = positions(school).map(p => p.distanceTo(target)).sort((a, b) => a - b);
  return distances[Math.floor(distances.length / 2)];
}

test('sardines follow a feed in sequence, then leave the feeding point again', () => {
  const school = createSchool(), control = createSchool();
  const food = new Vector3(-4, -1, 0);
  const start = positions(school);
  const ranked = start.map((p, i) => i).sort((a, b) => start[a].distanceToSquared(food) - start[b].distanceToSquared(food));
  for (let frame = 1; frame <= 360; frame++) {
    school.update(step, frame * step, farWhale, food);
    control.update(step, frame * step, farWhale, null);
    if (frame === 24) {
      const fed = positions(school), idle = positions(control);
      assert.ok(fed[ranked[0]].distanceTo(idle[ranked[0]]) > .03, 'closest fish turns first');
      assert.ok(fed[ranked.at(-1)].distanceTo(idle[ranked.at(-1)]) < .006, 'far side initially stays on its route');
    }
  }
  assert.ok(medianDistance(school, food) < .85);
  for (let frame = 361; frame <= 720; frame++) school.update(step, frame * step, farWhale, null);
  assert.ok(medianDistance(school, food) > 3.0);
});

test('individual fish avoid a passing whale, with bounded bodies across densities', () => {
  const dense = createSchool(100), sparse = createSchool(0), noWhale = createSchool(100);
  assert.ok(positions(dense).length > positions(sparse).length);
  const whale = new Vector3(3.38, 1.78, -.83);
  for (let frame = 1; frame <= 70; frame++) {
    dense.update(step, frame * step, whale, null);
    noWhale.update(step, frame * step, farWhale, null);
  }
  assert.ok(medianDistance(dense, whale) > medianDistance(noWhale, whale) + .2);
  for (const p of positions(dense)) {
    assert.ok(Math.abs(p.x)<=7 && Math.abs(p.y)<3.4 && p.z>=-3 && p.z<2);
  }
  assert.equal(dense.object.children.length, 1, 'one instanced mesh renders the school');
});

test('jelly tissue and canopy share a clock and stay within the full animation range', () => {
  const jelly = createJelly(), mantle = jelly.object.children[0];
  const rotation=mantle.rotation.x;
  jelly.animate(1, 2, -.25);
  assert.notEqual(mantle.rotation.x, rotation);
  for (const mesh of mantle.children) {
    assert.equal(mesh.material.uniforms.time.value, 1);
    assert.equal(mesh.material.uniforms.effort.value, 1);
  }
});

test('narrow windows adjust fish positions and heading without squeezing the body', () => {
  const full=createSchool(), narrow=createSchool(), factor=.6;
  full.update(step, step, farWhale, null);
  narrow.update(step, step, farWhale, null, factor);
  const a=new Matrix4(), b=new Matrix4(), va=new Vector3(), vb=new Vector3();
  full.object.children[0].getMatrixAt(5,a);narrow.object.children[0].getMatrixAt(5,b);
  va.setFromMatrixPosition(a);vb.setFromMatrixPosition(b);
  assert.ok(Math.abs(vb.x-va.x*factor)<.0001);
  assert.ok(Math.abs(vb.y-va.y)<.0001&&Math.abs(vb.z-va.z)<.0001);
  assert.ok(va.setFromMatrixScale(a).distanceTo(vb.setFromMatrixScale(b))<.0001);
  const forwardWide=new Vector3(1,0,0).transformDirection(a);
  const forwardNarrow=new Vector3(1,0,0).transformDirection(b);
  forwardWide.x*=factor;
  assert.ok(forwardNarrow.distanceTo(forwardWide.normalize())<.0001);
});
