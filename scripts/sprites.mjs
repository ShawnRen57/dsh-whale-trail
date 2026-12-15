import {readFile,writeFile,mkdir,readdir,unlink} from 'node:fs/promises';
import {createHash} from 'node:crypto';

// Esbuild only: tests and the independent macOS stage continue to use data URLs.
const out='lib/sprites';
const keep=new Set();
export const sprites={
 name:'resident-sheets',
 setup(build) {
  build.onStart(async()=>{keep.clear();await mkdir(out,{recursive:true});});
  build.onLoad({filter:/\.webp$/},async ({path})=>{
    if(!/[/\\]pixel[/\\]art[/\\](?:shelf|reef|tropical|benthos|pelagic|expedition)-(?!album)[a-z0-9-]+\.webp$/.test(path) &&
       !/[/\\]aquarium-v2[/\\](?:c[0-9]+-|pet-)[a-z0-9-]+\.webp$/.test(path))return;
    const bytes=await readFile(path);
    if(bytes.length>3*1024*1024)throw Error('Oversized sprite sheet: '+path);
    const key=createHash('sha256').update(bytes).digest('hex');
    const name=key+'.webp';
    keep.add(name);
    await writeFile(out+'/'+name,bytes);
    return {loader:'text',contents:'whale-sheet:'+key};
  });
  build.onEnd(async ({errors})=>{
    if(errors.length)return;
    for(const name of await readdir(out))
      if(/^[a-f0-9]{64}\.webp$/.test(name)&&!keep.has(name))await unlink(out+'/'+name);
  });
 }
};
