/** Register illustrations on native pixel grids; thumbnails and aquarium placements read the same atlas. */
import sharp from 'sharp';
import {writeFile, mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';

const path = p => fileURLToPath(new URL(p,import.meta.url));
const src = p => path('./coast/'+p+'.webp');
const dest = p => path('../../src/pixel/art/shop/'+p);
const catalogue = await build({entryPoints:[path('../../src/shop-catalog.ts')],bundle:true,format:'esm',write:false});
const {SHOP_ITEMS} = await import('data:text/javascript;base64,'+Buffer.from(catalogue.outputFiles[0].contents).toString('base64'));
const propIds = [
 'basalt-arch','sandstone-stairs','violet-geode','ruined-columns','table-coral','driftwood',
 'vase-sponges','pearl-throne','diving-helm','mini-sub','astrolabe','pearl-chest',
 'spring-lamp','moon-rabbit','dragon-boat','blossom-bridge','pumpkin-beacon','kelp-tree',
 'lotus-lamp','whale-cup-2026','orrery-2027','starmap-2026','sea-dome','blue-torii',
];
const natureIds = [
 'sea-lily','tube-sponge','rose-boulder','coral-lace','obsidian-spires','sand-ripple-rock',
 'stair-ruin','fan-sculpture','little-anchor','coral-bonsai','heart-letter','ocean-globe',
];
const starTideIds = [
 'coral-lion-2027','seahorse-duet-2027','jade-dragon-drum-2027','blue-survey-buoy-2027',
 'milky-way-loom-2027','paper-boat-lantern-2027','crescent-pavilion-2027','hermit-jack-2027',
 'snow-whale-globe-2027','orrery-2027','voyager-sextant-2027','horn-beacon-2027',
];
const waterIds = ['water-sunlit','water-moon','water-ice','water-harbour'];
const clean = {r:0,g:0,b:0,alpha:0};
const cell=240, columns=8;
const tiles = new Map();

async function registerSheet(source, ids, cols, rows) {
  const {data,info:{width:w,height:h}}=await sharp(src(source)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const n=w*h, owner=new Int16Array(n).fill(-1), queue=new Int32Array(n);
  // Whole connected silhouettes are assigned to their physical centres. Long bows and tree
  // branches may legitimately cross the mathematical gridline and must not get amputated.
  for(let pix=0;pix<n;pix++) {
    if(data[pix*4+3]<111 || owner[pix]!==-1) continue;
    let head=0, tail=1, x0=w,x1=0,y0=h,y1=0;
    queue[0]=pix;owner[pix]=-2;
    while(head<tail) {
      const at=queue[head++], x=at%w,y=Math.floor(at/w);
      x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
      for(let dy=Math.max(-1,-y);dy<=Math.min(1,h-1-y);dy++)for(let dx=Math.max(-1,-x);dx<=Math.min(1,w-1-x);dx++){
        const next=at+dy*w+dx;
        if(owner[next]===-1 && data[next*4+3]>=111){owner[next]=-2;queue[tail++]=next;}
      }
    }
    const col=Math.min(cols-1,Math.floor((x0+x1+1)/2/w*cols));
    const row=Math.min(rows-1,Math.floor((y0+y1+1)/2/h*rows));
    const slot=tail>=12 ? row*cols+col : -3;
    for(let i=0;i<tail;i++)owner[queue[i]]=slot;
  }
  for(const [slot,id] of ids.entries()) {
    let x0=w,x1=0,y0=h,y1=0;
    for(let i=0;i<n;i++)if(owner[i]===slot){
      const x=i%w,y=Math.floor(i/w);x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
    }
    if(x1-x0<w/cols*.39||y1-y0<h/rows*.36) throw Error('missing registration: '+id);
    const width=x1-x0+1,height=y1-y0+1,result=Buffer.alloc(width*height*4);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const from=(y0+y)*w+x0+x, to=(y*width+x)*4;
      if(owner[from]!==slot)continue;
      for(let k=0;k<3;k++) result[to+k]=data[4*from+k];
      result[to+3]=255;
    }
    tiles.set(id,await sharp(result,{raw:{width,height,channels:4}}).png().toBuffer());
  }
}
await mkdir(dest(''),{recursive:true});
await Promise.all([registerSheet('props',propIds,6,4),registerSheet('nature',natureIds,4,3)]);

// This edition also redraws the preannounced orrery, preserving its existing SKU and anchor.
await registerSheet('star-tide-source',starTideIds,4,3);
const heritageIds=SHOP_ITEMS.filter(item=>item.legacyChapterId).map(item=>item.id);
await Promise.all([0,1,2].map(i=>registerSheet('heritage'+(i+1),heritageIds.slice(i*6,i*6+6),3,2)));

// Each environment has its own seabed, perspective and lighting. Preserve its original framing.
const cards=[];
for(const [index,name] of ['base','sunlit','moon','ice','harbour'].entries()) {
  const source=src('environments/'+name);
  const png=await sharp(source).resize(1664,936,{fit:'cover',kernel:'nearest'}).removeAlpha()
    .png({palette:true,colours:224,dither:0,effort:8}).toBuffer();
  const plate=await sharp(png).webp({lossless:true,effort:6}).toBuffer();
  await writeFile(dest('water-'+name+'.webp'),plate);
  if(index>0){
    const slot=index-1;
    tiles.set(waterIds[slot],plate);
    cards.push({input:await sharp(plate).resize(512,288,{kernel:'nearest'}).png().toBuffer(),left:slot%2*512,top:Math.floor(slot/2)*288});
  }
}
await sharp({create:{width:1024,height:576,channels:3,background:'#184351'}}).composite(cards)
  .webp({lossless:true,effort:6}).toFile(dest('postcards.webp'));
// Quantize on each object's own hue ramp. A single palette for the entire store would erase
// the indigo shadow of a white shell or the warm highlights on brass. Keep hard alpha edges.
function paintPalette(rgba,limit) {
  const hist=new Map(), keys=new Int32Array(rgba.length/4).fill(-1);
  for(let i=0;i<keys.length;i++) {
    const at=i*4;if(rgba[at+3]<128){rgba.fill(0,at,at+4);continue;}
    rgba[at+3]=255;
    const key=(rgba[at]>>3)*1024+(rgba[at+1]>>3)*32+(rgba[at+2]>>3);keys[i]=key;
    const p=hist.get(key)??{key,count:0,sum:[0,0,0]};p.count++;
    for(let c=0;c<3;c++)p.sum[c]+=rgba[at+c];
    hist.set(key,p);
  }
  const bins=[...hist.values()].map(p=>({...p,rgb:p.sum.map(v=>v/p.count)}));
  function box(list) {
    const n=list.reduce((a,b)=>a+b.count,0),mean=[0,0,0],variance=[0,0,0];
    for(const p of list)for(let c=0;c<3;c++)mean[c]+=p.sum[c]/n;
    for(const p of list)for(let c=0;c<3;c++)variance[c]+=(p.rgb[c]-mean[c])**2*p.count;
    const score=Math.max(...variance);
    return {list,n,mean,score,axis:variance.indexOf(score)};
  }
  const boxes=[box(bins)];
  while(boxes.length<limit) {
    boxes.sort((a,b)=>b.score-a.score);
    const biggest=boxes[0];if(biggest.list.length<2||!biggest.score)break;
    const list=biggest.list.sort((a,b)=>a.rgb[biggest.axis]-b.rgb[biggest.axis]);
    let j=1,mass=list[0].count;
    while(j<list.length-1&&mass<biggest.n/2)mass+=list[j++].count;
    boxes.splice(0,1,box(list.slice(0,j)),box(list.slice(j)));
  }
  const palette=boxes.map(b=>b.mean.map(Math.round));
  const registered=new Map();
  for(const p of bins) {
    let distance=Infinity,match=palette[0];
    for(const color of palette) {
      const delta=(color[0]-p.rgb[0])**2*.30+(color[1]-p.rgb[1])**2*.50+(color[2]-p.rgb[2])**2*.20;
      if(delta<distance){distance=delta;match=color;}
    }
    registered.set(p.key,match);
  }
  for(let i=0;i<keys.length;i++){const c=registered.get(keys[i]);if(c)rgba.set(c,i*4);}
}
const shots=[],index={};
for(const [i,item] of SHOP_ITEMS.entries()){
  const original=tiles.get(item.id);
  if(!original)throw Error('art missing: '+item.id);
  const {data,info}=await sharp(original).resize({width:cell-10,height:cell-10,fit:'inside',kernel:'nearest'})
    .ensureAlpha().raw().toBuffer({resolveWithObject:true});
  paintPalette(data,item.slot==='waters'?128:64);
  const x=i%columns*cell+Math.round((cell-info.width)/2), y=Math.floor(i/columns)*cell+Math.round((cell-info.height)/2);
  shots.push({input:data,raw:{width:info.width,height:info.height,channels:4},left:x,top:y});index[item.id]=[i,x,y,info.width,info.height];
}
const rows=Math.ceil(shots.length/columns);
await sharp({create:{width:columns*cell,height:rows*cell,channels:4,background:clean}}).composite(shots).webp({lossless:true,effort:6}).toFile(dest('items.webp'));
await writeFile(dest('index.ts'),'// Generated by scripts/pixel-art/coast.mjs; tuple: shop slot, source x, y, width, height.\nexport const columns='+columns+',rows='+rows+';\nexport const tiles:Record<string,[number,number,number,number,number]>='+JSON.stringify(index,null,0)+';\n');
console.log(shots.length+' registered items, '+rows+' rows; four painted environments and one starter tank.');
