import test from 'node:test';import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';import {existsSync} from 'node:fs';
import sharp from 'sharp';import {build} from 'esbuild';
const result=await build({entryPoints:['src/aquarium.ts'],bundle:true,platform:'node',format:'esm',write:false});
const {DECOR,LEGACY_DECOR}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
test('all36 chapter rewards ship separate valid transparent sticker illustrations',async()=>{
 const files=(await readdir('assets/collection')).filter(x=>x.endsWith('.webp'));assert.equal(files.length,36);
 for(const item of LEGACY_DECOR.filter(d=>Number(d.chapterId.slice(1))<=9)){const path='assets/collection/'+item.id+'.webp';assert.ok(existsSync(path),item.id);const meta=await sharp(path).metadata();assert.equal(meta.format,'webp');assert.equal(meta.hasAlpha,true,item.id);assert.ok(meta.width>=400&&meta.width<=512);assert.ok(meta.height>=400&&meta.height<=512);const stats=await sharp(path).stats();assert.ok(stats.channels.at(-1).min<50,item.id+' must retain transparent margin');assert.ok(stats.channels.at(-1).max>240,item.id+' must contain visible art');}
});
test('collection and selection both consume offline bundled images instead of line-art pre elements',async()=>{
 for(const file of ['src/client/VoyageCollection.tsx','src/client/AquariumEditor.tsx']){const source=await readFile(file,'utf8');assert.ok(source.includes('DecorPortrait'),file);assert.equal(source.includes('<pre'),false,file);}
 assert.ok(existsSync('src/client/collection-art.ts'));
 const bundle=await build({entryPoints:['src/client/collection-art.ts'],bundle:true,platform:'node',format:'esm',loader:{'.webp':'dataurl'},write:false});
 const {COLLECTION_ART}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
 assert.deepEqual(Object.keys(COLLECTION_ART).sort(),LEGACY_DECOR.filter(d=>Number(d.chapterId.slice(1))<=9).map(d=>d.id).sort());for(const src of Object.values(COLLECTION_ART))assert.match(src,/^data:image\/webp;base64,/);
});

test('all original and expedition pixel portraits retain distinct ink, transparent margin and a field note', async () => {
 const {ALBUM_KINDS,ALBUM_CELL_WIDTH,ALBUM_CELL_HEIGHT}=await import('../src/pixel/art/album-index.ts');
 const {fieldGuide}=await import('../src/client/field-guide.ts');
 const {CHAPTERS}=await import('../src/collection.ts');
 const {marineFish}=await import('../src/marine-fish.ts');
 const rewards=CHAPTERS.flatMap(c=>c.rewards);
 assert.ok(CHAPTERS.every(c=>c.rewards.length>=8));
 assert.equal(new Set(rewards).size,rewards.length);
 assert.ok(DECOR.every(d=>fieldGuide(d.id)?.length===3));
 assert.deepEqual(new Set(DECOR.filter(d=>d.kind!=='scenery').map(d=>d.id)),new Set(rewards));
 const sheets=[
   ['album',ALBUM_KINDS,ALBUM_CELL_WIDTH,ALBUM_CELL_HEIGHT],
   ['expedition-album',marineFish.map(f=>f.kind),180,128]
 ];
 for(const [sheet,kinds,w,h] of sheets){
   const {data,info}=await sharp('src/pixel/art/'+sheet+'.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
   assert.equal(info.width,w*10);assert.equal(info.height,h*Math.ceil(kinds.length/10));
   const fingerprints=new Set();
   for(let i=0;i<Math.ceil(kinds.length/10)*10;i++){
     const cell=Buffer.alloc(w*h*4);let ink=0,clear=0;
     for(let y=0;y<h;y++){
       const start=((Math.floor(i/10)*h+y)*info.width+i%10*w)*4;
       data.copy(cell,y*w*4,start,start+w*4);
     }
     for(let j=3;j<cell.length;j+=4){if(cell[j]>100)ink++;else if(cell[j]===0)clear++;}
     if(i>=kinds.length){assert.equal(ink,0);continue;}
     assert.ok(ink>80&&clear>100,kinds[i]);fingerprints.add(cell.toString('base64'));
   }
   assert.equal(fingerprints.size,kinds.length);
 }
});
