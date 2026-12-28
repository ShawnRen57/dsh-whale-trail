import assert from 'node:assert/strict';
import {test} from 'node:test';
import {githubCounts, mergeDaily, snapshot, upsert} from './collect.mjs';

const github = {total: 10, versions: {'v4.0.1': 10}};
const daily = Array.from({length: 31}, (_, i) => ({
  day: new Date(Date.UTC(2026, 11, 18 + i)).toISOString().slice(0, 10),
  downloads: i + 1
}));
const now = new Date('2027-01-19T07:30:00+08:00');

test('only published Whale Trail packages count, including prereleases', () => {
  const asset = (name, download_count) => ({name, download_count, state: 'uploaded'});
  const release = {tag_name: 'v4.0.1', draft: false, prerelease: false, assets: [
    asset('dsh-whale-trail-4.0.1.tgz', 10), asset('SHA256SUMS.txt', 2),
    asset('art.png', 3), asset('other-4.0.1.tgz', 4)
  ]};
  const preview = {tag_name: 'v4.1.0-rc.1', draft: false, prerelease: true,
    assets: [asset('dsh-whale-trail-4.1.0-rc.1.tgz', 5)]};
  assert.deepEqual(githubCounts([release, preview, {...release, draft: true}]),
    {total: 15, versions: {'v4.0.1': 10, 'v4.1.0-rc.1': 5}});
});

test('npm backfill replaces overlapping dates and preserves earlier data', () => {
  const corrected = {...daily[1], downloads: 0};
  const initial = mergeDaily([], daily.slice(0, 2));
  assert.deepEqual(mergeDaily(initial, [corrected, daily[2]]), [daily[0], corrected, daily[2]]);
  assert.deepEqual(mergeDaily(daily, daily.slice(-30)), daily);
});

test('npm data must start on launch day and remain contiguous, valid and current', () => {
  assert.throws(() => mergeDaily([], daily.slice(1)));
  assert.throws(() => mergeDaily([daily[0]], daily.slice(2)));
  assert.throws(() => mergeDaily([], [daily[0], daily[0]]));
  assert.throws(() => mergeDaily([], [{...daily[0], downloads: -1}]));
  assert.throws(() => mergeDaily(daily, daily.slice(0, -1)));
  assert.throws(() => mergeDaily(daily, []));
});

test('rolling totals and the npm version breakdown are not added to lifetime downloads', () => {
  const versions = {'4.0.1': 182, '0.0.0-stage': 14};
  assert.deepEqual(snapshot(github, daily, versions, now), {
    date: '2027-01-18', capturedAt: '2027-01-18T23:30:00.000Z', github,
    npm: {total: 496, through: '2027-01-17', last30: 495, last7: 196, versions},
    total: 506
  });
  assert.equal(snapshot(github, daily, {'4.0.1': 182}, now).npm.versions, null);
  assert.throws(() => snapshot(github, daily, null, new Date('2027-01-17T23:59:00Z')));
});

test('same UTC day reruns replace the snapshot without rewriting prior days', () => {
  const prior = snapshot(github, daily.slice(0, -1), null, new Date('2027-01-17T10:00:00Z'));
  const first = snapshot(github, daily, null, new Date('2027-01-18T10:00:00Z'));
  const latest = snapshot(github, daily, null, now);
  const history = upsert([prior], first);
  assert.deepEqual(upsert(history, latest), [prior, latest]);
  assert.throws(() => upsert(history, prior));
  assert.throws(() => upsert(history, {...latest, github: {total: 9, versions: {'v4.0.1': 9}}}));
});
