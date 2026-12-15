import {christmasCoat,dressKeeper,isSuit,type Suit} from './wardrobe-art.ts';
import type {FestivalKind} from './festivals.ts';
/** Accessory coordinates are registered against the 320px sprite, including its lean while running. */
export function wearGift(ctx:CanvasRenderingContext2D,kind:FestivalKind|'snow'|Suit,size:number,row:number,frame:number,holding:boolean,styleCat=true){
  if(isSuit(kind))return dressKeeper(ctx,kind,size,row,frame,holding,styleCat);
  if(kind==='christmas')christmasCoat(ctx,size,row,frame,holding);
  const rear=holding&&frame===3;
  const x=holding?(rear?183:175):row===1?174:row===2?199:164;
  const y=holding?(rear?57:45):row===1?54+(frame%2?2:0):row===2?57+(frame%2?1:0):45;
  ctx.save();
  ctx.scale(size/320,size/320);
  ctx.translate(x,y);
  const ink='#21203e',vermilion='#d53340',wine='#781735',light='#fc6354',milk='#fff4db',shade='#e3bca7',gold='#ffca56';
  const b=(x:number,y:number,w:number,h:number,c:string)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  function pom(x:number,y:number){
    b(x-7,y-10,14,20,ink); b(x-10,y-6,20,12,ink);
    b(x-5,y-8,10,16,shade);b(x-8,y-4,16,9,shade);b(x-6,y-5,11,8,milk);b(x-3,y-8,7,3,milk);
  }
  if(kind==='christmas'){
    // Folded stocking cap with a stepped wool band, shaded along the fold.
    b(-39,-18,68,33,ink);b(-35,-27,54,11,ink);b(-52,-25,20,12,ink);
    b(-58,-20,14,23,ink);b(-30,-34,33,9,ink);b(-28,-38,22,8,ink);
    b(-25,-35,17,7,vermilion);b(-29,-31,29,8,vermilion);
    b(-48,-22,17,7,wine);b(-55,-18,9,23,vermilion);b(-33,-24,49,8,vermilion);
    b(-36,-16,62,27,wine);b(-27,-17,53,17,vermilion);b(-21,-22,28,14,light);b(-16,-28,14,10,light);
    b(-42,0,83,14,ink);b(-34,-6,66,10,ink);b(-25,-10,46,7,ink);
    b(-40,4,78,8,shade);b(-31,-3,60,10,milk);b(-22,-7,42,8,milk);b(-38,3,65,5,milk);
    pom(-51,9);
  }else if(kind==='new-year-eve'){
    for(const side of [-1,1]){
      const a=side*31;
      b(a-10,-1,21,19,ink);b(a-7,-4,15,26,wine);b(a-9,3,18,12,vermilion);
      b(a-4,0,10,12,light);b(a-4,3,4,4,milk);b(a-9,14,18,3,gold);
      b(a-1,18,3,13,gold);b(a-3,29,7,8,wine);b(a-2,31,5,8,vermilion);
    }
  }else if(kind==='snow'||kind==='winter-solstice'){
    if(!rear){
      const dx=row===2?-7:0,dy=row===1?5:0;
      b(-24+dx,68+dy,52,12,ink);b(-22+dx,70+dy,47,9,wine);b(-14+dx,76+dy,27,6,light);
      b(-23+dx,70+dy,28,5,vermilion);b(-8+dx,76+dy,6,5,milk);
      if(!holding){b(-21+dx,78+dy,12,22,wine);b(-20+dx,80+dy,8,15,light);b(-20+dx,92+dy,9,3,milk);}
    }
    pom(-29,14);
  }else{
    b(-31,5,7,26,ink);b(-41,14,27,7,ink);b(-29,6,4,23,gold);b(-38,16,21,4,gold);b(-31,14,8,8,milk);
  }
  ctx.restore();
}
