import {useEffect,type RefObject} from 'react';
import {finishSheet} from '../pixel/inks.ts';
import {artUrl} from './art-url.ts';
import album from '../pixel/art/album.webp';
import expedition from '../pixel/art/expedition-album.webp';
import items from '../pixel/art/shop/items.webp';

/** The old and new albums ship at different resolutions. Give each specimen the same
 * 180×128 pixel grid and the swimming sprites' dorsal light / indigo shadow palette.
 * The original image is displayed while the offline print is being prepared. */
const stock={
  specimen:[album,1800,1024],
  expedition:[expedition,1800,1280],
  objects:[items,1536,1728]
} as const;
type Sheet=keyof typeof stock;
const sheets=new Map<Sheet,Promise<string>>();
function print(key:Sheet){
  const pending=sheets.get(key);
  if(pending)return pending;
  const task=new Promise<string>((resolve,reject)=>{
    const [src,width,height]=stock[key];
    const image=new Image();
    image.onload=()=>{
      try{
        const canvas=document.createElement('canvas');
        canvas.width=width;canvas.height=height;
        const ctx=canvas.getContext('2d',{willReadFrequently:true});
        if(!ctx){reject();return;}
        ctx.imageSmoothingEnabled=true;
        ctx.drawImage(image,0,0,width,height);
        finishSheet(ctx,width,height);
        canvas.toBlob(blob=>blob?resolve(URL.createObjectURL(blob)):reject(),'image/png');
      }catch(err){reject(err);}
    };
    image.onerror=reject;
    image.src=artUrl(src);
  }).catch(()=>artUrl(stock[key][0]));
  sheets.set(key,task);
  return task;
}
export function usePrintedPlates(root:RefObject<HTMLElement>,tab:string){
  useEffect(()=>{
    if(!root.current || typeof Image==='undefined'||typeof URL.createObjectURL!=='function')return;
    let live=true;
    const needed:Sheet[]=tab==='collection'?['specimen','expedition']:tab==='aquarium'?['specimen','expedition','objects']:tab==='shop'?['objects']:['specimen'];
    const start=async()=>{
      for(const key of needed){
        if(!live)return;
        const src=await print(key);
        if(live)root.current?.style.setProperty('--wt-print-'+key,'url("'+src+'")');
      }
    };
    const handle=window.setTimeout(()=>void start(),90);
    return ()=>{live=false;window.clearTimeout(handle);};
  },[tab,root]);
}
