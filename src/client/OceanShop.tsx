import {useEffect,useRef,useState} from 'react';
import {SHOP_ITEMS} from '../shop-catalog.ts';
import {COIN_HOUR,projectedBalance,rateText,type EconomyView} from '../economy.ts';
import {PixelIcon} from './PixelInstrument.tsx';
import {ShopPortrait,WaterPostcard,shopSheetStyle} from './ShopPortrait.tsx';
import type {Api,Snapshot} from './BadgeDialog.tsx';

const displayOrder=new Map(['water-sunlit','sand-ripple-rock','c2-coral','water-moon','little-anchor','c1-kelp','water-ice','water-harbour'].map((id,index)=>[id,index]));
type Shelf='regular'|'festival'|'yearly'|'owned';
function localDay(now:number,zone:string){
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  const get=(kind:string)=>parts.find(p=>p.type===kind)?.value;
  return [get('year'),get('month'),get('day')].join('-');
}
export function OceanShop({data,api,onChange,onTank,english=false}:{data:Snapshot;api:Api;onChange:(s:Snapshot)=>void;onTank:()=>void;english?:boolean}) {
  const [now,setNow]=useState(()=>Date.now());
  const [shelf,setShelf]=useState<Shelf>('regular');
  const [edition,setEdition]=useState('');
  const [current,setCurrent]=useState<EconomyView|undefined>(data.economy);
  const [busy,setBusy]=useState(false),[status,setStatus]=useState('');
  const locked=useRef(false),revision=useRef(0);
  const t=(zh:string,en:string)=>english?en:zh;
  useEffect(()=>{++revision.current;setCurrent(data.economy);},[data.economy]);
  useEffect(()=>{
    if(!current || !api.aquariumStatus)return;
    let alive=true;
    const refresh=async()=>{
      if(locked.current||document.hidden)return;
      const token=++revision.current;
      try { const v=await api.aquariumStatus();if(alive && token===revision.current)setCurrent(v.economy); }
      catch {/* The last confirmed balance remains visible. */}
    };
    const timer=setInterval(()=>void refresh(),60_000);
    const focus=()=>{setNow(Date.now());void refresh();};
    window.addEventListener('focus',focus);document.addEventListener('visibilitychange',focus);
    return ()=>{alive=false;clearInterval(timer);window.removeEventListener('focus',focus);document.removeEventListener('visibilitychange',focus);};
  },[api,current]);
  useEffect(()=>{
    let timer:ReturnType<typeof setTimeout>;
    const tick=()=>{
      clearTimeout(timer);
      if(document.hidden)return;
      const at=Date.now();setNow(at);
      const units=current && Number.isFinite(current.remainder)
        ? current.remainder + Math.max(0, at-current.asOf)*current.coinsPerHour : 0;
      const wait=current?.coinsPerHour
        ? Math.min(60_000, Math.max(250, Math.ceil((COIN_HOUR - units%COIN_HOUR)/current.coinsPerHour))) : 60_000;
      timer=setTimeout(tick,wait);
    };
    tick();document.addEventListener('visibilitychange',tick);
    return()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',tick);};
  },[current]);
  async function perform(fn:()=>Promise<Snapshot>,done:string){
    if(locked.current)return;
    locked.current=true;++revision.current;setBusy(true);setStatus('');
    try {const next=await fn();setCurrent(next.economy);onChange(next);setStatus(done);}
    catch{setStatus(t('本次操作未完成，请刷新核对余额和解锁条件。','Could not complete this action. Refresh the balance and requirements.'));}
    finally{locked.current=false;setBusy(false);}
  }
  if(!current)return <div className="wt-state">{t('商店尚未连接，请重新打开 Harness 后刷新。','Reconnect Harness and refresh to open the shop.')}</div>;
  const owned=new Set(current.owned), equipped=new Set(current.equipped);
  const badges=new Set(data.earned.map(b=>b.id)), names=new Map([...data.earned,...data.unearned].map(b=>[b.id,b.name]));
  const balance=projectedBalance(current,now);
  const today=localDay(now,data.timezone);
  const annualShelf=shelf==='festival'||shelf==='yearly';
  const editionOf=(g:typeof SHOP_ITEMS[number])=>g.badgeId?.split('.').at(-1)??g.startsOn?.slice(0,4);
  const shelfItems=SHOP_ITEMS.filter(g=>shelf==='owned'?owned.has(g.id):g.category===shelf);
  const years=annualShelf?[...new Set(shelfItems.map(editionOf).filter((y):y is string=>!!y))].sort().reverse():[];
  const goods=annualShelf&&edition?shelfItems.filter(g=>editionOf(g)===edition):shelfItems;
  if(shelf==='regular')goods.sort((a,b)=>(displayOrder.get(a.id)??10)-(displayOrder.get(b.id)??10));
  const shelves:[Shelf,string][]=[['regular',t('常规陈设','Regular')],['festival',t('节日限定','Festivals')],['yearly',t('年份限定','Year editions')],['owned',t('我的仓库','Inventory')]];
  const title=(g:typeof SHOP_ITEMS[number])=>english?g.enName:g.name;
  return <section className="wt-shop" style={shopSheetStyle}>
    <div className="wt-tab-intro"><h2>{t('海洋商店','Ocean shop')}</h2><p>{t('鱼群产出的金币自动到账，可用来添置背景、礁石和陈设。','Residents automatically earn coins for your aquarium furnishings.')}</p></div>
    <div className="wt-wallet"><div><small>{t('持有金币','Wallet')}</small><b><PixelIcon kind="coin"/>{balance.toLocaleString()}</b></div>
      <div><small>{t('鱼缸产速','Production')}</small><b>{rateText(current.coinsPerHour,english)}<em>{t(' 枚/时',' /h')}</em></b></div>
    </div>
    <details className="wt-water-options"><summary>{t('产币怎么算','How fish earn coins')}</summary><p>{t('按单养产速排序，前 8 种全速，第 9–24 种按四分之一，第 25–56 种按八分之一，其余按三十二分之一计入。每种入缸生物都有收益，零头持续累积。','Residents are ranked by solo rate. The first 8 earn at full rate, the next 16 at ¼, the next 32 at ⅛, and all others at ¹⁄₃₂. Fractional coins carry forward.')}</p></details>
    {current.coinsPerHour===0 && <p className="wt-shop-start">{t('将已解锁的生物放入「我的鱼缸」，即可持续产币。','Place unlocked residents in your tank to start earning.')} <button type="button" onClick={onTank}>{t('去放鱼','Open tank')} ↗</button></p>}
    <div className="wt-shop-shelves" role="group" aria-label={t('商店分类','Shop shelves')}>{shelves.map(([id,label])=><button type="button" key={id} aria-pressed={shelf===id} onClick={()=>{setShelf(id);setStatus('');}}>{label}</button>)}</div>
    {annualShelf&&<label className="wt-edition-filter">{t('收藏年份','Edition year')} <select value={edition} onChange={e=>setEdition(e.target.value)}>
      <option value="">{t('全部年份','All editions')}</option>
      {years.map(year=><option key={year} value={year}>{year}</option>)}
    </select></label>}
    <p className="wt-shop-status" role="status">{status}</p>
    {goods.length===0 && <p>{t('仓库还空着。第一件陈设可以从常规货架挑选。','Your inventory is empty. Find your first piece on the regular shelf.')}</p>}
    <div className="wt-shop-grid">{goods.map(g=>{
      const mine=owned.has(g.id),inUse=equipped.has(g.id);
      const available=(!g.startsOn || today>=g.startsOn) && (!g.endsOn || today<=g.endsOn);
      const eligible=!g.badgeId || badges.has(g.badgeId);
      const affordable=balance>=g.price;
      const replacing=SHOP_ITEMS.find(other=>other.slot===g.slot && other.id!==g.id && equipped.has(other.id));
      const button=mine?(inUse?t('收起','Remove'):t('布置','Place')):!available?t('不在发售期','Off sale'):!eligible?t('需要徽章','Badge required'):!affordable?t('金币不足','More coins needed'):t('购买','Buy');
      return <article key={g.id} className="wt-product" data-product={g.id} data-equipped={inUse}>
        <div className="wt-product-art" data-water-card={g.slot==='waters'}>{g.slot==='waters'?<WaterPostcard id={g.id} name={title(g)} english={english}/>:<ShopPortrait id={g.id}/>}{inUse && <span>{t('已布置','Placed')}</span>}</div>
        <h3>{title(g)}</h3><p>{english?g.enDescription:g.description}</p>
        {g.badgeId && <small>{t('所需徽章','Badge')} · {names.get(g.badgeId)??g.badgeId}</small>}
        {(g.startsOn||g.endsOn) && <small>{[g.startsOn,g.endsOn].filter(Boolean).join(' — ')}</small>}
        {mine&&!inUse&&replacing && <small>{t('将替换','Replaces')} · {title(replacing)}</small>}
        <div className="wt-product-foot"><span>{mine?t('已拥有','Owned'):<><PixelIcon kind="coin"/>{g.price.toLocaleString()}</>}</span>
          <button type="button" disabled={busy||(!mine&&(!available||!eligible||!affordable))} onClick={()=>void perform(()=>mine?api.equipItem(g.id,!inUse):api.buyItem(g.id),mine?(inUse?t('已收回仓库。','Returned to inventory.'):t('已布置在水族馆。','Placed in your aquarium.')):t('购买成功，现在可以布置。','Purchased. Ready to place.'))}>{button}</button></div>
      </article>;
    })}</div>
  </section>;
}
