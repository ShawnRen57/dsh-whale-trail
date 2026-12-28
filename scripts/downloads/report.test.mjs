import assert from 'node:assert/strict';
import {test} from 'node:test';
import {renderBadges, renderReport} from './report.mjs';

const latest = {
  date: '2027-01-20', capturedAt: '2027-01-20T07:17:00Z', total: 2000,
  github: {total: 1500, versions: {'v3.0.0': 300, 'v4.0.1': 1200}},
  npm: {total: 500, last30: 400, last7: 10, through: '2027-01-19', versions: null}
};

test('badges distinguish lifetime numbers from the npm rolling window', () => {
  const badges = renderBadges(latest);
  assert.match(badges['total.svg'], /<title>Downloads: 2,000<\/title>/);
  assert.match(badges['github.svg'], /<title>GitHub downloads: 1,500<\/title>/);
  assert.match(badges['npm-30d.svg'], /<title>npm 30d: 400<\/title>/);
  assert.throws(() => renderBadges({...latest, total: NaN}));
});

test('report keeps channel shares and version shares separate even without weekly npm detail', () => {
  const days = [{day: '2027-01-19', downloads: 10}];
  const report = renderReport([latest], days);
  assert.ok(report.includes('| 1,500 | 75.0% |'));
  assert.ok(report.includes('| `v4.0.1` | 1,200 | 80.0% |'));
  assert.ok(report.includes('No matching npm version breakdown'));
  const npm = {...latest.npm, versions: {'4.0.1': 9, '0.0.0-stage': 1}};
  assert.ok(renderReport([{...latest, npm}], days).includes('| `0.0.0-stage` | 1 | 10.0% |'));
});
