import type {Verse} from '../year-tide.ts';
import {num,pad,dayLabel} from '../year-insights.ts';
import {themes,type Story} from './year-story.ts';
import type {Api,Snapshot} from './BadgeDialog.tsx';
import {ALBUM_KINDS,ALBUM_CELL_WIDTH as cellW,ALBUM_CELL_HEIGHT as cellH} from '../pixel/art/album-index.ts';
import {artUrl} from './art-url.ts';
import album from '../pixel/art/album.webp';
import {money,pricingNote,taskName,type YearSpend} from '../year-spend.ts';
import {portraitTile,typeTint} from './year-portraits.ts';
import {yearAvatar} from './year-avatar.ts';
import {renderOceanFrame} from './ocean-photo.ts';

function image(src:string){
 const img=new Image();
 return new Promise<HTMLImageElement>((resolve,reject)=>{
  img.onload=()=>resolve(img);img.onerror=reject;img.src=src;
 });
}
const limit=(x:number)=>Math.min(1,Math.max(0,x));
const smooth=(x:number)=>limit(x)**2*(3-2*limit(x));
// All and only earned stamps. Bound the transfer size and decode queue even for a
// full collection. We do not silently drop unavailable stamps from the print.
export async function stampSheet(data:Snapshot,api:Api,signal:AbortSignal){
 const ids=Array.from(new Set(data.earned.map(b=>b.id)));
 const stamps:HTMLCanvasElement[]=[];
 for(let i=0;i<ids.length;i+=8){
  if(signal.aborted)throw Error('Cancelled');
  const group=ids.slice(i,i+8),need=group.filter(id=>!data.art[id]);
  const extra=need.length&&api.badgeArt?await api.badgeArt(need):{};
  if(signal.aborted)throw Error('Cancelled');
  const images=await Promise.all(group.map(async id=>{
   const url=data.art[id]??extra[id];if(!url)throw Error('Missing stamp');
   const img=await image(url),tile=document.createElement('canvas');
   tile.width=tile.height=168;
   const c=tile.getContext('2d')!;
   c.imageSmoothingQuality='high';c.drawImage(img,0,0,168,168);
   return tile;
  }));
  stamps.push(...images);
 }
 return stamps;
}
export async function yearPrint(s:Story,data:Snapshot,theme:number,spend:YearSpend|null,names:boolean,plates:HTMLCanvasElement[],signal:AbortSignal,character=true,verse?:Verse|null){
 const palette=themes[theme]??themes[1];
 const [cover,keeper,sheet]=await Promise.all([
  theme===4?renderOceanFrame(data,signal):image(palette.url),
  character&&s.code!=='00'?portraitTile(s.code):yearAvatar(data),image(artUrl(album))
 ]);
 if(!cover||signal.aborted)throw Error('No cover');
 const {t,y,en,name,phrase,code}=s,log=y.log!;
 const {gold,ink,aqua,sea}=palette,cream='#fff7e4';
 const rows=Math.ceil(plates.length/8);
 const letterTop=1840+(spend?380+spend.tasks.length*102:0);
 const roster=letterTop+(verse?510:0);
 const grid=roster+395;
 const W=1440,H=grid+rows*155+170,hero=850;
 const paper=document.createElement('canvas');
 paper.width=W;paper.height=H;
 const bg=paper.getContext('2d',{alpha:false})!;
 const fill=bg.createLinearGradient(0,650,0,H);
 fill.addColorStop(0,ink);fill.addColorStop(.8,ink);fill.addColorStop(1,sea);
 bg.fillStyle=fill;bg.fillRect(0,0,W,H);
 const scale=Math.max(W/cover.width,hero/cover.height);
 bg.save();bg.beginPath();bg.rect(0,0,W,hero);bg.clip();
 bg.drawImage(cover,(W-cover.width*scale)*(theme===0?.13:.5),(hero-cover.height*scale)*.5,cover.width*scale,cover.height*scale);
 bg.restore();
 const fog=bg.createLinearGradient(0,495,0,hero);
 fog.addColorStop(0,ink+'00');fog.addColorStop(.73,ink+'da');fog.addColorStop(1,ink);
 bg.fillStyle=fog;bg.fillRect(0,495,W,hero-495);
 const side=bg.createLinearGradient(0,0,1040,0);
 side.addColorStop(0,ink+'de');side.addColorStop(1,ink+'00');
 bg.fillStyle=side;bg.fillRect(0,0,W,650);
 bg.fillStyle=ink+'ac';bg.fillRect(0,hero,W,H-hero);
 // A scalloped ticket seam and stepped tidal contours.
 for(let k=0;k<12;k++){
  bg.fillStyle=(k%3?sea:aqua)+(k%3?'58':'2e');
  for(let x=0;x<W;x+=9){
   const y=H-114+Math.round(9*Math.sin(x/122+k/6)+5*Math.sin(x/331+k/5))*5+k*13;
   bg.fillRect(x,y,9,4);
  }
 }
 const canvas=document.createElement('canvas');
 canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d',{alpha:false})!;
 function rect(x:number,y:number,w:number,h:number,color:string){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
 function star(x:number,y:number,r:number,color:string){
   rect(x-r,y-r/6,2*r,r/3,color);rect(x-r/6,y-r,r/3,2*r,color);rect(x-r*.42,y-r*.42,r*.84,r*.84,color);
 }
 function label(text:string,x:number,base:number,size:number,color=cream,weight=600,max=1220,align:CanvasTextAlign='left',font=0){
   c.font=weight+' '+size+'px '+['system-ui, "PingFang SC", sans-serif','ui-monospace, "SF Mono", monospace','Georgia, "Songti SC", serif'][font];
   c.fillStyle=color;c.textAlign=align;c.fillText(text,x,base,max);
 }
 function draw(time=12){
   c.drawImage(paper,0,0);
   for(let i=0;i<96;i++){
    const x=(177*i*i+13*i)%1320+60,z=(i*389+77)%1820+90;
    if(z>668)continue;
    c.globalAlpha=.52+.46*Math.sin(time*1.8+z);
    star(x,z,i%7===0?12:3,i%3?cream:aqua);
   }
   c.globalAlpha=1;
   for(const inset of [28,40]){
     c.strokeStyle=gold+(inset===28?'b0':'55');c.lineWidth=inset===28?3:2;
     c.strokeRect(inset,inset,W-inset*2,H-inset*2);
   }
   for(const x of [34,W-34])for(const z of [34,H-34])star(x,z,22,gold);
   star(119,118,21,gold);
   label('W H A L E   T R A I L',164,130,32,gold,700,490,'left',1);
   label(String(y.year),96,294,153,cream,700,390,'left',2);
   label(t('年  度  航  海  护  照','YEAR AT SEA'),102,378,43,cream,650,548);
   rect(105,426,83,6,gold);rect(202,426,12,6,gold);
   if(y.firstDay)label('START  /  '+dayLabel(y.firstDay),105,499,30,aqua,600,420,'left',1);
   c.save();
   c.globalAlpha=smooth((time-.4)/1.3);
   c.translate(0,40*(1-c.globalAlpha));
   if(code!=='00'){
     const color=typeTint(code);
     label(code,100,811,89,color,790,300,'left',1);
     rect(365,755,3,56,gold+'99');
     label(t('年度开发者人格','DEVELOPER TYPE'),396,795,36,gold,640,518);
   }else label(t('我 的 开 发 者 人 格','MY DEVELOPER TYPE'),106,801,33,gold,700,690);
   label(name,98,976,en?112:134,cream,850,855);
   label(phrase,108,1064,44,aqua,550,880);
   c.save();c.translate(1162,891);c.strokeStyle=gold+'95';c.lineWidth=3;
   for(const radius of [155,176]){
    c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.setLineDash(radius===155?[5,10]:[]);c.stroke();
   }
   for(let k=0;k<8;k++)star(176*Math.cos(k*Math.PI/4),176*Math.sin(k*Math.PI/4),k%2===0?13:8,gold);
   const kh=character&&code!=='00'?426:396,kw=Math.round(kh*keeper.width/keeper.height);
   c.shadowBlur=22;c.shadowColor=sea;c.imageSmoothingEnabled=false;
   c.drawImage(keeper,-Math.floor(kw/2),-Math.floor(kh/2),kw,kh);
   c.restore();
   c.restore();
   for(let j=0;j<124;j++)rect(102+j*10,1140,6,3,gold+'ad');
   const stats=[
     [y.days,t('出航天数','Active days')],[y.dialogues,t('与 Agent 对话','Agent rounds')],
     [log.tools,t('成功工具调用','Tool calls')],[y.badges,t('本年新徽章','New badges')]
   ] as const;
   stats.forEach(([value,text],i)=>{
    const x=252+i*312,f=smooth((time-1.8-i*.35)/1.45);
    if(i)rect(x-156,1214,2,116,aqua+'73');
    c.globalAlpha=.15+f*.85;
    label(num(Math.round(value*f)),x,1280,76,cream,720,275,'center',2);
    label(text,x,1352,34,aqua,550,275,'center');c.globalAlpha=1;
   });
   label(t('十 二 个 月 的 潮 汐','TWELVE TIDES'),105,1484,34,gold,700,710);
   label(t('每月出航天数','DAYS AT SEA'),1334,1484,30,aqua,550,530,'right');
   const high=Math.max(6,...y.monthly);
   for(let i=0;i<3;i++)rect(115,1545+i*77,1208,2,aqua+'28');
   const pts=y.monthly.map((n,i)=>[125+i*108,1700-150*n/high]);
   const progress=limit((time-3.5)/4.3)*11;
   pts.forEach(([x,v],i)=>{
    label(pad(i+1),x,1776,31,i<=progress?cream:aqua+'77',500,80,'center',1);
    if(i>=progress+1)return;
    if(i){
     const [x0,y0]=pts[i-1],f=limit(progress-i+1);
     c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+108*f,y0+(v-y0)*f);c.strokeStyle=aqua;c.lineWidth=5;c.stroke();
    }
    if(i>progress)return;
    if(y.monthly[i]){
     c.shadowBlur=24;c.shadowColor=gold;star(x,v,17,gold);c.shadowBlur=0;if(i<=progress)label(String(y.monthly[i]),x,v-32,28,gold,600,84,'center',1);
    }else rect(x-5,v-5,10,10,aqua);
   });
   const seam=(top:number)=>{
    for(let j=0;j<124;j++)rect(102+j*10,top,6,3,gold+'95');
   };
   const pet=(kind:typeof ALBUM_KINDS[number],x:number,z:number,size:number)=>{
    const slot=ALBUM_KINDS.indexOf(kind);
    c.drawImage(sheet,(slot%10)*cellW,Math.floor(slot/10)*cellH,cellW,cellH,x,z,size,size*cellH/cellW);
   };
   if(spend){
    c.save();c.globalAlpha=smooth((time-6.7)/.9);seam(1830);
    label(y.year+t(' 年累计 Token',' / TOKENS'),106,1928,35,gold,700,600);
    label(t('预估费用 · 人民币','ESTIMATED CNY'),1333,1928,35,gold,700,540,'right');
    label(num(y.tokens),103,2024,79,cream,740,697,'left',1);
    label(money(spend.yuan),1336,2024,79,cream,740,492,'right',1);
    label(pricingNote(spend,en)+(log.missingUsage?t(' · 部分记录无用量',' · Partial records'):''),106,2087,29,aqua,520,1220);
    if(spend.tasks.length){
     label(t('用量最高的任务','TOP TASKS'),106,2177,34,gold,660,740);
     label('TOKEN',1332,2177,30,aqua,620,360,'right',1);
    }
    spend.tasks.forEach((task,i)=>{
     const z=2252+i*102;
     c.save();c.globalAlpha*=smooth((time-7.4-i*.32)/.7);
     label(pad(i+1),106,z,38,gold,650,68,'left',1);
     const title=taskName(task,i,en,names);
     c.font='580 37px system-ui, "PingFang SC", sans-serif';
     const chunks=[''];
     for(const ch of Array.from(title)){
      const n=chunks.length-1;
      if(c.measureText(chunks[n]+ch).width>770){
       if(n){chunks[n]+='…';break;}
       chunks.push(ch);
      }else chunks[n]+=ch;
     }
     chunks.forEach((v,k)=>label(v,201,z+44*k-(chunks.length===2?21:0),37,cream,580,804));
     label(num(task.tokens),1332,z,40,aqua,640,298,'right',1);c.restore();
    });
    c.restore();
   }
   if(verse){
    c.save();c.globalAlpha=smooth((time-8.15)/.75);seam(letterTop);
    label(t('写 给 屏 幕 那 边 的 你','A LETTER FROM THE TIDE'),106,letterTop+78,34,gold,680,600);
    label(s.tide.keywords.map(k=>k.word).join('   /   '),1330,letterTop+78,34,aqua,600,598,'right');
    for(let i=0;i<4;i++)label(verse.lines[i],108,letterTop+157+i*56,39,cream,540,1035,'left',2);
    pet('whale',1122,letterTop+160,186);
    star(1185,letterTop+145,11,gold);star(1279,letterTop+298,7,aqua);
    label(String(y.year+1),105,letterTop+439,44,gold,700,135,'left',2);
    const words=en?verse.wish.split(' '):Array.from(verse.wish);
    let mid=Math.ceil(words.length/2);
    if(en||words.length>30){
     const part=(a:string[])=>a.join(en?' ':'');
     label(part(words.slice(0,mid)),280,letterTop+413,32,cream,550,1050);
     label(part(words.slice(mid)),280,letterTop+458,32,cream,550,1050);
    }else label(verse.wish,280,letterTop+435,33,cream,550,1050);
    c.restore();
   }
   c.save();c.globalAlpha=smooth((time-8.3)/.8);seam(roster);
   label(t('我 的 海 洋 馆','MY AQUARIUM'),106,roster+84,35,gold,700,660);
   label(t('最长连续出航 ','Best streak  ')+num(y.bestStreak)+t(' 天',' days'),1332,roster+84,32,aqua,570,617,'right');
   const collection=s.collection;
   pet(s.emblem.kind,90,roster+129,187);
   pet('coral',720,roster+129,187);
   rect(706,roster+138,2,124,aqua+'65');
   for(const [x,count,annual,text] of [
     [316,collection.fish,collection.yearFish,t('已解锁生物','Species unlocked')],
     [946,s.hasInventory?collection.decor:null,collection.yearDecor,t('已解锁装饰','Decor unlocked')]
    ] as const){
     label(count===null?'—':num(count),x,roster+205,73,cream,740,295);
     label(text+(annual!=null?'   /   '+y.year+'  +'+num(annual):''),x,roster+261,32,aqua,590,393);
   }
   label(t('全 部 已 获 徽 章','ALL EARNED BADGES')+'   /   '+num(data.earned.length),107,roster+357,36,gold,700,921);
   if(!plates.length)label(data.earned.length?t('已隐藏','Hidden'):t('等待第一枚','First stamp ahead'),1332,roster+357,31,aqua,500,440,'right');
   c.restore();
   plates.forEach((p,i)=>{
    // Evenly balance all rows, including 9, 49, 91 and 107 stamps.
    const small=Math.floor(plates.length/rows),extra=plates.length%rows;
    const split=(small+1)*extra;
    const row=i<split?Math.floor(i/(small+1)):extra+Math.floor((i-split)/small);
    const cols=small+(row<extra?1:0),col=i-row*small-Math.min(row,extra);
    const a=smooth((time-8.9-i/plates.length*1.85)/.58);
    if(!a)return;
    const x=Math.round(W/2+(col-(cols-1)/2)*156);
    c.save();c.globalAlpha=a;c.translate(x,grid+row*155+75);c.scale(1.12-.12*a,1.12-.12*a);
    c.drawImage(p,-71,-71,142,142);c.restore();
   });
   label('D E E P S E E K   H A R N E S S      /      W H A L E   T R A I L',W/2,H-77,27,cream,650,1160,'center',1);
 }
 draw();
 return {canvas,draw};
}
