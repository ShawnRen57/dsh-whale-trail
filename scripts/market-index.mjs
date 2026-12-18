// Generate the single-plugin Discover source from the exact prebuilt Git snapshot.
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
const published = Number(git('show','-s','--format=%ct',commit));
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
    versions:[{version:pkg.version,publishTimestamp:published,source:{type:'git',url,commit},engines:{}}]
  }]
};
parseMarketIndex(index,'https://raw.githubusercontent.com/ShawnRen57/dsh-whale-trail/market/index.json');
process.stdout.write(JSON.stringify(index,null,2)+'\n');
