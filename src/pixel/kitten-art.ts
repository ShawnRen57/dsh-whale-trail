import {spill} from './light-ink.ts';
import {catAdornment,kittenCoat} from './cat-coat.ts';
import {catFurniture,kittenMotion,catRestPose} from './cat-scenes.ts';
import {poseTime} from '../panorama/daily-motion.ts';
import {dressKitten,isSuit} from './wardrobe-art.ts';
import type {Accessory} from '../partner.ts';
import {isPersonaOutfit} from '../partner-catalog.ts';
import {personaPin} from './persona-art.ts';
import type {CompanionState} from '../panorama/companion.ts';

/** Independent ground sprite; the held pose already includes the kitten between the keeper's sleeves. */
export function kittenPainter(button:HTMLButtonElement,getSheet:()=>HTMLImageElement|undefined){
  const shadow=button.nextElementSibling as HTMLElement|null;
  const cat=shadow?.nextElementSibling as HTMLCanvasElement|null;
  const ctx=cat?.getContext('2d');
  let lastSize=0,lastFrame='',lastTransform='',lastShade='';
  return(s:CompanionState,gift?:Accessory,period?:string)=>{
    const k=s.kitten,sheet=getSheet();
    if(!ctx||!cat||!shadow||!k||!sheet)return;
    const hidden=k.phase==='held';
    if(cat.hidden!==hidden)cat.hidden=hidden;
    if(shadow.hidden!==hidden)shadow.hidden=hidden;
    if(hidden)return;
    const dpr=Math.max(1,button.ownerDocument.defaultView?.devicePixelRatio||1);
    const width=Math.max(2,Math.round(s.height*.672*dpr/2)*2),height=width/2;
    const px=(v:number)=>Math.round(v*dpr)/dpr;
    let frame=0,facing=k.facing;
    if(k.phase==='play'||k.phase==='up'&&k.elapsed>=65&&k.elapsed<397||k.phase==='down'&&k.elapsed>=82&&k.elapsed<505)frame=3;
    // At the wrist the kitten folds its paws and looks out from the keeper's arms.
    if(k.phase==='up'&&k.elapsed>=397)facing=k.side;
    if((k.phase==='follow'||k.phase==='approach')&&k.elapsed>40)frame=1+Math.floor(k.elapsed/125)%2;
    const suit=gift&&(isSuit(gift)||isPersonaOutfit(gift))?gift:undefined;
    const d=s.daily,m=d?.motion;
    const still=k.phase==='sit';
    const beat=d&&m&&['light','sleep','catstretch','tease','groom','paw','gift'].includes(m)?poseTime(d):0;
    const pose=[period,frame,facing,suit,d?.coat,d?.collar,d?.toy,m,beat,still].join('/');
    const resting=still&&m==='sleep', stretch=still&&m==='catstretch';
    if(stretch||resting)frame=0;
    if(width!==lastSize||lastFrame!==pose){
      if(width!==lastSize){
        cat.width=width;cat.height=height;
        cat.style.width=width/dpr+'px';cat.style.height=height/dpr+'px';
        lastSize=width;
      }
      ctx.clearRect(0,0,width,height);ctx.imageSmoothingEnabled=false;ctx.save();
      if(facing<0){ctx.translate(width,0);ctx.scale(-1,1);}
      if(d)catFurniture(ctx,d,width,still,false);
      const atlas=kittenCoat(sheet,d?.coat,button.ownerDocument);
      ctx.save();
      if(d&&(stretch||resting)){
        const [x,y]=catRestPose(ctx,d,width,atlas);
        ctx.translate(x,y);
      }else ctx.drawImage(atlas,frame*320,320,320,160,0,0,width,height);
      if(d&&d.collar!=='none')catAdornment(ctx,d.collar,width,frame,false);
      else if(suit&&isPersonaOutfit(suit))personaPin(ctx,suit,width,frame);
      else if(suit)dressKitten(ctx,suit,width,frame);
      ctx.restore();
      if(d&&m)kittenMotion(ctx,d,width,still);
      if(d)catFurniture(ctx,d,width,still,true);
      cat.dataset.frame=String(frame)+'/'+beat;
      ctx.restore();spill(ctx,width,height,period);lastFrame=pose;
    }
    const x=s.width*k.x, foot=s.footY-s.height*k.lift;
    const transform='translate3d('+px(x-width/dpr*.5)+'px,'+px(foot-width/dpr*142/320)+'px,0)';
    if(transform!==lastTransform){cat.style.transform=transform;lastTransform=transform;}
    const shadeWidth=Math.max(3,Math.round(s.height*(.17-Math.min(.105,k.lift*.18))));
    const shadeHeight=Math.max(1,Math.round(s.height*.015));
    const shade='translate3d('+px(x-shadeWidth/2)+'px,'+px(s.footY-shadeHeight/2)+'px,0) scale('+shadeWidth+','+shadeHeight+')';
    if(shade!==lastShade){shadow.style.transform=shade;lastShade=shade;}
    if(cat.dataset.kittenPose!==k.phase)cat.dataset.kittenPose=k.phase;
  };
}
