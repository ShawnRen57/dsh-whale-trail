import {useState,useRef,useEffect} from 'react';
import {crossings,type Crossing,type Passage,type ReturnVoyage} from '../return-voyage.ts';
import {canTransform,rareTide,horizons,themeDay} from '../rare-tide.ts';
import type {CollectionView} from '../collection.ts';
import {drawRoute} from '../pixel/route-art.ts';
import {createResidents,getResidentAspect} from '../pixel/residents.ts';
import {choice,useVoyageLook} from './voyage-store.ts';
import {useObservations} from './encounters.ts';
import {isSighting} from '../observations.ts';
import {DecorPortrait} from './DecorPortrait.tsx';

const legends:Record<Crossing,[string,string,string,string,(n:number)=>string,(n:number)=>string]>={
 shell:['拾起第一枚贝壳','First shell','成功调用工具并收到回复','Finish a round with a successful tool call',n=>'潮水送来了第一枚贝壳。到今天，你已成功用过 '+n+' 种工具。',n=>'Your first shell! So far, '+n+' distinct tools have returned a result.'],
 trail:['记得回来的路','Familiar current','在同一会话中有 3 天完整往来','Finish rounds in one session on 3 days',n=>'一条会话像一条熟悉的洋流。你在同一会话最多有 '+n+' 天完整往来，星点记录了它的节奏。',n=>'You returned to a single session on up to '+n+' days. The stars follow those visits.'],
 migration:['逆流长歌','The long swim','在同一会话中有 30 天完整往来','Finish rounds in one session on 30 days',n=>'鲸群循着星光回到这里。陪伴你最久的这条航线，已留下 '+n+' 个活跃日。',n=>'A pod retraces your most revisited session across '+n+' active days.'],
 harbour:['灯塔不眠','Light in the fog','一次使用工具的完整往来跨度达 30 分钟','Finish a round spanning 30 minutes with a successful tool',n=>'从首条输入到最终回复，用过工具的一轮最长跨越 '+n+' 分钟。包含中途等待。',n=>'Your longest tool-assisted round spanned '+n+' minutes, including waits.'],
 fleet:['群星编队','In formation','一次完整往来中至少 2 个子 Agent 各自完成一轮','Finish a round where 2 child agents each complete a turn',n=>'鱼群在灯塔前汇合。一次完整往来里，最多有 '+n+' 个子 Agent 完成了各自的一轮。',n=>'In one completed round, up to '+n+' child agents each finished a turn.'],
 welcome:['灯为你留','Home again','至少间隔 7 个完整的未活跃日后再使用','Return after 7 full days away',n=>'最长一次相隔 '+n+' 个没有使用记录的日子。再出发时，港口依旧为你亮着灯。',n=>'After up to '+n+' days with no recorded activity, the harbour light welcomed you back.'],
 fanfare:['港湾花火','Harbour festival','获得 10 枚徽章','Earn 10 badges',n=>'第十枚徽章点亮了港湾的第一束烟火。已有 '+n+' 枚徽章留下了时间印记。',n=>'Badge ten lit the first firework. '+n+' badges now carry a date.'],
 stars:['一年的星图','A year of stars','累计使用 365 天','Reach 365 active days',n=>'第 365 个使用日，航海星图亮了。点点星光循着你的使用日期铺开，至今共 '+n+' 天。',n=>'Your sky lit up on day 365. The stars trace your '+n+' active days.']
};
interface Props{
 page:number;show:(page:number)=>void;en:boolean;route:ReturnVoyage;collection:CollectionView;
 profile?:string;still?:boolean;displayed?:string[];onAquarium:()=>void;
}

