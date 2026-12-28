import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {setTimeout as delay} from 'node:timers/promises';

const run = promisify(execFile);
const repo = 'ShawnRen57/dsh-whale-trail';
const pkg = 'dsh-whale-trail';
const first = '2026-12-18'; // npm registry creation day, UTC
const dayOf = date => date.toISOString().slice(0, 10);
const after = (day, n) => dayOf(new Date(Date.parse(day) + n * 86400000));
const sum = rows => rows.reduce((n, r) => n + r.downloads, 0);

function check(ok, message) {
  if (!ok) throw new Error(message);
}
function count(n) {
  check(Number.isSafeInteger(n) && n >= 0, 'Invalid download count');
  return n;
}

export function githubCounts(releases) {
  const versions = {};
  for (const {tag_name: tag, draft, assets} of releases) {
    if (draft) continue;
    for (const asset of assets) {
      if (asset.state !== 'uploaded' || !/^dsh-whale-trail-\d[^/]*\.tgz$/.test(asset.name)) continue;
      check(/^v?\d[\dA-Za-z.+-]*$/.test(tag), 'Unexpected release tag');
      versions[tag] = (versions[tag] ?? 0) + count(asset.download_count);
    }
  }
  const total = Object.values(versions).reduce((a, b) => a + b, 0);
  check(total > 0, 'Missing published GitHub packages');
  return {total, versions};
}

function checkSeries(rows, start) {
  let next = start;
  for (const row of rows) {
    check(row.day === next, 'Missing or duplicate npm date at ' + next);
    count(row.downloads);
    next = after(next, 1);
  }
}

// Overwrite the rolling window so that corrections do not double-count a day.
export function mergeDaily(previous, incoming) {
  check(incoming.length > 0, 'Empty npm range');
  check(!previous.length || incoming.at(-1).day >= previous.at(-1).day, 'Stale npm range');
  const merged = previous.filter(r => r.day < incoming[0].day).concat(incoming);
  checkSeries(merged, first);
  return merged;
}

export function snapshot(github, daily, versions, now) {
  const total = sum(daily), last7 = sum(daily.slice(-7)), last30 = sum(daily.slice(-30));
  const through = daily.at(-1).day;
  check(through < dayOf(now), 'Incomplete UTC day');
  check(total > 0, 'Empty npm totals');
  const matched = versions && Object.values(versions).every(n => Number.isSafeInteger(n) && n >= 0)
    && Object.values(versions).reduce((a,b) => a+b, 0) === last7;
  return {
    date: dayOf(now), capturedAt: now.toISOString(), github,
    npm: {total, last30, through, last7, versions: matched ? versions : null},
    total: github.total + total
  };
}

export function upsert(history, next) {
  const latest = history.at(-1);
  if (latest) {
    check(next.date >= latest.date, 'Refusing to replace a newer snapshot');
    for (const [tag, value] of Object.entries(latest.github.versions)) {
      check(next.github.versions[tag] >= value, 'Release missing or counter decreased for ' + tag);
    }
  }
  return [...history.filter(h => h.date !== next.date), next];
}

async function npm(path) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch('https://api.npmjs.org/' + path, {signal: AbortSignal.timeout(20000)});
      check(response.ok, 'npm returned ' + response.status);
      const data = await response.json();
      check(data.package === pkg, 'Wrong package');
      return data;
    } catch (error) {
      if (attempt >= 2) throw error;
      await delay(1000 * 2 ** attempt);
    }
  }
}

async function readReleases() {
  // gh handles authentication, rate limits and Link headers. Never send its token to npm.
  const {stdout} = await run('gh', ['api', '--hostname', 'github.com', '--paginate', '--slurp',
    'repos/' + repo + '/releases?per_page=100'], {maxBuffer: 64 * 1024 * 1024, timeout: 90000});
  return githubCounts(JSON.parse(stdout).flat());
}

export async function collect(history, previous) {
  const [github, recent, breakdown] = await Promise.all([
    readReleases(),
    npm('downloads/range/last-month/' + pkg),
    npm('versions/' + pkg + '/last-week').catch(() => null)
  ]);
  const now = new Date();
  check(recent.downloads.length === 30 && recent.downloads.at(-1).day === recent.end, 'Invalid npm month');
  checkSeries(recent.downloads, recent.start);
  check(recent.end >= after(dayOf(now), -2), 'Delayed npm response');
  // Fill any gap after missed runs, or bootstrap from launch. Each range stays below npm limits.
  let start = previous.length ? after(previous.at(-1).day, 1) : first;
  const rows = [];
  while (start < recent.start) {
    const stop = after(start, 364) < recent.start ? after(start, 364) : after(recent.start, -1);
    const gap = await npm('downloads/range/' + start + ':' + stop + '/' + pkg);
    check(gap.start === start && gap.end === stop, 'Incomplete npm backfill');
    rows.push(...gap.downloads);
    start = after(stop, 1);
  }
  rows.push(...recent.downloads.filter(row => row.day >= first));
  const daily = mergeDaily(previous, rows);
  const latest = snapshot(github, daily, breakdown?.downloads ?? null, now);
  if (!latest.npm.versions) console.warn('Weekly npm version data unavailable or out of sync');
  return {snapshots: upsert(history, latest), daily};
}
