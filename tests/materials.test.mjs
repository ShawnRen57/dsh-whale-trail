import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
import {createHash} from 'node:crypto';
test('all active artwork decodes at shipping sizes and keeps transparent corners',async()=>{
 const badges=JSON.parse(await readFile('assets/catalog.json','utf8'));
 assert.equal(badges.length,107);
 for(const b of badges)for(const [dir,extension,size] of [['web','webp',384],['png-256','png',256]]){
  const file=`assets/${dir}/${b.id}.${extension}`,m=await sharp(file).metadata();assert.equal(m.width,size,b.id);assert.equal(m.height,size,b.id);assert.ok(m.hasAlpha,b.id);
  const {data,info}=await sharp(file).raw().toBuffer({resolveWithObject:true});assert.equal(data[info.channels-1],0,b.id+' corner must be transparent');
 }
});
test('dynamic review sheets contain badges and enough rows for expanded families',async()=>{
 for(const [file,minHeight] of [['assets/全量107枚徽章_审阅总览.png',5500],['assets/previews/progression.png',2200],['assets/previews/festivals.png',1400]]){
  const m=await sharp(file).metadata();assert.equal(m.width,1800);assert.ok(m.height>=minHeight,file);
  const stats=await sharp(file).extract({left:90,top:192,width:220,height:220}).stats();assert.ok(stats.channels[0].stdev>25,'review badge area must not be blank');
 }
});

test('every 2027 calendar date has unique original seal art, a legible rim and a calendar proof',async()=>{
 const {dates}=JSON.parse(await readFile('assets/calendar-2027.json','utf8'));
 const seen=new Set();
 for(const key of Object.keys(dates)){
  const file='assets/badges/festival.'+key+'.2027.png';
  const meta=await sharp(file).metadata();
  assert.deepEqual([meta.width,meta.height,meta.hasAlpha],[1024,1024,true],key);
  const sample=await sharp(file).extract({left:352,top:302,width:320,height:250}).resize(80,64).raw().toBuffer();
  seen.add(createHash('sha256').update(sample).digest('hex'));
  const {data,info}=await sharp(file).extract({left:420,top:70,width:180,height:52}).raw().toBuffer({resolveWithObject:true});
  let dark=0;for(let i=0;i<data.length;i+=info.channels) if(data[i]<60 && data[i+1]<85 && data[i+3]>240)dark++;
  assert.ok(dark>550,key+' missing upper ring lettering');
 }
 assert.equal(seen.size,24);
 const proof=await sharp('docs/images/festivals-2027.webp').metadata();
 assert.deepEqual([proof.width,proof.height],[2400,1990]);
});
