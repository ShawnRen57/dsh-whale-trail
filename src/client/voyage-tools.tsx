import {useEffect,useState,type RefObject} from 'react';
import type {Api,Snapshot} from './BadgeDialog.tsx';
import type {Preferences} from '../collection.ts';
import {albumStyle,DecorPortrait} from './DecorPortrait.tsx';
import {Aquarium} from './Aquarium.tsx';
import {dismissIntroduction,useIntroduction,canPreviewLagoon,firstTank} from './lagoon.ts';
import {DECOR} from '../aquarium.ts';
import {fieldGuide} from './field-guide.ts';

/** Request just the plates in or near the visible scrollport. No secret ids until earned. */
export function useBadgeArt(api:Api, data:Snapshot|undefined, shown:boolean, scroll:RefObject<HTMLElement>) {
  const [state,setState]=useState<{profile?:string;art:Record<string,string>}>({art:{}});
  const [failed,error]=useState(false);
  const art={...(state.profile===data?.profileId?state.art:{}),...data?.art};
  useEffect(()=>{
    const root=scroll.current,load=api.badgeArt;
    if(!data||!root||!shown||!load)return;
    const profile=data.profileId,missing=new Set([...data.earned,...data.unearned.filter(b=>b.family!=='hidden')].map(b=>b.id).filter(id=>!art[id]));
    let active=true;
    error(false);
    const fetchGroup=async(ids:string[])=>{
      const request=ids.filter(id=>missing.delete(id));
      while(request.length&&active){
        try {
          const images=await load(request.splice(0,24));
          if(active)setState(prev=>({profile,art:{...(prev.profile===profile?prev.art:{}),...images}}));
        }catch{if(active)error(true);}
      }
    };
    let observer:IntersectionObserver|undefined;
    if(typeof IntersectionObserver==='function'){
      observer=new IntersectionObserver(entries=>{
        const visible=entries.filter(e=>e.isIntersecting);
        visible.forEach(e=>observer?.unobserve(e.target));
        void fetchGroup(visible.map(e=>(e.target as HTMLElement).dataset.badgeId!));
      },{root,rootMargin:'320px 0px'});
      for(const el of Array.from(root.querySelectorAll<HTMLElement>('[data-badge-id]')))if(missing.has(el.dataset.badgeId!))observer.observe(el);
    } else void fetchGroup([...missing]);
    return ()=>{active=false;observer?.disconnect();};
  },[data,api,shown,scroll]);
  return {art,failed};
}

export function FirstLagoon({data,english,save,open}:{data:Snapshot;english:boolean;save:(p:Preferences)=>Promise<void>;open:(started:boolean)=>void}) {
  const show=useIntroduction(data.profileId);
  const [busy,pending]=useState(false);
  const [trial,watch]=useState(false);
  const t=(zh:string,en:string)=>english?en:zh;
  const a=data.preferences?.aquarium;
  if(!show||!a||!data.collection)return null;
  const close=()=>dismissIntroduction(data.profileId);
  const skip=<button type="button" className="wt-skip" aria-label={t('跳过本次介绍','Dismiss')} disabled={busy} onClick={close}>×</button>;
  const total=data.collection.unlockedDecor.length;
  if(!canPreviewLagoon(data)){
    if(!total)return null;
    return <div className="wt-first-lagoon" style={albumStyle}>
      <div className="wt-first-pair">{(a.selected.length?a.selected:data.collection.unlockedDecor).slice(0,2).map(id=><DecorPortrait key={id} id={id}/>)}</div>
      <div><strong>{t('你的航海记录已同步','Your log is up to date')}</strong>
        <p>{t('已获得 '+data.earned.length+' 枚徽章，解锁 '+total+' 种生物。',data.earned.length+' badges · '+total+' species unlocked')}</p></div>
      <button type="button" onClick={()=>{close();open(false);}}>{t('看看鱼缸','My tank')}</button>
      {skip}
    </div>;
  }
  const first=firstTank(data);
  const selected=first?.aquarium.selected??['c1-whale','c1-clownfish'];
  const {days,dialogues}=data.metrics;
  const number=(n:number)=>n.toLocaleString(english?'en-US':'zh-CN');
  const lead=total<=8?selected[0]:selected[2]??selected[0];
  const focus=english?fieldGuide(lead)?.[0]:DECOR.find(f=>f.id===lead)?.name;
  const title=trial?t('小丑鱼回家','Home in the tentacles'):
    first&&days>1?t('我们已经同行了 '+number(days)+' 天',number(days)+' days at sea together'):t('初见你的海洋','Your first reef');
  const note=trial?t('看，小丑鱼钻进海葵，又探出了头。这里只是试看，不消耗金币，也不会记入观察手册。','Watch the clownfish peek out of the anemone. This preview costs no coins and adds no journal entry.'):
    !first?t('点一点水面，看看谁游了过来。和 Agent 完成第一轮对话后，就能让小鱼入住。','Tap the water to attract fish. Complete one round with your Agent to start your tank.'):
    t('和 Agent 聊过 '+number(dialogues)+' 轮，你已解锁 '+total+' 种生物。让'+focus+'等 '+selected.length+' 种生物住进新会话页。',
      number(dialogues)+(dialogues===1?' round':' rounds')+' · '+total+' species unlocked. Add '+selected.length+' to your new chat screen, including '+focus+'.');
  async function enter(){
    if(!first||trial||busy)return;
    pending(true);
    try{await save(first);}
    catch{pending(false);return;}
    close();open(true);
  }
  return <section className="wt-cove" aria-label={t('初见你的海洋','Your first reef')}>
    <div className="wt-cove-card">
      <div className="wt-aquarium-stage wt-cove-window" role="img" aria-label={title}>
        <Aquarium mode="preview" variant="pixel" pure profile={data.profileId} timezone={data.timezone}
          preferences={{...a,enabled:true,selected:trial?['c1-clownfish']:selected,layout:undefined,timeOfDay:trial?'day':a.timeOfDay}}
          equipped={trial?['c2-anemone']:[]} replay={trial?'home':undefined}
          revisit={data.earned.some(b=>b.id==='exploration.revisit.3')}/>
        <small>{trial?t('共栖试看','ENCOUNTER'):first?t('开缸预览','PREVIEW'):t('试玩','DEMO')}</small>
      </div>
      <div className="wt-cove-info">
        <div aria-live="polite"><strong>{title}</strong><p>{note}</p></div>
        <div className="wt-cove-actions">
          {first&&!trial&&<button type="button" className="wt-cove-start" disabled={busy} onClick={()=>void enter()}>{t('放入浅湾','Start my tank')}</button>}
          <button type="button" disabled={busy} onClick={()=>watch(!trial)}>{trial?t('返回浅湾','Back to reef'):t('试看 · 小丑鱼回家','Preview an encounter')}</button>
        </div>
      </div>
      {skip}
    </div>
  </section>;
}
