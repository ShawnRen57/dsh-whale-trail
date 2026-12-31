// Standalone GitHub Pages build. No DSH runtime or data directories are needed.
import {build} from 'esbuild';
import sharp from 'sharp';
import {tiles} from '../src/pixel/art/shop/index.ts';
import {scenes} from './scenes.ts';
import {DECOR} from '../src/aquarium.ts';
import {frameOf} from '../src/frames.ts';
import {props,fish} from '../src/visit-catalog.ts';
import {createHash} from 'node:crypto';
import {cp, mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const ids=new Set(DECOR.map(item=>item.id));
for(const key of fish) if(!ids.has(key)) throw Error('Unknown visiting resident: '+key);
for(const [key,slot] of props){
  if(slot==='frame'?!frameOf([key]):!tiles[key])throw Error('Missing artwork: '+key);
}
for(const scene of scenes){
  for(const fish of scene.fish) if(!ids.has(fish)) throw Error('Unknown resident: '+fish);
  for(const prop of scene.props) if(!tiles[prop]) throw Error('Unknown decoration: '+prop);
}

const repo=fileURLToPath(new URL('../',import.meta.url));
// Preserve original coordinates and all animation frames. Mixed sheets get a
// second, smaller WebP with only the sample species. Individual whales and
// expedition sheets are already loaded on demand by the plugin.
const index=await build({
 absWorkingDir:repo,bundle:true,format:'esm',
 stdin:{resolveDir:repo,contents:`export * from './src/pixel/art/poses.ts';
   export {expeditionClips} from './src/pixel/art/expedition-poses.ts';`},
 loader:{'.webp':'file'},assetNames:'[name]',outdir:'art',write:false
});
const poses=index.outputFiles.find(file=>file.path.endsWith('.js'));
const {clips,expeditionClips,packedCells,bytesPerPose,posePages}=await import('data:text/javascript;base64,'+Buffer.from(poses.contents).toString('base64'));
const table=Buffer.from(packedCells,'base64');
const samples=new Set(scenes.flatMap(s=>[...s.fish,...s.props]));
const sheets=new Map();
function cell(name,id,rect){
 const sheet=sheets.get(name)??{rects:[],omitted:new Set()};
 if(samples.has(id))sheet.rects.push(rect);
 else sheet.omitted.add(id);
 sheets.set(name,sheet);
}
for(const [key,slot] of props){
 if(slot!=='frame')cell('items.webp',key,tiles[key].slice(1,5));
}
for(const id of fish){
 const kind=id.slice(id.indexOf('-')+1);
 if(expeditionClips[kind])continue; // expedition poses have separate sheets
 const clip=clips[kind];
 if(!clip)throw Error('Missing animation: '+id);
 const [start,frames,angles]=clip;
 for(let i=start;i<start+frames*angles;i++){
  const pos=i*bytesPerPose, page=posePages[table[pos+12]];
  if(page)cell(path.basename(page),id,[0,2,4,6].map(offset=>table.readUInt16LE(pos+offset)));
 }
}

const demoAtlas={
 name:'demo-atlas',
 setup(builder){
  builder.onLoad({filter:/\.webp$/},async({path:source,suffix})=>{
   const sheet=sheets.get(path.basename(source));
   if(!sheet?.rects.length||!sheet.omitted.size||suffix==='?all')return;
   if(!suffix){
    const name='./'+path.relative(repo,source).split(path.sep).join('/');
    return {
     loader:'js',resolveDir:repo,
     contents:`import {needsFullSheet} from './demo/atlas.ts';
               import full from '${name}?all';
               import sample from '${name}?sample';
               export default needsFullSheet(${JSON.stringify([...sheet.omitted])}) ? full : sample;`
    };
   }
   const art=await sharp(source).ensureAlpha().raw().toBuffer({resolveWithObject:true});
   const data=Buffer.alloc(art.data.length);
   for(const [x,y,w,h] of sheet.rects){
    if(x+w>art.info.width||y+h>art.info.height)throw Error('Invalid atlas coordinates: '+source);
    for(let row=y;row<y+h;row++){
     const start=(row*art.info.width+x)*4;
     art.data.copy(data,start,start,start+w*4);
    }
   }
   return {contents:await sharp(data,{raw:art.info}).webp({lossless:true}).toBuffer(),loader:'file'};
  });
 }
};
const dir=path.join(repo,'demo/dist');
await rm(dir,{force:true,recursive:true});
await mkdir(dir,{recursive:true});
const {version}=JSON.parse(await readFile(path.join(repo,'package.json'),'utf8'));
const result=await build({
 absWorkingDir:repo,bundle:true,entryPoints:['demo/main.ts'],outdir:dir,format:'esm',plugins:[demoAtlas],
 define:{__WHALE_TRAIL_VERSION__:JSON.stringify(version)},
 target:'es2022',metafile:true,minify:true,loader:{'.webp':'file'},assetNames:'art/[name]-[hash]'
});
if(Object.keys(result.metafile.inputs).some(f=>/^(vendor\/|src\/(index|remote|engine|reef-history)\.ts)/.test(f)))
 throw Error('A host-only module reached the browser build');
for(const [src,dest] of [
 ['demo/style.css','style.css'],['demo/fonts','fonts'],['icon.png','icon.png'],
 ['docs/images/whale-trail-social.jpg','social.jpg'],['docs/images/v40-market-reef.jpg','poster.jpg'],
 ['LICENSE','LICENSE'],['LICENSING.md','LICENSING.md'],['THIRD_PARTY_NOTICES.md','THIRD_PARTY_NOTICES.md']
]) await cp(path.join(repo,src),path.join(dir,dest),{recursive:true});
// Keep the stable filenames for existing links and give each new document a
// fresh script and stylesheet URL, including when only the artwork changed.
let html=await readFile(path.join(repo,'demo/index.html'),'utf8');
for(const name of ['style.css','main.js']){
 const hash=createHash('sha256').update(await readFile(path.join(dir,name))).digest('hex').slice(0,12);
 if(!html.includes('"'+name+'"'))throw Error('Missing entry in demo/index.html: '+name);
 html=html.replace('"'+name+'"','"'+name+'?v='+hash+'"');
}
await writeFile(path.join(dir,'index.html'),html);
await writeFile(path.join(dir,'.nojekyll'),'');
console.log('Whale Trail → demo/dist');
