import test from'node:test';import assert from'node:assert/strict';import{readFile,access}from'node:fs/promises';import{existsSync}from'node:fs';import sharp from'sharp';
test('all36 collectible atlases and four companion action atlases are normalized, transparent and genuinely multi-pose',async()=>{
 assert.ok(existsSync('assets/aquarium-v2/manifest.json'),'normalized production manifest is missing');const m=JSON.parse(await readFile('assets/aquarium-v2/manifest.json','utf8'));
 assert.equal(Object.keys(m.marine).length,36);assert.deepEqual(Object.keys(m.pet).sort(),['idle','react','run','walk']);
 for(const item of [...Object.values(m.marine),...Object.values(m.pet)]){const meta=await sharp(item.file).metadata();assert.equal(meta.hasAlpha,true,item.file);assert.equal(meta.width,item.cell*3);assert.equal(meta.height,item.cell*2);assert.equal(item.frames,6);assert.ok(new Set(item.frameHashes).size>=3,item.file+' needs real pose variation');const {data,info}=await sharp(item.file).raw().toBuffer({resolveWithObject:true});for(let c=0;c<6;c++){const px=(Math.floor(c/3)*item.cell*info.width+(c%3)*item.cell)*4;assert.equal(data[px+3],0,'cell corner must be transparent');}}
 for(const[id,item]of Object.entries(m.marine)){await access('assets/collection/'+id+'.webp');assert.ok(item.bounds[2]>.1&&item.bounds[3]>.1);assert.equal(item.curves.length,6);}
});
