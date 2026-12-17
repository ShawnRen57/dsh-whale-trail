/** Capture a plugin-owned canvas only. No screen, microphone, camera or audio tracks. */
export interface CaptureOptions {
  signal?:AbortSignal;
  /** Fraction in [0,1]. Sent at most ten times per second plus completion. */
  onProgress?:(fraction:number)=>void;
  seconds?:number;
  fps?:number;
}

function formats(){
  if(typeof MediaRecorder==='undefined'||typeof HTMLCanvasElement==='undefined'
      ||typeof HTMLCanvasElement.prototype.captureStream!=='function')return [];
  // Prefer a widely playable H.264 file on hosts that actually include that encoder.
  const types=['video/mp4;codecs=avc1.42E028','video/webm;codecs=vp8','video/webm;codecs=vp9','video/webm','video/mp4'];
  return types.filter(t=>{try{return MediaRecorder.isTypeSupported(t);}catch{return false;}});
}
export const recordingAvailable=()=>formats().length>0;

function startEncoder(stream:MediaStream,mimes:string[],area:number) {
  const videoBitsPerSecond=Math.min(10_000_000,Math.max(3_000_000,Math.round(area*5)));
  for(const mimeType of mimes){
    // Some embedded browsers accept the constructor, then reject the requested
    // codec synchronously at start. Try the next supported container there too.
    try{
      const recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond});
      recorder.start(1000);
      return recorder;
    }catch{/* Browser may have only a decoder for this container. */}
  }
  throw new Error('Unsupported video encoder');
}

/** Real time, one in-flight frame, no image sequence. Callers render from elapsed time so
 * slower hardware skips samples instead of stretching the export or queuing bitmaps. */
export async function recordCanvas(canvas:HTMLCanvasElement,draw:(seconds:number)=>void,options:CaptureOptions={}):Promise<Blob>{
  const doc=canvas.ownerDocument,view=doc.defaultView;
  const {signal,onProgress}=options;
  const seconds=Number.isFinite(options.seconds)?Math.max(1,Math.min(options.seconds!,15)):12;
  const fps=Number.isFinite(options.fps)?Math.max(12,Math.min(options.fps!,30)):24;
  const abort=()=>new DOMException('Capture cancelled','AbortError');
  if(signal?.aborted)throw abort();
  const mimes=formats();
  if(!view||!mimes.length||!canvas.width||!canvas.height||doc.hidden)throw new Error('Capture unavailable');
  // Let captureStream see only frames painted by this loop, even on a high refresh display.
  // Keep long posters within hardware encoder limits. The source is never resized,
  // so the separate PNG path can still save every original pixel.
  const scale=Math.min(1,1920/Math.max(canvas.width,canvas.height),Math.sqrt(1920*1080/(canvas.width*canvas.height)));
  const even=(value:number)=>Math.max(2,Math.floor(value*scale/2)*2);
  const width=even(canvas.width),height=even(canvas.height);
  const output=width===canvas.width&&height===canvas.height?canvas:doc.createElement('canvas');
  let copy:CanvasRenderingContext2D|null=null;
  if(output!==canvas){
    output.width=width;output.height=height;
    copy=output.getContext('2d',{alpha:false});
    if(!copy)throw Error('Capture unavailable');
    copy.imageSmoothingQuality='high';
  }
  function paint(at:number){
    draw(at);
    copy?.drawImage(canvas,0,0,width,height);
  }
  const stream=output.captureStream();
  try{
    const recorder=startEncoder(stream,mimes,width*height);
    return await new Promise<Blob>((resolve,reject)=>{
      const parts:Blob[]=[];
      let bytes=0,raf=0,timer=0,done=false,finishing=false;
      let start=0,sample=0,progress=0;
      function finish(error?:unknown){
        if(done)return;
        done=true;
        view!.cancelAnimationFrame(raf);
        view!.clearTimeout(timer);
        signal?.removeEventListener('abort',cancel);
        doc.removeEventListener('visibilitychange',visibility);
        view!.removeEventListener('pagehide',cancel);
        recorder.onstop=recorder.ondataavailable=recorder.onerror=null;
        if(recorder.state!=='inactive')try{recorder.stop();}catch{}
        if(error||!finishing||!bytes){reject(error??new Error('Empty recording'));return;}
        const blob=new Blob(parts,{type:parts[0].type||recorder.mimeType});
        resolve(blob);
      }
      function cancel(){finish(abort());}
      function visibility(){if(doc.hidden)finish(Error('Window hidden'));}
      function next(){
        if(done||finishing)return;
        try{
          const elapsed=Math.max(0,(view!.performance.now()-start)/1000);
          if(elapsed>seconds+2)throw Error('Window suspended');
          if(elapsed>=seconds){
            if(!sample)throw Error('Window suspended');
            finishing=true;
            recorder.stop();
            return;
          }
          const step=Math.floor(elapsed*fps);
          if(step>sample){sample=step;paint(elapsed);}
          if(elapsed-progress>=.1){progress=elapsed;onProgress?.(elapsed/seconds);}
          if(!done)raf=view!.requestAnimationFrame(next);
        }catch(err){finish(err);}
      }
      recorder.ondataavailable=event=>{
        if(!event.data.size||done)return;
        bytes+=event.data.size;
        if(bytes>64*1024*1024){finish(Error('Clip too large'));return;}
        parts.push(event.data);
      };
      recorder.onerror=()=>finish(Error('Encoder error'));
      recorder.onstop=()=>finish();
      signal?.addEventListener('abort',cancel,{once:true});
      doc.addEventListener('visibilitychange',visibility);
      view.addEventListener('pagehide',cancel,{once:true});
      timer=view.setTimeout(()=>finish(Error('Encoder timeout')),seconds*1000+8000);
      try{
        start=view.performance.now();
        paint(0);
        onProgress?.(0);
        if(!done)raf=view.requestAnimationFrame(next);
      }catch(err){finish(err);}
    }).then(blob=>{onProgress?.(1);return blob;});
  }finally{
    for(const track of stream.getTracks())track.stop();
    if(output!==canvas)output.width=output.height=0;
  }
}

