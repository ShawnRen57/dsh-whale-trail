// Both installation sources use the localizations and icon of the verified Git snapshot.
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {parseMarketIndex} from '@deepseek-ai/dsh-plugin-market-index';
import {readFileSync} from 'node:fs';

const commit = process.argv[2];
if(!/^[0-9a-f]{40}$/.test(commit ?? '')) throw new Error('Supply the full install commit SHA');
const git=(...args)=>execFileSync('git',args);
const file=path=>git('show',commit+':'+path);
const pkg=JSON.parse(file('package.json'));
if (pkg.name!=='dsh-whale-trail' || pkg.version!==JSON.parse(readFileSync('package.json')).version)
  throw new Error('Install snapshot does not match this release');
for(const name of ['lib/index.js','lib/client.js','cordis.patch.yml'])
  git('cat-file','-e',commit+':'+name);
let published = Number(git('show','-s','--format=%ct',commit));
let source = {type:'git',url:pkg.homepage,commit};
const archive = process.argv[3];
if (archive) {
  // Switch Discover to npm only once the exact public release can be verified.
  const response = await fetch('https://registry.npmjs.org/'+pkg.name,{signal:AbortSignal.timeout(20000)});
  if (!response.ok) throw new Error('Registry lookup failed: '+response.status);
  const registry = await response.json();
  const release = registry.versions?.[pkg.version];
  const integrity = 'sha512-'+createHash('sha512').update(readFileSync(archive)).digest('base64');
  if (release?.name!==pkg.name || release?.repository?.url!==pkg.repository.url ||
      release?.version!==pkg.version || release?.dist?.integrity!==integrity)
    throw new Error('The npm release does not match the package, repository or tarball');
  published = Math.floor(Date.parse(registry.time?.[pkg.version])/1000);
  if (!Number.isSafeInteger(published) || published<=0) throw new Error('Missing npm publish time');
  source = {type:'npm'};
}
const locales = git('ls-tree','--name-only',commit+':locale').toString().trim().split('\n');
const title={},description={};
for(const path of locales) {
  const {meta}=JSON.parse(file('locale/'+path));
  const lang=path.slice(0,-5);
  title[lang]=meta.title;
  description[lang]=meta.description;
}
const icon='data:image/png;base64,'+file('icon.png').toString('base64');
const url=pkg.homepage;
const index={
  format:1, title:{zh:'鲸迹 · Whale Trail',en:'Whale Trail'},
  metadata:{categories:{ui:{title:{zh:'UI 增强',en:'UI enhancements'}}}},
  plugins:[{
    name:pkg.name, title, description, icon, author:pkg.author, homepage:url, repository:{url},
    metadata:{category:'ui',keywords:['鲸迹','Whale Trail','水族馆','徽章','aquarium','badges']},
    versions:[{version:pkg.version,publishTimestamp:published,source,engines:{}}]
  }]
};
parseMarketIndex(index,'https://raw.githubusercontent.com/ShawnRen57/dsh-whale-trail/market/index.json');
process.stdout.write(JSON.stringify(index,null,2)+'\n');
