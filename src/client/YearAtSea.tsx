import {useEffect,useRef,useState} from 'react';
import {finishSheet} from '../pixel/inks.ts';
import {badgeName} from './badge-names.ts';
import {artUrl} from './art-url.ts';
import type {Api,Snapshot} from './BadgeDialog.tsx';
import type {VoyageYear} from '../voyage-year.ts';
import moon from '../pixel/art/shop/water-moon.webp';
import album from '../pixel/art/album.webp';
import {ALBUM_KINDS,ALBUM_CELL_HEIGHT as H,ALBUM_CELL_WIDTH as W} from '../pixel/art/album-index.ts';
import {albumStyle,DecorPortrait} from './DecorPortrait.tsx';

const background=artUrl(moon);
const backdrop={...albumStyle,backgroundImage:'linear-gradient(90deg,#082337e8,#0b334586 52%,#03132824),url("'+background+'")'};
export function ReviewLink({years,english,open}:{years:VoyageYear[];english:boolean;open:()=>void}) {
  const recent=years.find(y=>y.days>0)??years[0];
  return <button type="button" className="wt-voyage-link" style={backdrop} onClick={open}>
    <div><small>WHALE TRAIL　 /　 {recent.year}</small>
    <strong>{english?'My year at sea':'年度航海回顾'} <span aria-hidden="true">→</span></strong></div>
    <DecorPortrait id={recent.days>99?'c5-humpback':'c1-whale'}/>
  </button>;
}
const image=(src:string)=>new Promise<HTMLImageElement>((resolve,reject)=>{
  const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;
});
function highlights(y:VoyageYear){
  return [...new Set([y.badgeIds[0],y.badgeIds[Math.floor(y.badgeIds.length/2)],y.badgeIds.at(-1)].filter((v):v is string=>!!v))];
}
const fmt=(n:number)=>n.toLocaleString('en-US');
function story(y:VoyageYear,en:boolean){
  const d=y.firstDay?.slice(5).replace('-',' / ');
  if(!y.days)return en?'A new stretch of ocean awaits.':'新的一页，等你启航。';
  if(y.days===1)return en?'Your first day at sea was '+d+'.':d+'，在这里留下了第一道航迹。';
  return en?'First voyage on '+d+'. Together for '+y.days+' days.':d+' 启航，这一年我们一起出海 '+y.days+' 天。';
}
/** The on-screen print and the download use exactly the same local pixels. */
async function poster(y:VoyageYear,api:Api,art:Snapshot['art'],en:boolean,includeTokens:boolean){
  const ids=highlights(y);
  const need=ids.filter(id=>!art[id]);
  const images={...art,...(need.length&&api.badgeArt?await api.badgeArt(need):{})};
  const [water,sheet,...plates]=await Promise.all([image(background),image(artUrl(album)),...ids.filter(id=>images[id]).map(id=>image(images[id]))]);
  const canvas=document.createElement('canvas');
  canvas.width=1600;canvas.height=1080;
  const c=canvas.getContext('2d')!;
  const ink='#082134',pale='#d9f7fb',mint='#84e2d3',cream='#fff6df',gold='#ffda89';
  function rect(x:number,y:number,w:number,h:number,color:string){
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  function label(v:string,x:number,baseline:number,size:number,color=cream,bold=500,limit=1500,mono=false){
    c.font=bold+' '+size+'px '+(mono?'ui-monospace, "SF Mono", monospace':'system-ui, "PingFang SC",sans-serif');
    c.fillStyle=color;c.fillText(v,x,baseline,limit);
  }
  function fish(k:typeof ALBUM_KINDS[number],x:number,y:number,w:number){
    const i=ALBUM_KINDS.indexOf(k);
    const plate=document.createElement('canvas');
    plate.width=W;plate.height=H;
    const ctx=plate.getContext('2d')!;
    ctx.drawImage(sheet,i%10*W,Math.floor(i/10)*H,W,H,0,0,W,H);
    finishSheet(ctx,W,H);
    c.drawImage(plate,x,y,w,w*H/W);
  }
  rect(0,0,1600,1080,ink);
  c.imageSmoothingEnabled=false;
  c.drawImage(water,0,0,water.width,water.height*.61,0,0,1600,535);
  const dim=c.createLinearGradient(0,0,1500,250);
  dim.addColorStop(0,'#031c32f0');dim.addColorStop(.52,'#06274494');dim.addColorStop(1,'#0a193718');
  c.fillStyle=dim;c.fillRect(0,0,1600,540);
  const fade=c.createLinearGradient(0,300,0,536);
  fade.addColorStop(0,'#08213400');fade.addColorStop(1,ink);
  c.fillStyle=fade;c.fillRect(0,300,1600,242);
  label('W H A L E   T R A I L     /     '+(en?'VOYAGE LOG':'鲸 迹  ·  年 度 航 海 回 顾'),80,90,28,mint,600);
  label(String(y.year),70,275,206,cream,750);
  label(story(y,en),82,356,36,pale,500,860);
  if(y.days){
    fish(y.days>=100?'humpback':y.days>=30?'dolphin':'whale',915,-2,576);
    fish(y.days>2?'tang':'clownfish',875,265,155);
    fish('clownfish',1025,333,99);
  }
  const cols=[
    [fmt(y.dialogues),en?'Rounds':'对话轮次'],[fmt(y.bestStreak),en?'Best streak · days':'最长连续天数'],
    [fmt(y.badges),en?'Badges':'新获徽章'],[fmt(y.chapters),en?'Chapters':'完成章节'],[fmt(y.fish),en?'Species':'新遇生物']
  ];
  cols.forEach(([n,s],i)=>{
    const x=82+300*i;
    label(n,x,531,64,i===0?gold:cream,720,260,true);
    label(s,x,582,30,'#abd3db',500);
  });
  rect(82,637,1436,2,'#27475a');
  label(en?'Days at sea by month':'每月出航天数',82,718,35,pale,650);
  const max=Math.max(1,...y.monthly);
  for(let i=0;i<12;i++){
    const x=82+i*72,d=y.monthly[i]??0,bars=Math.ceil(9*d/max);
    for(let j=0;j<9;j++)rect(x,897-13*j,53,10,j<bars?(d===max?gold:mint):'#13354a');
    if(d)label(String(d),x+5,778,25,d===max?gold:pale,500,52,true);
    label(String(i+1).padStart(2,'0'),x+5,953,26,'#99c1d0',500,60,true);
  }
  if(plates.length){
    label(en?'Moments to keep':'航程留印',1032,718,35,pale,650);
    c.imageSmoothingEnabled=true;
    plates.forEach((im,i)=>c.drawImage(im,1032+166*i,762,148,148));
  }
  rect(82,990,1436,2,'#27475a');
  label(y.firstDay?y.firstDay.replaceAll('-','.')+'   —   '+y.lastDay!.replaceAll('-','.'):String(y.year),82,1045,26,'#9bc5cf',500,600,true);
  const end=includeTokens?(en?'Recorded tokens   ':'记录 Token   ')+fmt(y.tokens):'D E E P S E E K    H A R N E S S';
  c.textAlign='right';label(end,1516,1045,26,'#9bc5cf',550,810,true);
  return canvas;
}
export function YearAtSea({data,api,english:en,back}:{data:Snapshot;api:Api;english:boolean;back:()=>void}) {
  const [year,select]=useState(()=>(data.years.find(y=>y.days>0)??data.years[0]).year);
  const [includeTokens,include]=useState(false);
  const [retry,refresh]=useState(0);
  const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading');
  const ref=useRef<HTMLCanvasElement>(null);
  const y=data.years.find(y=>y.year===year)??data.years[0];
  useEffect(()=>{
    let live=true;setStatus('loading');
    void poster(y,api,data.art,en,includeTokens).then(print=>{
      if(!live||!ref.current)return;
      ref.current.getContext('2d')!.drawImage(print,0,0);
      setStatus('ready');
    }).catch(()=>{if(live)setStatus('error');});
    return ()=>{live=false;};
  },[y,data.art,api,en,includeTokens,retry]);
  function download(){
    if(!ref.current||status!=='ready')return;
    ref.current.toBlob(blob=>{
      if(!blob){setStatus('error');return;}
      const url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;link.download='Whale-Trail-'+y.year+'.png';link.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    },'image/png');
  }
  const t=(zh:string,english:string)=>en?english:zh;
  const peak=Math.max(...y.monthly),month=y.monthly.indexOf(peak)+1;
  const busiest=y.monthly.filter(n=>n===peak).length===1;
  const headline=y.days===1?'第一天出航，下一次相遇从这里开始。':
    month+' 月出航 '+peak+' 天，'+(busiest?'是这一年最常相见的月份。':'是这一年最常相见的月份之一。');
  const text=[story(y,en),y.dialogues+t(' 轮对话',' rounds'),y.bestStreak+t(' 天最长连续',' day streak'),y.badges+t(' 枚新徽章',' badges'),y.chapters+t(' 章',' chapters'),y.fish+t(' 种新生物',' new species'),t('每月出航天数 ','Days by month ')+y.monthly.join(' / ')].join(' · ');
  return <section className="wt-yearbook" aria-label={t('年度航海回顾','Year at sea')}>
    <div className="wt-print-nav">
      <button onClick={back}>{t('← 返回徽章','← Badges')}</button>
      <select aria-label={t('回顾年份','Review year')} value={y.year} onChange={e=>select(Number(e.target.value))}>{data.years.map(v=><option key={v.year} value={v.year}>{v.year}</option>)}</select>
      <div style={{flex:1}}/>
      <label><input type="checkbox" checked={includeTokens} onChange={e=>include(e.target.checked)}/>{t('在图中显示 Token','Show tokens')}</label>
      <button className="wt-primary" disabled={status!=='ready'} onClick={download}>{t('保存为 PNG','Save PNG')}</button>
    </div>
    <div className="wt-print">
      <canvas width={1600} height={1080} ref={ref} role="img" aria-label={text} style={{visibility:status==='ready'?'visible':'hidden'}}/>
      {status!=='ready'&&<div role="status">{status==='error'?<button onClick={()=>refresh(retry+1)}>{t('图片生成失败，点击重试','Retry rendering')}</button>:t('正在装订这一年的航程…','Preparing this year’s print…')}</div>}
    </div>
    {peak>0&&<p className="wt-year-story">{t(headline,'You sailed on '+peak+' days in '+new Intl.DateTimeFormat('en',{month:'long'}).format(new Date(y.year,month-1,1))+'.')}</p>}
    <p>{t(y.year+' 年记录','Recorded in '+y.year)} {fmt(y.tokens)} Token · {t('仅统计有记录的用量。图片不含对话、工作区或薪资。','Only recorded usage counts. No chats, workspaces or pay in the image.')}</p>
    {!!y.badges&&<p>{t('航程留印','Moments to keep')}　{highlights(y).map(id=>{const b=data.earned.find(b=>b.id===id);return b?badgeName(b,en):null;}).join('　·　')}</p>}
  </section>;
}
