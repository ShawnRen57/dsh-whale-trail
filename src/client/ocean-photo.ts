/** Only the plugin's own drawing buffers are composited. No DOM capture or display permission. */
export function oceanPhoto(stage:HTMLElement){
  const bounds=stage.getBoundingClientRect();
  const doc=stage.ownerDocument;
  if(!bounds.width||!bounds.height)throw Error('empty frame');
  const out=doc.createElement('canvas');
  const scale=Math.min(4096/bounds.width,2880/bounds.height,Math.max(2,2400/bounds.width));
  out.width=Math.round(scale*bounds.width);out.height=Math.round(scale*bounds.height);
  const c=out.getContext('2d',{alpha:false});
  if(!c)throw Error('canvas unavailable');
  c.imageSmoothingEnabled=false;
  const water=stage.querySelector<HTMLCanvasElement>('canvas[data-panorama-renderer="canvas2d-pixel"]');
  if(!water||water.style.visibility!=='visible')throw Error('scene loading');
  const layers=[water,...Array.from(stage.querySelectorAll<HTMLCanvasElement>('canvas[data-whale-festival],canvas[data-reef-frame],canvas[data-whale-pixel-sprite],canvas[data-whale-kitten]'))];
  for(const el of layers){
    const r=el.getBoundingClientRect();
    if(!r.width||!r.height||el.hidden||!el.width||!el.height)continue;
    c.drawImage(el,Math.round((r.left-bounds.left)*scale),Math.round((r.top-bounds.top)*scale),Math.ceil(r.width*scale),Math.ceil(r.height*scale));
  }
  return new Promise<void>((resolve,reject)=>out.toBlob(blob=>{
    if(!blob)return reject(Error('export failed'));
    const href=URL.createObjectURL(blob);
    const download=doc.createElement('a');
    download.href=href;download.download='Whale-Trail-'+new Date().toISOString().slice(0,19).replace(/[T:]/g,'-')+'.png';
    doc.body.append(download);download.click();download.remove();
    setTimeout(()=>URL.revokeObjectURL(href),30_000);
    resolve();
  },'image/png'));
}
