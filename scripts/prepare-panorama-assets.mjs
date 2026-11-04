/** Normalize built-in generated atlases; original art is never redrawn/overwritten. */
import sharp from'sharp';import{mkdir,readFile,writeFile,readdir}from'node:fs/promises';import{existsSync}from'node:fs';import{createHash}from'node:crypto';
const root='assets/aquarium-v2';await mkdir(root,{recursive:true});
const hash=b=>createHash('sha256').update(b).digest('hex');
const manifest={version:2,columns:3,rows:2,marine:{},pet:{},habitat:null};
const ids=JSON.parse(await readFile('docs/art/collection-manifest.json','utf8')).items.map(i=>i.id);
const petIds=['pet-idle','pet-walk','pet-run','pet-react'];
for(const id of [...ids,...petIds]){
 const original=`${root}/originals/${id}.png`;if(!existsSync(original)||!existsSync(`docs/art/generated/${id}.json`))continue;
 const isPet=id.startsWith('pet-'),cell=isPet?512:384;
 const source=await sharp(original).resize(1536,1024,{fit:'fill'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});const frames=[],boxes=[];
 for(let frame=0;frame<6;frame++){
  const pixels=Buffer.alloc(512*512*4);let x0=512,y0=512,x1=0,y1=0;
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
   const off=((Math.floor(frame/3)*512+y)*1536+(frame%3)*512+x)*4,to=(y*512+x)*4;let a=source.data[off+3];a=a<16?0:a<32?Math.round((a-16)*2):a>230?255:a;
   if(a){source.data.copy(pixels,to,off,off+3);pixels[to+3]=a;}if(a>=96){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
  }
  if(x1<=x0||y1<=y0)throw Error(id+' frame '+frame+' has no subject');
  const w=x1-x0+1,h=y1-y0+1;frames.push({pixels,x:x0,y:y0,w,h});boxes.push([x0,y0,w,h]);
 }
 const maxWidth=Math.max(...frames.map(f=>f.w)),maxHeight=Math.max(...frames.map(f=>f.h)),base=Math.max(...frames.map(f=>f.y+f.h));
 const fixed=['c1-kelp','c1-shell','c2-coral','c2-anemone','c3-starfish','c4-lighthouse','c5-reef','c6-seafan','c7-shipwreck','c8-vent','c9-observatory'].includes(id);
 const scale=Math.min(cell*(isPet?.84:.86)/maxHeight,cell*.86/maxWidth),anchorY=isPet?.94:fixed?.91:.5;
 const rendered=[],frameHashes=[],curves=[];let normalizedBounds;
 for(let n=0;n<6;n++){
  const f=frames[n],w=Math.max(1,Math.round(f.w*scale)),h=Math.max(1,Math.round(f.h*scale));const cropped=await sharp(f.pixels,{raw:{width:512,height:512,channels:4}}).extract({left:f.x,top:f.y,width:f.w,height:f.h}).resize(w,h).png().toBuffer();
  const left=Math.round((cell-w)/2),top=Math.round(isPet||fixed?anchorY*cell-(base-f.y)*scale:(cell-h)/2);
  const png=await sharp({create:{width:cell,height:cell,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite([{input:cropped,left,top}]).png().toBuffer();rendered.push(png);frameHashes.push(hash(png));
  if(!n)normalizedBounds=[left/cell,top/cell,w/cell,h/cell];
  const raw=await sharp(png).raw().toBuffer();const curve=[];
  for(let bin=0;bin<20;bin++){let sum=0,weight=0;const x0=Math.floor(bin*cell/20),x1=Math.ceil((bin+1)*cell/20);for(let y=0;y<cell;y++)for(let x=x0;x<x1;x++){const a=raw[(y*cell+x)*4+3];if(a>72){sum+=y*a;weight+=a;}}curve.push(weight?sum/weight/cell:.5);}curves.push(curve);
 }
 const file=`${root}/${id}.webp`;await sharp({create:{width:cell*3,height:cell*2,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(rendered.map((input,n)=>({input,left:n%3*cell,top:Math.floor(n/3)*cell}))).webp({quality:94,alphaQuality:100,effort:5}).toFile(file);
 const entry={file,cell,columns:3,rows:2,frames:6,anchor:[.5,anchorY],bounds:normalizedBounds,frameHashes,curves,sourceSha256:hash(await readFile(original)),sha256:hash(await readFile(file))};
 if(isPet)manifest.pet[id.slice(4)]=entry;
 else{manifest.marine[id]=entry;await sharp(rendered[0]).resize(512,512).webp({quality:95,alphaQuality:100}).toFile(`assets/collection/${id}.webp`);}
}
if(existsSync(root+'/originals/habitat.png')){const file=root+'/habitat.webp';await sharp(root+'/originals/habitat.png').resize(1920,1200).webp({quality:95}).toFile(file);manifest.habitat={file,waterline:.875,floorline:.92,sha256:hash(await readFile(file))};}
await writeFile(root+'/manifest.json',JSON.stringify(manifest)+'\n');await writeFile('docs/art/aquarium-v2-manifest.json',JSON.stringify(manifest,null,2)+'\n');
let imports='',data='';let n=0;for(const[kind,items]of[['MARINE_ATLASES',manifest.marine],['PET_ATLASES',manifest.pet]]){let entries=[];for(const[id,value]of Object.entries(items)){const name='atlas'+n++;imports+=`import ${name} from '../../${value.file}';\n`;entries.push(`${JSON.stringify(id)}:{...${JSON.stringify(value)},src:${name}}`);}data+=`export const ${kind}:Readonly<Record<string,AtlasArt>>={${entries.join(',')}};\n`;}
if(manifest.habitat)imports+=`import habitat from '../../${manifest.habitat.file}';\n`;
await writeFile('src/client/panorama-art.ts',`/** Generated offline art registry. */\n${imports}export interface AtlasArt{src:string;file:string;cell:number;columns:number;rows:number;frames:number;anchor:number[];bounds:number[];curves:number[][];}\n${data}export const HABITAT_ART=${manifest.habitat?'habitat':"''"};\n`);
console.log(`Normalized ${Object.keys(manifest.marine).length}/36 marine and ${Object.keys(manifest.pet).length}/4 companion atlases.`);
