// Reference poses from the original four authored pixel actors, rasterized without a browser.
import {build} from 'esbuild';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const target=process.argv[2];
if (!target) throw new Error('Pass a temporary working directory');
mkdirSync(target,{recursive:true});
const result=await build({
  stdin:{contents:`export {PixelPainter} from './src/pixel/art/painter.ts';
    export {drawWhale} from './src/pixel/art/whale.ts';
    export {drawManta} from './src/pixel/art/manta.ts';
    export {drawJelly,drawSardine} from './src/pixel/art/small.ts';`,resolveDir:process.cwd()},
  bundle:true,write:false,format:'esm',platform:'node'
});
const {PixelPainter,drawWhale,drawManta,drawJelly,drawSardine}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'));
for (const [kind,w,h,frames,angles,draw] of [
  ['bluewhale',136,58,28,7,drawWhale],['manta',116,70,30,7,drawManta],
  ['jellyfish',44,60,24,1,drawJelly],['sardines',34,18,16,5,drawSardine],
]) {
  const bytes=Buffer.alloc(w*h*4*frames*angles);
  const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(image){this.img=image.data;}};
  for(let a=0;a<angles;a++)for(let i=0;i<frames;i++){
    const painter=new PixelPainter(ctx,w,h);
    draw(painter,i/frames*2*Math.PI,angles===1?1:Math.sin(Math.PI*.5*a/(angles-1)));
    painter.finish(0,0);
    bytes.set(ctx.img,(a*frames+i)*w*h*4);
  }
  writeFileSync(join(target,kind+'.rgba'),bytes);
}
