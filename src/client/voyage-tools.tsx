import {useEffect,useState,type RefObject} from 'react';
import type {Api,Snapshot} from './BadgeDialog.tsx';
import type {Preferences} from '../collection.ts';
import {albumStyle,DecorPortrait} from './DecorPortrait.tsx';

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
import {dismissIntroduction,useIntroduction,starterPair as pair,firstTank,readyToStart} from './lagoon.ts';
export function FirstLagoon({data,english,save,open}:{data:Snapshot;english:boolean;save:(p:Preferences)=>Promise<void>;open:()=>void}) {
  const show=useIntroduction(data.profileId);
  const [busy,pending]=useState(false);
  const t=(zh:string,en:string)=>english?en:zh;
  const a=data.preferences?.aquarium;
  if(!show||!a||!pair.every(id=>data.collection?.unlockedDecor.includes(id)))return null;
  const first=readyToStart(data);
  const close=()=>dismissIntroduction(data.profileId);
  const enter=async()=>{
    if(first){
      pending(true);
      try {await save(firstTank(a));}
      catch {pending(false);return;}
    }
    close(); open();
  };
  return <div className="wt-first-lagoon" style={albumStyle}>
    <div className="wt-first-pair"><DecorPortrait id={pair[0]}/><DecorPortrait id={pair[1]}/></div>
    <div><strong>{first?t('小蓝鲸和小丑鱼，准备入住','Two new arrivals'):t('你的航海记录已同步','Your log is up to date')}</strong>
    <p>{first?t('放入浅湾，开启新对话页的水族馆。','Add both fish and turn on your aquarium.'):t('已获得 '+data.earned.length+' 枚徽章，解锁 '+data.collection.unlockedDecor.length+' 种生物。',data.earned.length+' badges · '+data.collection.unlockedDecor.length+' species unlocked')}</p></div>
    <button type="button" disabled={busy} onClick={()=>void enter()}>{first?t('放入浅湾','Start my tank'):t('看看鱼缸','My tank')}</button>
    <button type="button" className="wt-skip" aria-label={t('跳过本次介绍','Dismiss')} disabled={busy} onClick={close}>×</button>
  </div>;
}
