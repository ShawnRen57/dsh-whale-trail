import qr from 'qrcode-generator';
import {encodePng,downloadCapture} from './ocean-capture.ts';
import {invitationWater} from './ocean-photo.ts';

// Use a quiet zone and integral modules both on screen and in the invitation.
// The only encoded value is the already allow-listed public aquarium URL.
export function visitQR(url:string) {
  const image=qr(0,'M');
  image.addData(url,'Byte');
  image.make();
  return image;
}
type Matrix=ReturnType<typeof visitQR>;
export function drawQR(ctx:CanvasRenderingContext2D,image:Matrix,x:number,y:number,size:number) {
  const n=image.getModuleCount(), step=Math.floor(size/(n+8));
  if(step<1)throw Error('QR is too large');
  const edge=Math.floor((size-n*step)/2);
  ctx.fillStyle='#fff';ctx.fillRect(x,y,size,size);
  ctx.fillStyle='#082b47';
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)
    if(image.isDark(j,i))ctx.fillRect(x+edge+i*step,y+edge+j*step,step,step);
}

// Compose an invitation from the plugin's water layers only. No DOM screenshots,
// user-entered text, status flags, account information or other host UI.
export async function saveVisitCard(stage:HTMLElement,qr:Matrix,english:boolean,count:number,props:number) {
  const doc=stage.ownerDocument;
  const card=doc.createElement('canvas');
  card.width=1600;card.height=1320;
  const c=card.getContext('2d',{alpha:false})!;
  c.imageSmoothingEnabled=false;
  c.fillStyle='#fcf7e8';c.fillRect(0,0,1600,1320);
  c.drawImage(invitationWater(stage),0,0,1600,900);
  c.fillStyle='#143553';c.fillRect(0,895,1600,12);
  for(let i=0;i<40;i++){
    c.fillStyle=i%2?'#3e9a99':'#f2a852';
    c.fillRect(40*i,907,40,9);
  }
  const text=(value:string,y:number,size:number,color:string,mono=false)=>{
    c.font='700 '+size+'px '+(mono?'ui-monospace, Menlo, monospace':'"PingFang SC", "Microsoft YaHei", sans-serif');
    c.fillStyle=color;c.fillText(value,74,y,1040);
  };
  text('W H A L E   T R A I L     /     '+(english?'AQUARIUM PASS':'鲸 迹 · 水 族 馆 入 场 券'),1005,29,'#227572',true);
  text(english?'Come see my ocean':'来看看我的海',1125,88,'#12354e');
  text(count?(english?'Scan to feed the fish. No sign-in needed.':'扫码来喂鱼，也可以陪它们待一会儿。'):
    (english?'Scan to visit. No sign-in needed.':'扫码来看海，一起听潮汐。'),1207,39,'#34526c');
  text(english?count+' species  /  '+props+' scenic pieces':count+' 种生物   /   '+props+' 件布景',1270,26,'#227572',true);
  c.fillStyle='#c2b8a1';
  for(let i=956;i<1300;i+=23)c.fillRect(1163,i,4,11);
  drawQR(c,qr,1200,936,360);
  const blob=await encodePng(card);
  downloadCapture(blob,'Whale-Trail-Invitation',doc);
}
