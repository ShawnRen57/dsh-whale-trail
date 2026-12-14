// Shared watercolour grade for the two original specimen sheets, the expedition and the
// separate whale drawings. Colours are projected into the same shadow, midtone and rim
// ramps. Input hue still identifies a species. No CSS filter or per-frame pixel readback.
const tables=[new Uint32Array(32768),new Uint32Array(32768),new Uint32Array(32768)];
function channel(value:number) {return Math.min(255,Math.max(0,Math.round(value)));}

/** Packed RGBA in the same byte order as the pose pages. The 5-bit cache bounds the
 * cost even for a fully populated exhibit. Preserve the source alpha exactly. */
export function reefInk(rgba:number,edge:0|1|2=0) {
  const alpha=rgba>>>24;
  if(!alpha)return 0;
  const r=rgba&255, g=(rgba>>>8)&255, b=(rgba>>>16)&255;
  const key=(r>>3)<<10|(g>>3)<<5|(b>>3);
  let entry=tables[edge][key];
  if(!entry){
    const cr=(r&248)+4,cg=(g&248)+4,cb=(b&248)+4;
    const luma=.26*cr+.57*cg+.17*cb;
    const shade=Math.max(0,1-luma/122)**2;
    const sun=Math.max(0,(luma-142)/113);
    const saturation=.87+.10*sun;
    const value=luma*(1-saturation);
    const rim=edge===1?.13:0, shadow=edge===2?.23:0;
    const pigment=1-shade*.41-rim-shadow;
    const red=channel((cr*saturation+value)*pigment+shade*9+rim*179+shadow*23+sun*6);
    const green=channel((cg*saturation+value)*pigment+shade*14+rim*240+shadow*26+sun*4);
    const blue=channel((cb*saturation+value)*pigment+shade*32+rim*246+shadow*62-sun*3);
    entry=tables[edge][key]=red|(green<<8)|(blue<<16);
  }
  return (entry|(alpha<<24))>>>0;
}

/** A lit dorsal contour and a deeper bottom edge are sampled once from each silhouette.
 * The original colour blocks and transparent gaps in fins and feelers remain intact. */
export function finishSheet(ctx:CanvasRenderingContext2D,w:number,h:number) {
  const frame=ctx.getImageData(0,0,w,h);
  const data=new Uint32Array(frame.data.buffer);
  for(let i=0;i<data.length;i++) {
    if(!(data[i]>>>24))continue;
    const edge=!(data[i-w]>>>24)?1:!(data[i+w]>>>24)?2:0;
    data[i]=reefInk(data[i],edge);
  }
  ctx.putImageData(frame,0,0);
}
