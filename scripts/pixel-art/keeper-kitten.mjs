import sharp from 'sharp';
import {fileURLToPath} from 'node:url';

const input=fileURLToPath(new URL('./keeper-kitten-source.png',import.meta.url));
const output=fileURLToPath(new URL('../../src/pixel/art/keeper-kitten.webp',import.meta.url));
const cell=320, ankle=302;
// Sample the registered keeper's own inks and add seven warm tones for the kitten.
const original=await sharp(fileURLToPath(new URL('../../src/pixel/art/gallery-companion.webp',import.meta.url))).raw().toBuffer();
const colors=new Map(['2e2330','54353a','8e5239','b77043','dc945a','efba7a','f5d39a'].map(hex=>
  [parseInt(hex,16),[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16))]));
for(let i=0;i<original.length;i+=4) {
  if(original[i+3]<=127) continue;
  const key=original.readUIntBE(i,3);
  if(!colors.has(key))colors.set(key,Array.from(original.subarray(i,i+3)));
}
const inks=Array.from(colors.values()), memo=new Map();
function nearest(raw,i) {
  const key=raw.readUIntBE(i,3),cached=memo.get(key);
  if(cached)return cached;
  let closest=inks[0],distance=Infinity;
  for(const ink of inks) {
    const d=(ink[0]-raw[i])**2+1.25*(ink[1]-raw[i+1])**2+(ink[2]-raw[i+2])**2;
    if(d<distance){closest=ink;distance=d;}
  }
  memo.set(key,closest);
  return closest;
}
const pieces=[];
for(let row=0;row<2;row++)for(let col=0;col<4;col++){
  const top=row?612:0, height=row?412:612;
  const crop=await sharp(input).extract({left:384*col,top,width:384,height}).ensureAlpha().raw().toBuffer();
  // Anchor to the boots, not the average silhouette (the tail moves the centroid).
  const footX=[188,187,190,166][col];
  const scale=row?0.465:270/507;
  let left=384,right=0,high=height,low=0;
  for(let y=0;y<height;y++)for(let x=0;x<384;x++){
    if(crop[(y*384+x)*4+3]<128)continue;
    left=Math.min(x,left);right=Math.max(x,right);high=Math.min(y,high);low=Math.max(y,low);
  }
  const width=Math.round((right-left+1)*scale),h=Math.round((low-high+1)*scale);
  const raw=await sharp(crop,{raw:{width:384,height,channels:4}})
    .extract({left,top:high,width:right-left+1,height:low-high+1}).resize(width,h,{kernel:'lanczos3'}).raw().toBuffer();
  for(let i=0;i<raw.length;i+=4){
    if(raw[i+3]<128){raw.fill(0,i,i+4);continue;}
    raw.set(nearest(raw,i),i);raw[i+3]=255;
  }
  const frame=await sharp(raw,{raw:{width,height:h,channels:4}}).png().toBuffer();
  pieces.push({input:frame,left:col*cell+Math.round(row?(cell-width)/2:160+(left-footX)*scale),top:row*cell+(row?142:ankle)-h});
}
await sharp({create:{width:cell*4,height:cell+160,channels:4,background:'#0000'}}).composite(pieces).webp({lossless:true,effort:6}).toFile(output);
