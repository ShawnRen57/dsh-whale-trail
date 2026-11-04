/** Serializable scene data and self-contained painter used by offline namecards. */
export interface PortablePiece {src:string;cell:number;anchor:number[];bounds:number[];route:number[];width:number;period:number;fixed:boolean;}
export interface PortableScene {habitat:string;marine:Record<string,PortablePiece>;}
export function paintPortable(ctx:CanvasRenderingContext2D,w:number,h:number,ms:number,scene:PortableScene,images:Record<string,CanvasImageSource>,reduced=false):void {
 const bg=images['scene:habitat'];if(bg)ctx.drawImage(bg,0,0,w,h);
 for(const[id,a]of Object.entries(scene.marine)){
  const image=images['scene:'+id];if(!image)continue;const t=ms/1000,phase=t*2*Math.PI/(a.route[4]||60)+(a.route[5]||0);
  const x=a.fixed?a.route[0]!:(a.route[0]!+a.route[2]!*Math.cos(phase)),y=a.fixed?a.route[1]!:(a.route[1]!+a.route[3]!*Math.sin(phase));
  const frame=reduced?0:Math.floor(t/a.period*6)%6,size=a.width*w/1600/Math.max(.1,a.bounds[2]!);
  ctx.save();ctx.translate(x*w,y*h);if(!a.fixed)ctx.scale(Math.sin(phase)>0?-1:1,1);ctx.drawImage(image,frame%3*a.cell,Math.floor(frame/3)*a.cell,a.cell,a.cell,-size*a.anchor[0]!,-size*a.anchor[1]!,size,size);ctx.restore();
 }
}
