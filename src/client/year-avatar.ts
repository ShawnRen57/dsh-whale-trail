import type {Snapshot} from './BadgeDialog.tsx';
import {isPersonaOutfit,outfitPersona} from '../partner-catalog.ts';
import {portraitTile} from './year-portraits.ts';
import {currentOutfit} from './partner-store.ts';
import {getSea} from './sea-settings.ts';
import {festivalToday} from './seasons.ts';
import {resolveWeather} from '../pixel/weather.ts';
import {accessory} from '../partner.ts';
import {pixelCompanionSheet} from '../pixel/companion-art.ts';
import {wearGift} from '../pixel/keeper-gifts.ts';
import {artUrl} from './art-url.ts';

/** Export the keeper alone, at the registered HD scale, even in water-only mode.
 * Her smiling pose and clothes use the exact same pose coordinates as the aquarium. */
export async function yearAvatar(data:Snapshot):Promise<HTMLCanvasElement>{
 const profile=data.profileId??'personal',sea=getSea(profile),now=new Date();
 const style=currentOutfit(profile,data.partner?.profile===profile?data.partner.settings?.outfit:undefined);
 const gift=accessory(style,resolveWeather(sea.weather,now,data.preferences.aquarium.timeOfDay),
    sea.seasonal?festivalToday(data.timezone,now):undefined);
 if(gift&&isPersonaOutfit(gift))return portraitTile(outfitPersona(gift));
 const image=new Image();
 await new Promise<void>((ok,fail)=>{
   image.onload=()=>ok();
   image.onerror=()=>fail(Error('Companion sheet unavailable'));
   image.src=artUrl(pixelCompanionSheet);
 });
 const tile=320,row=0,frame=3;
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=tile;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 if(!ctx)throw Error('Companion canvas unavailable');
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(image,frame*tile,row*tile,tile,tile,0,0,tile,tile);
 if(gift)wearGift(ctx,gift,tile,row,frame,false);

 // Crop after dressing, including high caps, flowing ribbons and the tip of the tail.
 const pixels=ctx.getImageData(0,0,tile,tile);
 let left=tile,top=tile,right=-1,bottom=-1;
 for(let y=0;y<tile;y++)for(let x=0;x<tile;x++){
   if(!pixels.data[(y*tile+x)*4+3])continue;
   left=Math.min(left,x);top=Math.min(top,y);
   right=Math.max(right,x);bottom=Math.max(bottom,y);
 }
 if(right<left)throw Error('Empty companion artwork');
 canvas.width=right-left+1;
 canvas.height=bottom-top+1;
 ctx.putImageData(pixels,-left,-top);
 return canvas;
}