function Theatre({id,days,kind,still,replay}:{id?:Crossing;days:number[];kind?:string;still?:boolean;replay:number}){
 const ref=useRef<HTMLCanvasElement>(null);
 const [failed,fail]=useState(false);
 useEffect(()=>{
   const el=ref.current,c=el?.getContext('2d');
   if(!el||!c)return;
   fail(false);
   const doc=el.ownerDocument,win=doc.defaultView!;
   const motion=win.matchMedia?.('(prefers-reduced-motion: reduce)');
   const resident=kind?createResidents(doc,[kind]):undefined;
   let frame=0,last=-100,elapsed=0,ready=!resident,cancelled=false;
   const width=kind?Math.min(149,88/getResidentAspect(kind)):0;
   function paint(t:number){
     if(!kind||!resident){drawRoute(c!,id,days,t);return;}
     const deep=c!.createRadialGradient(192,58,15,192,58,180);
     deep.addColorStop(0,'#326ba1');deep.addColorStop(.6,'#173961');deep.addColorStop(1,'#0c1836');
     c!.fillStyle=deep;c!.fillRect(0,0,384,120);
     for(let i=0;i<87;i++){
       const x=i*37.51%384,y=118-((i*14.12+t*(i%3+2))%120);
       c!.fillStyle=i%4?'#83cefa63':'#ffe1a1';c!.fillRect(Math.floor(x),Math.floor(y),1+i%2,1);
     }
     c!.imageSmoothingEnabled=false;
     resident.draw(c!,kind,192+19*Math.sin(t*.54),59+3*Math.sin(t*.82),width,t*2.3,1,.018*Math.sin(t),false,t);
   }
   function step(now:number){
     if(last<0||now-last>=40){
       if(last>=0)elapsed+=Math.min(.1,(now-last)/1000);
       last=now;paint(elapsed);
     }
     if(kind||elapsed<6)frame=win.requestAnimationFrame(step);
   }
   function resume(){
     win.cancelAnimationFrame(frame);
     last=-1;
     if(cancelled||!ready||doc.hidden)return;
     if(still||motion?.matches||!kind&&!id)paint(6);
     else frame=win.requestAnimationFrame(step);
   }
   if(resident)resident.prepare().then(()=>{ready=true;resume();},()=>{if(!cancelled)fail(true);});
   else resume();
   doc.addEventListener('visibilitychange',resume);
   motion?.addEventListener('change',resume);
   return ()=>{cancelled=true;win.cancelAnimationFrame(frame);resident?.dispose();
     doc.removeEventListener('visibilitychange',resume);motion?.removeEventListener('change',resume);};
 },[id,days,kind,still,replay]);
 return <><canvas aria-hidden="true" ref={ref} width={384} height={120}/>{failed&&kind&&<DecorPortrait id={'fish-'+kind}/>}</>;
}
export function VoyageLog({page,show,en,route,collection,profile='personal',still,displayed=[],onAquarium}:Props){
 const [selected,select]=useState<Crossing>();
 const [index,focus]=useState(0),[cycle,replay]=useState(0);
 const look=useVoyageLook(profile),observations=useObservations(profile);
 const t=(zh:string,us:string)=>en?us:zh;
 const id=selected??route.events[0]?.id??'shell';
 const story=route.events.find(e=>e.id===id),legend=legends[id];
 const stamp=({at,day}:Passage)=>day?new Date(day+'T00:00:00Z').toLocaleDateString(en?'en-US':'zh-CN',{timeZone:'UTC'}):new Date(at).toLocaleDateString(en?'en-US':'zh-CN');
 if(page===1)return <div className="wt-returns">
   <div className="wt-route-card">
     <Theatre id={story?.id} days={id==='stars'?route.sky??route.chart:route.chart} still={still} replay={cycle}/>
     <div className="wt-route-copy"><div aria-live="polite">
       <small>{story?t('首次抵达','FIRST LANDFALL')+' · '+stamp(story):t('尚未抵达','UNCHARTED')}</small>
       <h3>{legend[en?1:0]}</h3>
       <p>{story?legend[en?5:4](story.value):legend[en?3:2]}</p>
     </div>
     {story&&!still&&<button type="button" onClick={()=>replay(n=>n+1)}>{t('重播','Replay')}</button>}</div>
   </div>
   <h3>{t('回游航线','Return routes')} · {route.events.length}/{crossings.length}</h3>
   <div className="wt-returns-grid">{crossings.map(k=>{
     const event=route.events.find(e=>e.id===k),label=legends[k];
     return <button type="button" key={k} data-achieved={!!event} aria-pressed={k===id} onClick={()=>{select(k);replay(n=>n+1);}}>
       <b>{label[en?1:0]}</b><small>{event?stamp(event):label[en?3:2]}</small>
     </button>;
   })}</div>
   <h3>{t('远洋里程','Open ocean')} · {route.days} {t('个使用日','active days')}</h3>
   <p className="wt-returns-note">{t('按累计使用天数解锁。可为水族馆叠加一款远景，随时可以还原。','Active days unlock rewards. Add one distant scene to your aquarium, or restore the original anytime.')}</p>
   <div className="wt-horizons">{horizons.map(([day,zh,us,detail,more])=>
     <section key={day} data-days={day+'D'} data-earned={route.days>=day}>
       <div><b>{t(zh,us)}</b><small>{t(detail,more)}</small></div>
       {route.days>=day&&themeDay(day)&&<button type="button" aria-pressed={look.abyss===day} onClick={()=>choice(profile,day)}>{look.abyss===day?t('还原','Reset'):t('应用','Apply')}</button>}
       {route.days>=day&&day===330&&<button type="button" onClick={()=>{show(2);focus(9);}}>{t('查看','View')}</button>}
     </section>)}</div>
 </div>;
 const now=Date.now(),journal=new Map([...observations].filter(([id,at])=>isSighting(id,at,now)));
 const owned=new Set(collection.unlockedDecor),complete=collection.chapters.filter(c=>c.unlocked).length===20;
 const forms=rareTide.map(rule=>{
   const available=canTransform(rule,route,owned,journal,complete);
   const kind=rule[0].split('-')[1]!;
   return {rule,kind,available,worn:look.rarities.has(kind)};
 });
 const {rule,kind,available,worn}=forms[index]!;
 return <div className="wt-returns">
   <div className="wt-route-card">
     <Theatre kind={kind} days={route.chart} still={still} replay={0}/>
     <div className="wt-route-copy"><div aria-live="polite">
       <small>{available?t('特殊形态','RARE FORM'):t('形态预览','PREVIEW')}</small>
       <h3>{rule[en?2:1]}</h3>
       <p>{!owned.has(rule[0])?t('先解锁原生物，再满足形态条件。','Unlock the resident and meet this condition. '):''}
       {rule[en?4:3]}{available&&!displayed.includes(rule[0])?t(' · 展示该生物时生效',' · Visible when on display'):''}</p>
     </div>
     {available&&<button type="button" aria-pressed={worn} onClick={()=>choice(profile,rule[0])}>{worn?t('恢复原貌','Restore'):t('使用形态','Use form')}</button>}</div>
   </div>
   <h3>{t('特殊形态','Rare forms')} · {forms.filter(f=>f.available).length}/{forms.length}</h3>
   <div className="wt-returns-grid wt-forms-grid">{forms.map((f,i)=>
     <button type="button" key={f.kind} data-achieved={f.available} aria-pressed={i===index} onClick={()=>focus(i)}>
       <DecorPortrait id={f.rule[0]}/><b>{f.rule[en?2:1]}</b><small>{f.worn?t('使用中','In use'):f.available?t('已解锁','Unlocked'):f.rule[en?4:3]}</small>
     </button>)}</div>
   <button type="button" onClick={onAquarium}>{t('前往水族馆','Open aquarium')}</button>
 </div>;
}
