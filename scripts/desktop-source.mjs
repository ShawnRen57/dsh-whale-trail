/** Assemble portable sources, never an executable or a machine-local receipt. */
import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=path=>readFile(new URL('../desktop/'+path,import.meta.url),'utf8');
const digest=data=>createHash('sha256').update(data).digest('hex');

export async function desktopSource(){
 const result=await build({absWorkingDir:root,entryPoints:['desktop/stage.ts'],bundle:true,platform:'browser',
   write:false,minify:true,target:'safari15',loader:{'.webp':'dataurl'}});
 const template=await read('window.html');
 if(!template.includes('/*STAGE*/'))throw Error('Missing offline stage placeholder');
 const html=template.replace('/*STAGE*/',()=>result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
 const files={'index.html':html};
 for(const name of ['WindowModel.swift','Companion.swift','main.swift']){
   files[name]=await read('macos/'+name);
 }
 const source=JSON.stringify(files)+'\n';
 return {source,html,digest:digest(source),page:digest(html)};
}
