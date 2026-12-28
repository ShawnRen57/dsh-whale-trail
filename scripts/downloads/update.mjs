import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {join, resolve} from 'node:path';
import {collect} from './collect.mjs';
import {renderReport, renderBadges} from './report.mjs';

const dest = resolve(process.argv[2] || '.');
const seed = process.argv[3] === '--init';
if (!process.argv[2] || dest === process.cwd()) {
  throw Error('Pass a separate directory for the download-stats branch');
}
async function previous(name) {
  try {
    const data = JSON.parse(await readFile(join(dest, name), 'utf8'));
    if (!Array.isArray(data) || !data.length) throw Error('Invalid stored data: ' + name);
    return data;
  } catch (error) {
    if (seed && error.code === 'ENOENT') return [];
    throw error;
  }
}

const history = await previous('history.json');
const oldDays = await previous('npm-daily.json');
if (history.at(-1)?.npm.through !== oldDays.at(-1)?.day) throw Error('Inconsistent stored dates');
const {snapshots, daily} = await collect(history, oldDays);
const latest = snapshots.at(-1);

const json = data => JSON.stringify(data, null, 2) + '\n';
const files = {
  'latest.json': json(latest),
  'history.json': json(snapshots),
  'npm-daily.json': json(daily),
  'daily.csv': [
    'date_utc,captured_at,github_tgz,npm_through_utc,npm_all,npm_7d,npm_30d,total',
    ...snapshots.map(s => [s.date, s.capturedAt, s.github.total, s.npm.through, s.npm.total,
      s.npm.last7, s.npm.last30, s.total].join(','))
  ].join('\n') + '\n',
  'README.md': renderReport(snapshots, daily),
  ...renderBadges(latest)
};

// Publishing is a single commit after a complete, validated generation.
await mkdir(dest, {recursive: true});
for (const [file, data] of Object.entries(files)) await writeFile(join(dest, file), data);
console.log('Published data prepared for %s | GitHub %d | npm %d through %s | total %d',
  latest.date, latest.github.total, latest.npm.total, latest.npm.through, latest.total);
