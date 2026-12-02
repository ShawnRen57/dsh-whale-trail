import sharp from 'sharp';
import {fileURLToPath} from 'node:url';

const path = name => fileURLToPath(new URL(name, import.meta.url));
const cell = 320;
const standingHeight = 270;
const contact = 302;

// These are the keeper's shared game inks: indigo cape and boots, cyan locks,
// sea-glass sash, coral ribbon, brass details, warm linen and skin.
const inks = [
  '192238','202944','292e50','32385c','393f68','414977','4b5488','55649a','6579ac','7b91bd','9aafce',
  '19384e','234961','2d627d','387d99','4696ae','59acc1','77c4d4','a5dae0',
  '324d56','45676c','5b8386','79a7a7','92bfb9','b6d5c7',
  '5c404c','7d525d','a2686b','c77f77','e39881','f2b393','ffd0aa','ffdfbd','ffebcb',
  '554a57','70616d','8d797e','a8908e','bba69e','d3bdaf','e4d2bd','f3e3cb','fff2d9',
  '765951','9c735b','ba956c','ddb780','f6d9a0'
].map(hex => [0,2,4].map(index => Number.parseInt(hex.slice(index,index+2),16)));

const colourCache = new Map();
function nearest(r,g,b) {
  const key = (r<<16)|(g<<8)|b;
  const cached = colourCache.get(key);
  if (cached !== undefined) return cached;
  let nearest = inks[0], distance = Infinity;
  for (const ink of inks) {
    const delta = (r-ink[0])**2 + 1.25*(g-ink[1])**2 + (b-ink[2])**2;
    if (delta < distance) {
      distance = delta;
      nearest = ink;
    }
  }
  colourCache.set(key,nearest);
  return nearest;
}

function setInks(pixels) {
  for (let i=0;i<pixels.length;i+=4) {
    if (pixels[i+3] < 128) {
      pixels.fill(0,i,i+4);
      continue;
    }
    const [r,g,b] = nearest(pixels[i],pixels[i+1],pixels[i+2]);
    pixels[i]=r;
    pixels[i+1]=g;
    pixels[i+2]=b;
    pixels[i+3]=255;
  }
}

async function registeredPose(source, width, height, row, column) {
  const left = Math.round(column*width/4), top = Math.round(row*height/4);
  const crop = {left,top,width:Math.round((column+1)*width/4)-left,height:Math.round((row+1)*height/4)-top};
  // A single scale preserves head, eye and shoe proportions through all actions.
  // In the running drawings the bent legs really clear the floor.
  const side = Math.round(crop.height * standingHeight / 302);
  const pixels = await sharp(source).extract(crop).resize(side,side,{kernel:'lanczos3'}).ensureAlpha().raw().toBuffer();
  setInks(pixels);
  let foot = -1;
  for (let i=3;i<pixels.length;i+=4) if (pixels[i]) foot = Math.floor((i-3)/(side*4));
  if (foot < 0) throw Error('Missing whale keeper pose at '+row+', '+column);
  const groundOffset = row===2 ? 44 : contact-foot;
  const frame = await sharp(pixels,{raw:{width:side,height:side,channels:4}}).png().toBuffer();
  return sharp({create:{width:cell,height:cell,channels:4,background:'#0000'}})
    .composite([{input:frame,left:Math.round((cell-side)/2),top:groundOffset<0?0:groundOffset}])
    .png().toBuffer();
}

async function compactPose(frame) {
  const size = cell/2;
  const pixels = await sharp(frame).resize(size,size,{kernel:'lanczos3'}).ensureAlpha().raw().toBuffer();
  setInks(pixels);
  return sharp(pixels,{raw:{width:size,height:size,channels:4}}).png().toBuffer();
}

export async function bakeCompanion() {
  const source = path('gallery-maid-source.png');
  const {width,height} = await sharp(source).metadata();
  if (width/4<standingHeight || height/4<standingHeight) throw Error('Full-resolution 4×4 keeper drawings required.');
  const pieces = [];
  for (let row=0;row<4;row++) for (let column=0;column<4;column++) {
    const frame = await registeredPose(source,width,height,row,column);
    const index = row*4+column;
    pieces.push({input:frame,left:column*cell,top:row*cell});
    pieces.push({input:await compactPose(frame),left:(index%8)*cell/2,top:4*cell+Math.floor(index/8)*cell/2});
  }
  await sharp({create:{width:cell*4,height:cell*5,channels:4,background:'#0000'}})
    .composite(pieces).webp({lossless:true,effort:6}).toFile(path('../../src/pixel/art/gallery-companion.webp'));
}
