import {useLayoutEffect,useRef} from 'react';
import {frameOf} from '../frames.ts';
import {paintFrame} from './frame-art.ts';

export function ReefFrame({equipped}:{equipped:readonly string[]}){
  const frame=frameOf(equipped);
  const ref=useRef<HTMLCanvasElement>(null);
  useLayoutEffect(()=>{
    const canvas=ref.current;
    if(!frame||!canvas)return;
    const draw=()=>{
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      // Draw at a fixed pixel density, independent of device scale. No animation loop.
      const unit=Math.min(w/324,h/216);
      const width=Math.min(2400,Math.round(w/unit)),height=Math.min(1600,Math.round(h/unit));
      if(canvas.width===width&&canvas.height===height&&canvas.dataset.painted===frame.id)return;
      canvas.width=width;canvas.height=height;
      const c=canvas.getContext('2d');
      if(c){paintFrame(c,width,height,frame.id);canvas.dataset.painted=frame.id;}
    };
    draw();
    if(typeof ResizeObserver==='undefined'){
      window.addEventListener('resize',draw);
      return ()=>window.removeEventListener('resize',draw);
    }
    const observer=new ResizeObserver(draw);
    observer.observe(canvas);
    return ()=>observer.disconnect();
  },[frame]);
  return frame?<canvas ref={ref} aria-hidden="true" data-reef-frame={frame.id} style={{position:'absolute',inset:0,width:'100%',height:'100%',imageRendering:'pixelated',pointerEvents:'none'}}/>:null;
}
