import {drawFestival,type FestivalKind} from '../pixel/festivals.ts';
import {festivalClock} from './seasons.ts';

export function seasonPainter(canvas:HTMLCanvasElement,kind:FestivalKind,zone?:string,preview=false){
  const c=canvas.getContext('2d');
  let last=-1,stamp=-1,clock=new Date(0);
  return (width:number,height:number,t:number,reduced:boolean)=>{
    if(!c)return;
    const scale=Math.min(1.5,1260/width,680/height);
    const w=Math.max(1,Math.round(width*scale)),h=Math.max(1,Math.round(height*scale));
    const second=preview?Math.floor(t):Math.floor(Date.now()/1000);
    if(canvas.width!==w||canvas.height!==h){
      canvas.width=w; canvas.height=h;c.imageSmoothingEnabled=false;
    }else if(t>=last&&t-last<1/25&&second===stamp)return;
    if(stamp!==second){clock=festivalClock(kind,t,zone,preview);stamp=second;}
    c.clearRect(0,0,w,h);
    drawFestival(c,kind,w,h,t,clock,reduced);
    last=t;
  };
}