// Immediately after a user gesture Chromium can defer toBlob for several
// seconds. Keep a bounded fast path for passport-size prints. Large 4K
// wallpapers stay asynchronous so the view remains responsive.
export async function encodePng(source:HTMLCanvasElement):Promise<Blob>{
 if(source.width*source.height<=1440*5300&&source.width<=1440&&typeof source.toDataURL==='function'){
   try{
     const url=source.toDataURL('image/png'),prefix='data:image/png;base64,';
     if(url.startsWith(prefix)){
       const encoded=url.slice(prefix.length);
       const codec=Uint8Array as typeof Uint8Array & {fromBase64?:(s:string)=>Uint8Array<ArrayBuffer>};
       const bytes=codec.fromBase64?.(encoded)??decodeBytes(encoded);
       return new Blob([bytes],{type:'image/png'});
     }
   }catch{/* A host may support only asynchronous export. */}
 }
 return new Promise<Blob>((resolve,reject)=>source.toBlob(b=>b?resolve(b):reject(Error('PNG export failed')),'image/png'));
}
function decodeBytes(encoded:string){
 const binary=atob(encoded),a=new Uint8Array(binary.length);
 for(let i=0;i<a.length;i++)a[i]=binary.charCodeAt(i);
 return a;
}

export function downloadCapture(blob:Blob,basename:string,doc:Document=document){
  const ext=blob.type.startsWith('image/png')?'png':blob.type.startsWith('video/mp4')?'mp4':'webm';
  const href=URL.createObjectURL(blob);
  const anchor=doc.createElement('a');
  anchor.download=basename.replace(/\.(png|mp4|webm)$/i,'')+'.'+ext;
  anchor.href=href;
  try{doc.body.append(anchor);anchor.click();}
  finally{anchor.remove();setTimeout(()=>URL.revokeObjectURL(href),30_000);}
}
