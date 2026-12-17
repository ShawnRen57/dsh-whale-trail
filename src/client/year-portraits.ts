import type {CSSProperties} from 'react';
import {PERSONA_CODES,type PersonaCode} from '../year-personas.ts';
import {artUrl} from './art-url.ts';
import atlas from './art/keepers.webp';

// A single, offline source for the profile, field guide, print and video.
const tints=['#dfbeff','#8cf2c8','#9ddcff','#ffcb75'];
export function portraitSlot(code:PersonaCode){
 const i=PERSONA_CODES.indexOf(code);
 if(i<0)throw Error('Missing keeper portrait');
 return {column:i%4,row:Math.floor(i/4)};
}
export function typeTint(code:PersonaCode|'00'){
 return code==='00'?'#ffda91':tints[portraitSlot(code).row];
}
export function portraitStyle(code:PersonaCode):CSSProperties{
 const {column,row}=portraitSlot(code);
 return {
  backgroundImage:'url("'+artUrl(atlas)+'")',
  backgroundPosition:(column*100/3)+'% '+(row*100/3)+'%'
 };
}
export async function portraitTile(code:PersonaCode){
 const {column,row}=portraitSlot(code);
 const img=new Image();
 img.src=artUrl(atlas);
 await img.decode();
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=320;
 const ctx=canvas.getContext('2d');
 if(!ctx)throw Error('Portrait canvas unavailable');
 ctx.drawImage(img,column*320,row*320,320,320,0,0,320,320);
 return canvas;
}
