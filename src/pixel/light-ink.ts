/** The companion, corals and bottom dwellers cast stepped two-tone contact shadows.
 * Draw on the destination pixel lattice, without a blur/filter pass. */
export function contact(
  c:CanvasRenderingContext2D,x:number,y:number,span:number,height:number,
  strength:number,material:'sand'|'tile'='sand',side=1,
){
  const u=Math.max(1,Math.round(height));
  const half=Math.max(2,Math.round(span*.5));
  const xx=Math.round(x), yy=Math.round(y);
  const edge=Math.max(1,Math.round(half*.61));
  c.save();
  c.globalAlpha=strength*.46;
  c.fillStyle=material==='tile'?'#54395b':'#17325a';
  c.fillRect(xx-half+side*u,yy-u,half*2,2*u);
  c.fillRect(xx-edge+side*u,yy-2*u,edge*2,u);
  c.fillRect(xx-edge+side*u,yy+u,edge*2,u);
  c.globalAlpha=strength*.64;
  c.fillStyle=material==='tile'?'#443458':'#0a2241';
  c.fillRect(xx-edge,yy-u,edge*2,u);
  c.restore();
}

/** Minute changes reuse the cached pose until its actual lighting period changes.
 * Source-atop preserves the transparent cutout and the hue of the face and costume. */
export function spill(ctx:CanvasRenderingContext2D,w:number,h:number,period?:string){
  if(!period||period==='day')return;
  ctx.save();
  ctx.globalCompositeOperation='source-atop';
  ctx.globalAlpha=period==='night'?.125:.095;
  ctx.fillStyle=period==='dawn'?'#ffd185':period==='dusk'?'#ed805f':'#224481';
  ctx.fillRect(0,0,w,h);
  ctx.globalAlpha=period==='night'?.045:.032;
  const top=period==='night'?'#96ebff':'#fff2cf';
  if(typeof ctx.createLinearGradient==='function'){
    const glow=ctx.createLinearGradient(0,0,0,h*.52);
    glow.addColorStop(0,top);
    glow.addColorStop(1,top+'00');
    ctx.fillStyle=glow;
    ctx.fillRect(0,0,w,h);
  }
  ctx.restore();
}

/** A high-density display can request a multi-megapixel surface even for a 13" tank.
 * Ease that fill-rate cost under load. Preserve CSS resolution for normal screen sizes. */
export function outputSize(cssW:number,cssH:number,dpr:number,zoom:number,light:boolean) {
  const pitch=zoom===1?1:Math.max(1,Math.round(zoom*cssH/726));
  // On a struggling device avoid supersampling. A 1280x800 panel uses one physical
  // draw per display pixel instead of scaling several large transparent layers at 2x.
  const maxPixels=light?Math.min(cssW*cssH,1920*1200):2048*2048;
  const ratio=Math.min(zoom===1?dpr:1/pitch,4096/Math.max(cssW,cssH),Math.sqrt(maxPixels/(cssW*cssH)));
  return {width:Math.max(1,Math.floor(cssW*ratio)),height:Math.max(1,Math.floor(cssH*ratio))};
}
