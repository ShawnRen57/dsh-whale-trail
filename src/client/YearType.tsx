import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {PERSONA_CODES,personaFor,personaNote,type PersonaCode} from '../year-personas.ts';
import {yearAvatar} from './year-avatar.ts';
import {portraitStyle,typeTint} from './year-portraits.ts';
import {outfitBadge,partnerProduct,personaOutfit,type PersonaOutfit} from '../partner-catalog.ts';
import type {Api,Snapshot} from './BadgeDialog.tsx';
import type {Story} from './year-story.ts';

function Keeper({code,data}:{code:PersonaCode|'00';data:Snapshot}){
 const mount=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   if(code!=='00')return;
   let alive=true;
   void yearAvatar(data).then(tile=>{if(alive)mount.current?.replaceChildren(tile);},()=>{});
   return ()=>{alive=false;};
 },[code,data]);
 return <div className="wt-cast-frame" aria-hidden="true">
   <div className="wt-cast-orbit"/>
   {code==='00'?<div ref={mount} className="wt-cast-base"/>:<i className="wt-cast-sprite" style={portraitStyle(code)}/>}
 </div>;
}

const tone=(code:PersonaCode|'00')=>({'--cast':typeTint(code)} as CSSProperties);

function PersonaStamp({s,data,api,wardrobe}:{s:Story;data:Snapshot;api:Api;wardrobe:(item:PersonaOutfit)=>void}){
 const {t,code}=s;
 const suit=code==='00'?undefined:personaOutfit(code);
 const id=suit&&outfitBadge(suit);
 const earned=id&&data.earned.some(b=>b.id===id);
 const owned=suit&&data.economy?.owned.includes(partnerProduct(suit));
 const [stamp,load]=useState<string>();
 useEffect(()=>{
   if(!earned||!id)return;
   let live=true;
   if(data.art[id])load(data.art[id]);
   else void api.badgeArt?.([id]).then(art=>{if(live)load(art[id]);},()=>{});
   return ()=>{live=false;};
 },[api,id,data,earned]);
 if(!suit||!earned)return null;
 return <div className="wt-cast-award">
   {stamp&&<img width={48} height={48} src={stamp} alt=""/>}
   <div><b>{code} · {t('年度人格徽章','Annual badge')}</b>
    <span>{owned?t('已拥有同款装扮','Matching outfit owned'):t('已获得，可用金币购买同款装扮','Earned · Matching outfit available for coins')}</span></div>
   <button type="button" onClick={()=>wardrobe(suit)}>{t('去衣橱','Wardrobe')}　›</button>
 </div>;
}

export function YearType({s,data,api,wardrobe}:{s:Story;data:Snapshot;api:Api;wardrobe:(item:PersonaOutfit)=>void}){
 const {t,en,code,y}=s;
 const [preview,show]=useState<PersonaCode>();
 const selected=preview??code;
 const role=preview?personaFor(preview,en):s;
 const back=useRef<HTMLButtonElement>(null),open=useRef<HTMLButtonElement>(null);
 const visited=useRef(false);
 const viewing=preview!==undefined;
 useEffect(()=>{
   if(!visited.current&&!viewing)return;
   visited.current=true;
   const target=viewing?back.current:open.current;
   target?.focus({preventScroll:true});
   const el=target?.closest('.wt-scroll');
   if(el)el.scrollTop=0;
 },[viewing]);
 return <div className={'wt-pass-type'+(viewing?' wt-cast-browse':'')} style={tone(selected)}>
  <div className="wt-cast-hero">
    <div className="wt-cast-copy" aria-live="polite">
     <div className="wt-code">✦　{y.year}　/　{viewing?t('鲸鱼娘图鉴','KEEPER GUIDE'):t('我的开发者人格','MY DEVELOPER TYPE')}</div>
     {selected!=='00'&&<strong>{selected}</strong>}
     <h2>{role.name}</h2>
     <p>{role.phrase}</p>
    </div>
    <Keeper code={selected} data={data}/>
  </div>
  {!viewing?<div className="wt-leaf-body">
    <div className="wt-cast-head">
     <b>{code==='00'?t('初次出航','Getting started'):t('四个字母，四条航迹','The trail behind your type')}</b>
     <button type="button" ref={open} className="wt-type-gallery" onClick={()=>show(code==='00'?PERSONA_CODES[0]:code)}>
      {t('16 型鲸鱼娘图鉴','All 16 keepers')}　›
     </button>
    </div>
    {s.axes.length?<div className="wt-cast-axes">{s.axes.map(a=><div key={a.letter}>
      <strong>{a.letter}</strong><div><b>{a.label}</b><span>{a.proof}</span></div>
    </div>)}</div>:<p>{s.proof}</p>}
    <p className="wt-cast-advice"><b>{t('下次试试','Try this')}　</b>{s.hint}</p>
    <PersonaStamp s={s} data={data} api={api} wardrobe={wardrobe}/>
    <small>{personaNote(en)}</small>
  </div>:<div className="wt-leaf-body">
    <div className="wt-cast-head">
      <b>{selected===code?t('✦　你的年度形象','✦　Your annual keeper'):t('图鉴预览 · 不改变年度结果','Preview only · Your result stays the same')}</b>
      <button ref={back} type="button" className="wt-cast-return" onClick={()=>show(undefined)}>‹　{t('返回我的人格','My type')}</button>
    </div>
    <div className="wt-cast-list" role="group" aria-label={t('浏览 16 种人格','Explore all 16 types')} onKeyDown={e=>{
     const step=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4} as Record<string,number>)[e.key];
     if(!step)return;
     e.preventDefault();e.stopPropagation();
     const fields=e.currentTarget.querySelectorAll('button');
     const i=Array.from(fields).indexOf(e.target as HTMLButtonElement);
     const n=(i+step+16)%16;
     show(PERSONA_CODES[n]);fields[n].focus();
    }}>
     {PERSONA_CODES.map(c=>{
       const name=personaFor(c,en).name;
       return <button key={c} type="button" style={tone(c)} aria-pressed={preview===c}
         aria-label={c+' '+name+(code===c?t('，我的人格',', my type'):'')} onClick={()=>show(c)}>
         <i className="wt-cast-sprite" style={portraitStyle(c)} aria-hidden="true"/>
         <span><strong>{c}</strong><span>{name}</span></span>
         {c===code&&<em aria-hidden="true">✦</em>}
       </button>;
     })}
    </div>
   </div>}
 </div>;
}
