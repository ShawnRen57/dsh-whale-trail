// Standalone GitHub Pages build. No DSH runtime or data directories are needed.
import {build} from 'esbuild';
import sharp from 'sharp';
import {tiles} from '../src/pixel/art/shop/index.ts';
import {scenes} from './scenes.ts';
import {DECOR} from '../src/aquarium.ts';
import {cp, mkdir, rm, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const ids=new Set(DECOR.map(item=>item.id));
for(const scene of scenes){
  for(const fish of scene.fish) if(!ids.has(fish)) throw Error('Unknown resident: '+fish);
  for(const prop of scene.props) if(!tiles[prop]) throw Error('Unknown decoration: '+prop);
}


// Only the nine props in the demo need pixels. Preserve their original coordinates
// and decode them losslessly with the same artwork reader as the installed plugin.
const demoAtlas={
 name:'demo-atlas',
 setup(builder){
  builder.onLoad({filter:/shop\/items\.webp$/},async({path})=>{
   const art=await sharp(path).ensureAlpha().raw().toBuffer({resolveWithObject:true});
   const data=Buffer.alloc(art.data.length);
   for(const key of new Set(scenes.flatMap(s=>s.props))){
    const [,x,y,w,h]=tiles[key];
    for(let row=y;row<y+h;row++){
     const start=(row*art.info.width+x)*4;
     art.data.copy(data,start,start,start+w*4);
    }
   }
   return {contents:await sharp(data,{raw:art.info}).webp({lossless:true}).toBuffer(),loader:'file'};
  });
 }
};
const repo=fileURLToPath(new URL('../',import.meta.url));
const dir=path.join(repo,'demo/dist');
await rm(dir,{force:true,recursive:true});
await mkdir(dir,{recursive:true});
const result=await build({
 absWorkingDir:repo,bundle:true,entryPoints:['demo/main.ts'],outdir:dir,format:'esm',plugins:[demoAtlas],
 target:'es2022',metafile:true,minify:true,loader:{'.webp':'file'},assetNames:'art/[name]-[hash]'
});
if(Object.keys(result.metafile.inputs).some(f=>/^(vendor\/|src\/(index|remote|engine)\.ts)/.test(f)))
 throw Error('A host-only module reached the browser build');
for(const [src,dest] of [
 ['demo/index.html','index.html'],['demo/style.css','style.css'],['demo/fonts','fonts'],['icon.png','icon.png'],
 ['docs/images/whale-trail-social.jpg','social.jpg'],['docs/images/v40-market-reef.jpg','poster.jpg'],
 ['LICENSE','LICENSE'],['LICENSING.md','LICENSING.md'],['THIRD_PARTY_NOTICES.md','THIRD_PARTY_NOTICES.md']
]) await cp(path.join(repo,src),path.join(dir,dest),{recursive:true});
await writeFile(path.join(dir,'.nojekyll'),'');
console.log('Whale Trail → demo/dist');
