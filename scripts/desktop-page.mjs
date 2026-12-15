/** Build an offline page. User-managed installation is separate from plugin installation. */
import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {homedir} from 'node:os';
import {join,resolve} from 'node:path';
import {readFile,writeFile,mkdir,chmod,rename,mkdtemp,rm,access} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';

const dir=resolve(process.env.WHALE_DESKTOP_OUT||'lib/desktop');
const name='WhaleTrailCompanion';
const sum=b=>createHash('sha256').update(b).digest('hex');
if(process.platform!=='darwin')throw Error('This local companion needs macOS.');
const built=await build({entryPoints:['desktop/stage.ts'],bundle:true,platform:'browser',write:false,minify:true,
 target:'safari15',loader:{'.webp':'dataurl'}});
const template=await readFile('desktop/window.html','utf8');
const html=template.replace('/*STAGE*/',()=>built.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
await writeFile(join(dir,'index.html'),html);
const native=await readFile(join(dir,name));
const manifest={native:sum(native),page:sum(html)};
execFileSync('/usr/bin/codesign',['--verify','--strict',join(dir,name)]);
if(process.argv.includes('--install')){
 const root=join(homedir(),'.dsh-whale-trail','companion');
 await mkdir(root,{recursive:true,mode:0o700});
 const dst=join(root,manifest.native.slice(0,16)+'-'+manifest.page.slice(0,16));
 let present=false;
 try{await access(dst);present=true;}catch{}
 if(!present){
   const stage=await mkdtemp(join(root,'.install-'));
   try{
    await writeFile(join(stage,name),native,{mode:0o700});
    await chmod(join(stage,name),0o700);
    await writeFile(join(stage,'index.html'),html,{mode:0o600});
    await rename(stage,dst);
   }finally{await rm(stage,{recursive:true,force:true});}
 }
 if(sum(await readFile(join(dst,name)))!==manifest.native||sum(await readFile(join(dst,'index.html')))!==manifest.page)throw Error('Companion integrity failed.');
 execFileSync('/usr/bin/codesign',['--verify','--strict',join(dst,name)]);
 console.log('Installed companion at',dst);
}
await writeFile('lib/desktop-manifest.json',JSON.stringify(manifest)+'\n');
console.log('Verified local macOS companion and offline stage.');
