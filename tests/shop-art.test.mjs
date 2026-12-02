import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';
import sharp from 'sharp';

const {outputFiles}=await build({stdin:{contents:`
 export * from './src/shop-catalog.ts';
 export * from './src/pixel/shop-setting.ts';
 export * from './src/pixel/art/shop/index.ts';`, resolveDir:process.cwd()},
  platform:'node',format:'esm',target:'es2022',bundle:true,write:false,loader:{'.webp':'dataurl'}});
const {SHOP_ITEMS,placedShopItems,waterPoster,tiles,columns,rows}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'));

test('every purchasable decoration has its own cutout and registered scene position',async()=>{
  const ids=SHOP_ITEMS.map(x=>x.id);
  assert.equal(ids.length,new Set(ids).size);
  assert.deepEqual(Object.keys(tiles).sort(),[...ids].sort());
  const {info,data}=await sharp('src/pixel/art/shop/items.webp').ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const cell=info.width/columns;assert.equal(info.height/rows,cell);
  for(const p of SHOP_ITEMS) {
    const [i,x,y,w,h]=tiles[p.id];
    assert.ok(w>0 && h>0 && x>=i%columns*cell && x+w<=(i%columns+1)*cell);
    assert.ok(y>=Math.floor(i/columns)*cell && y+h<=(Math.floor(i/columns)+1)*cell);
    let solid=0;
    for(let b=y;b<y+h;b+=3)for(let a=x;a<x+w;a+=3)solid+=data[(b*info.width+a)*4+3]>127?1:0;
    assert.ok(solid>70,p.id+' blank portrait');
    if(p.slot==='waters'){assert.notEqual(waterPoster([p.id]),waterPoster([]));continue;}
    assert.equal(placedShopItems([p.id]).length,1,p.id);
  }
  assert.deepEqual(placedShopItems([]),[]);
  assert.deepEqual(placedShopItems(['retired-or-unknown']),[]);
  assert.equal(placedShopItems(ids).length,new Set(SHOP_ITEMS.filter(x=>x.slot!=='waters').map(x=>x.slot)).size);
});
test('legacy placement keeps all original furnishing slots and all badge gates refer to live badges',async()=>{
  const ids=new Set(JSON.parse(await readFile('assets/catalog.json','utf8')).map(x=>x.id));
  const legacy=SHOP_ITEMS.filter(x=>x.legacyChapterId);
  assert.equal(legacy.length,17);assert.equal(placedShopItems(legacy.map(x=>x.id)).length,17);
  for(const p of SHOP_ITEMS){
    assert.ok(p.enName&&p.enDescription&&p.description&&Number.isInteger(p.price)&&p.price>0,p.id);
    if(p.badgeId)assert.ok(ids.has(p.badgeId),p.badgeId);
    if(p.category==='yearly')assert.ok(p.startsOn&&p.endsOn>=p.startsOn);
  }
});

test('the five environment plates retain their pixel detail and aspect ratio in portrait and panoramic glass',async()=>{
  const {waterCrop}=await import('../src/pixel/reef-depth.ts');
  for(const theme of ['base','sunlit','moon','ice','harbour']){
    const meta=await sharp('src/pixel/art/shop/water-'+theme+'.webp').metadata();
    assert.equal(meta.width,1664);assert.equal(meta.height,936);
    for(const [w,h] of [[1152,648],[412,568],[1600,456]]){
      const crop=waterCrop(meta.width,meta.height,w,h);
      assert.ok(crop.left>=-1e-9&&crop.top>=-1e-9);
      assert.ok(crop.left+crop.width<=meta.width+1e-9&&crop.top+crop.height<=meta.height+1e-9);
      assert.ok(Math.abs(crop.width/crop.height-w/h)<1e-9);
    }
  }
});
