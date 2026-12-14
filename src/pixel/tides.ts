import type {TimeOfDay} from '../collection.ts';

type Period = Exclude<TimeOfDay,'auto'>;
type Context = CanvasRenderingContext2D;
export interface Lighting {
  period:Period;
  night:number;
  dawn:number;
  dusk:number;
}
const stops:[number,Period][]=[[5,'dawn'],[8,'day'],[17,'dusk'],[19,'night']];

/** Local civil time, independent of animation speed. The hour around each boundary
 * interpolates adjacent palettes. Fixed times are exact and cost no clock polling. */
export function tankLight(mode:TimeOfDay='auto',now=new Date()):Lighting {
  const hour=now.getHours()+now.getMinutes()/60;
  const state:Lighting={period:'night',dawn:0,dusk:0,night:0};
  if(mode!=='auto') {
    state.period=mode;
    if(mode!=='day') state[mode]=1;
    return state;
  }
  let last:Period='night';
  for(const [at,tone] of stops) {
    if(hour>=at) state.period=tone;
    if(Math.abs(hour-at)<.5) {
      const u=hour-at+.5, weight=u*u*(3-2*u);
      if(last!=='day') state[last]=1-weight;
      if(tone!=='day') state[tone]=weight;
      return state;
    }
    if(hour<at)break;
    last=tone;
  }
  if(state.period!=='day')state[state.period]=1;
  return state;
}

/** The light pass is baked on resize or clock change, never on each moving fish.
 * Different water palettes retain their local highlights, including the moon and harbour lamps. */
export function glaze(ctx:Context,w:number,h:number,theme:string,light:Lighting,shafts=true) {
  const {night,dawn,dusk}=light;
  const moon=theme==='water-moon', amber=theme==='water-harbour';
  ctx.save();
  ctx.globalCompositeOperation='source-atop';
  function veil(a:number,top:string,mid:string,base:string) {
    if(a<=0)return;
    const fade=ctx.createLinearGradient(0,0,0,h);
    fade.addColorStop(0,top);fade.addColorStop(.5,mid);fade.addColorStop(1,base);
    ctx.globalAlpha=a;ctx.fillStyle=fade;ctx.fillRect(0,0,w,h);
  }
  // Retain saturated blues in the shaded water, coloured ice at the surface and warm sand nearby.
  veil(.21,'#55dfef00','#0c689342','#15759832');
  veil(dawn, '#ffda8888','#ec9cb02b','#6745841d');
  veil(dusk*(amber?.77:1),'#ff835684','#c52d694d','#471d5247');
  veil(night*(moon?.65:1),'#12297761','#08164d77','#191c5066');
  // Sunbeams fall from the same side as the light painted on the original plates.
  const source=theme==='water-sunlit'?.823:theme==='water-moon'?.32:theme==='water-ice'?.53:.14;
  const pool=ctx.createRadialGradient(w*source,0,0,w*source,0,h*.84);
  pool.addColorStop(0,night>.5?'#7abaff':dusk>.5?'#ffca6b':'#ffffc2');
  pool.addColorStop(1,'#fffad000');
  ctx.fillStyle=pool;
  ctx.globalAlpha=.07+.12*night+.16*dawn+.24*dusk;
  ctx.fillRect(0,0,w,h);
  if(!shafts){ctx.restore();return;}
  // Quiet, stepped shafts of light through the water surface. Pixel steps preserve the grid.
  const sign=source>.5?-1:1;
  const u=Math.max(1,Math.round(h/210));
  for(let i=0;i<7;i++){
    const step=(.15+(i%3)*.075)*sign;
    ctx.fillStyle=night>.5?'#80cfff':dusk>.5?'#ffe481':'#cbfeeb';
    for(let y=0;y<h*.70;y+=u){
      const span=1-y/(h*.70);
      ctx.globalAlpha=span*span*(.029+.022*dawn+.022*night+.019*dusk);
      const x=w*source+((i*31)%93-47)*u+Math.round(y*step/u)*u;
      ctx.fillRect(Math.round(x),y,(2+i%5)*u+Math.round(y*.035),u);
    }
  }
  ctx.restore();
}

/** A handful of independent glints drift past the glass after sunset. */
export function nightPlankton(ctx:Context,w:number,h:number,t:number,light:Lighting) {
  const level=light.night+.34*light.dusk;
  if(level<=0)return;
  const pixel=Math.max(1,Math.round(h/460));
  ctx.save();
  for(let i=1;i<=44;i++){
    const x=Math.round(w*((i*.61803399)%1)+h*.014*Math.sin(t*.24+i));
    const y=Math.round(h*(.86-(i*.41421356+t*.015)%1*.8));
    const strength=.5+.5*Math.cos(t*(.71+.13*(i%3))+i*53);
    ctx.globalAlpha=level*(.16+.68*strength**3);
    ctx.fillStyle=i%4?'#77e9ff':'#fae597';
    ctx.fillRect(x,y,pixel,pixel);
    if(i%3===0){
      ctx.globalAlpha*=.39;
      ctx.fillRect(x-pixel,y,pixel*3,pixel);
      ctx.fillRect(x,y-pixel,pixel,pixel*3);
    }
  }
  ctx.restore();
}
