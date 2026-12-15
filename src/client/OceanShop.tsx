import {useEffect,useRef,useState} from 'react';
import {isInSeason, type ShopItem} from '../shop-catalog.ts';
import {settledFish} from '../collection.ts';
import {badgeName} from './badge-names.ts';
import {COIN_HOUR,projectedBalance,rateText,type EconomyView} from '../economy.ts';
import {PixelIcon} from './PixelInstrument.tsx';
import {ShopPortrait,ShopTrial,shopSheetStyle} from './ShopPortrait.tsx';
import type {Api,Snapshot} from './BadgeDialog.tsx';

import {furnishings,goals,goalForecast,offerFor,regularOrder, shortDelay} from './shop-rules.ts';
interface Placement {item:ShopItem;replacing?:ShopItem}
type Shelf='regular'|'festival'|'yearly'|'frame'|'owned';
const goalKey=(profile:string)=>'whale-trail.goal.v1.'+profile;
function readGoal(profile?:string){
  if(profile)try{return window.localStorage.getItem(goalKey(profile))??'';}catch{}
  return '';
}
function localDay(now:number,zone:string){
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  const get=(kind:string)=>parts.find(p=>p.type===kind)?.value;
  return [get('year'),get('month'),get('day')].join('-');
}
export function OceanShop({data,api,onChange,onTank,onPartner,english=false}:{data:Snapshot;api:Api;onChange:(s:Snapshot)=>void;onTank:()=>void;onPartner?:()=>void;english?:boolean}) {
  const [now,setNow]=useState(()=>Date.now());
  const [shelf,setShelf]=useState<Shelf>('regular');
  const [edition,setEdition]=useState('');
  const [trial,setTrial]=useState<ShopItem>();
  const [placement,setPlacement]=useState<Placement>();
  const [kind,setKind]=useState('');
  const [goalId,setGoalId]=useState(()=>readGoal(data.profileId));
  useEffect(()=>setGoalId(readGoal(data.profileId)),[data.profileId]);
  function setGoal(id:string){
    setGoalId(id);
    if(data.profileId)try{
      const key=goalKey(data.profileId);
      if(id)window.localStorage.setItem(key,id);else window.localStorage.removeItem(key);
    }catch{/* Retain only in memory when the browser does not allow storage. */}
  }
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
  async function perform(fn:()=>Promise<Snapshot>,done:string,change?:Placement){
    if(locked.current)return;
    locked.current=true;++revision.current;setBusy(true);setStatus('');
    try {
      const next=await fn();
      setCurrent(next.economy);onChange(next);
      const placed=change&&next.economy?.equipped.includes(change.item.id)?change:undefined;
      setPlacement(placed);setTrial(placed?.item);setStatus(done);
    }
    catch{setStatus(t('本次操作未完成，请刷新核对余额和解锁条件。','Could not complete this action. Refresh the balance and requirements.'));}
    finally{locked.current=false;setBusy(false);}
  }
  if(!current)return <div className="wt-state">{t('商店尚未连接，请重新打开 Harness 后刷新。','Reconnect Harness and refresh to open the shop.')}</div>;
  const owned=new Set(current.owned.filter(id=>!id.startsWith('partner-'))), equipped=new Set(current.equipped);
  const badges=new Set(data.earned.map(b=>b.id)), catalog=new Map([...data.earned,...data.unearned].map(b=>[b.id,b]));
  const balance=projectedBalance(current,now);
  const today=localDay(now,data.timezone);
  const annualShelf=shelf==='festival'||shelf==='yearly';
  const editionOf=(g:ShopItem)=>g.badgeId?.split('.').at(-1)??g.startsOn?.slice(0,4);
  const shelfItems=furnishings.filter(g=>shelf==='owned'?owned.has(g.id):g.slot==='frame'?shelf==='frame':g.category===shelf);
  const years=annualShelf?[...new Set(shelfItems.map(editionOf).filter((y):y is string=>!!y))].sort().reverse():[];
  const title=(g:ShopItem)=>english?g.enName:g.name;
  const offer=(g:ShopItem)=>offerFor(g,current,badges,today,now,isInSeason(g,today,data.activeDates));
  const goods=annualShelf ? shelfItems.filter(g=>!edition||editionOf(g)===edition)
    : shelfItems.filter(g=>kind==='water'?g.slot==='waters':kind==='decor'?g.slot!=='waters'&&g.slot!=='frame':kind==='frame'?g.slot==='frame':kind==='ready'?offer(g).state==='ready':true);
  if(shelf==='regular')goods.sort(regularOrder);
  const shelves:[Shelf,string][]=[['regular',t('常规陈设','Regular')],['festival',t('节日限定','Festivals')],['yearly',t('年份限定','Year editions')],['frame',t('纪念景框','Frames')],['owned',t('我的仓库','Inventory')]];
  const choices=goals.filter(g=>!current.owned.includes(g.id)&&(!g.badgeId||badges.has(g.badgeId))&&isInSeason(g,today,data.activeDates));
  const goal=choices.find(g=>g.id===goalId);
  const forecast=goal&&goalForecast(current,goal.price,now,settledFish(data.preferences.aquarium),data.collection.unlockedDecor);
  const groups=[...shelves.slice(0,-1),['partner',t('伙伴用品','Companions')]];
  const goalShelf=(g:ShopItem)=>g.slot==='frame'||g.slot==='partner'?g.slot:g.category;
  const towards=(g:ShopItem)=>g.id===goal?.id;
  function details(g:ShopItem) {
    const {state,placed,owned,missing,delay,replacing}=offer(g);
    const badge=g.badgeId?catalog.get(g.badgeId):undefined;
    const badgeDay=badge?.festivalDate;
    const saving=state==='saving' ? t('还差 ','Need ')+missing.toLocaleString()+t(' 枚',' more')
      +(delay===null?t(' · 安家后产币',' · Settle fish to earn'):t(' · 约 ',' · ~')+shortDelay(delay,english)):'';
    const reason=state==='upcoming'?t('尚未开售','Coming soon'):state==='ended'?t('已结束','Ended'):
      state==='badge'?badgeDay&&badgeDay<today?t('未获得徽章','Missed badge'):badgeDay&&badgeDay>today?t('节日未到','Upcoming festival'):t('需要徽章','Badge required'):saving;
    const season=state==='upcoming'?g.startsOn+t(' 开售',' · opens'):
      state==='ended'?t('此年份没有活跃记录','No activity in this year'):
      g.endsOn && today>g.endsOn?t('当年活跃 · 保留购买资格','Past activity · eligible'):
      g.endsOn?t('发售至 ','Until ')+g.endsOn:'';
    return <>
      <div className="wt-product-notes">
        {g.badgeId&&<small>{badges.has(g.badgeId)?'✓ ':''}{badgeDay??editionOf(g)} · {badge?badgeName(badge,english):g.badgeId}</small>}
        {season&&<small>{season}</small>}
        {replacing&&<small className="wt-replacing">{t('布置将替换「','Replaces “')}{title(replacing)}{t('」','”')}</small>}
        {!!reason&&<small data-reason={state}>{reason}</small>}
        {state==='saving'&&<button className="wt-track" type="button" aria-pressed={towards(g)} disabled={busy}
          onClick={()=>setGoal(towards(g)?'':g.id)}>{towards(g)?t('取消攒币目标','Clear goal'):t('设为攒币目标','Save as goal')}</button>}
      </div>
      <div className="wt-product-foot">
        <span>{owned?t('已拥有','Owned'):<><PixelIcon kind="coin"/>{g.price.toLocaleString()}</>}</span>
        {owned?<button type="button" disabled={busy} onClick={()=>void perform(()=>api.equipItem(g.id,!placed),
          placed?t('已收回仓库。','Returned to inventory.'):t('已布置在水族馆。','Placed in your aquarium.'),placed?undefined:{item:g,replacing})}>
          {placed?t('收起','Remove'):t('布置','Place')}
        </button>:state==='ready'?<>
          <button type="button" disabled={busy} onClick={()=>void perform(()=>api.buyItem(g.id),t('已放入我的仓库。','Added to inventory.'))}>{t('仅购买','Buy only')}</button>
          <button type="button" disabled={busy} className="wt-sea-action" onClick={()=>void perform(()=>api.buyItem(g.id,true),t('已购买并布置。撤销只还原陈设，商品仍保留。','Purchased. Undo restores the scene and keeps the item.'),{item:g,replacing})}>{t('购买并布置','Buy & place')}</button>
        </>:<span className="wt-shelf-tag">{state==='saving'?t('攒币中','Saving'):t('暂不可购','Unavailable')}</span>}
      </div>
    </>;
  }
  const receipt=placement&&equipped.has(placement.item.id)?<div className="wt-receipt">
    <span role="status">{status}</span>
    <button type="button" disabled={busy} title={t('仅还原布置，购买的商品会保留在仓库中。','Restores the layout only. Purchases stay in inventory.')}
      onClick={()=>void perform(()=>placement.replacing?api.equipItem(placement.replacing.id,true):api.equipItem(placement.item.id,false),
        t('已恢复原布景，商品保留在仓库中。','Layout restored. Your purchase stays in inventory.'))}>
      {placement.replacing?t('撤销替换','Undo swap'):t('撤销布置','Undo placement')}
    </button>
  </div>:null;
  return <section className="wt-shop" style={shopSheetStyle}>
    <div className="wt-wallet"><div><small>{t('持有金币','Wallet')}</small><b><PixelIcon kind="coin"/>{balance.toLocaleString()}</b></div>
      <div><small>{t('安家产速','Production')}</small><b>{rateText(current.coinsPerHour,english)}<em>{t(' 枚/时',' /h')}</em></b></div>
      <div><small>{t('已入库','Owned')}</small><b>{owned.size}<em>/ {furnishings.length}</em></b></div>
    </div>
    <div className="wt-goal">
      <label>{t('攒币目标','Savings goal')}
        <select value={goal?.id??''} disabled={!choices.length} onChange={e=>setGoal(e.target.value)}>
          <option value="">{choices.length?t('选一件想要的商品','Choose an item'):t('暂无可选目标','No available items')}</option>
          {groups.map(([key,label])=>{
            const list=choices.filter(g=>goalShelf(g)===key).sort((a,b)=>a.price-b.price);
            return list.length>0&&<optgroup key={key} label={label}>{list.map(g=><option key={g.id} value={g.id}>{title(g)} · {g.price.toLocaleString()}</option>)}</optgroup>;
          })}
        </select>
      </label>
      {goal&&forecast?<><progress aria-label={t('目标进度','Savings progress')} value={Math.min(balance,goal.price)} max={goal.price}/>
        <span role="status">{balance>=goal.price?t('已攒够','Ready'):t('还差 ','Need ')+(goal.price-balance).toLocaleString()+t(' 枚',' coins')+
          (forecast.delay?t(' · 约 ',' · ~')+shortDelay(forecast.delay,english):'')}</span>
        {goal.slot==='partner'?
          (onPartner&&<button type="button" onClick={onPartner}>{t('去伙伴','Companions')} ↗</button>):
          <button type="button" onClick={()=>{setPlacement(undefined);setStatus('');setTrial(goal);}}>{t('查看商品','View item')}</button>}
        {forecast.afterRate>current.coinsPerHour&&forecast.afterDelay!==null&&forecast.afterDelay>0&&<small>
          {t('全部安家后，每小时可产 ','Settle all unlocked fish to earn ')}{rateText(forecast.afterRate,english)}
          {t(' 枚，预计 ',' coins/h. Ready in ~')}{shortDelay(forecast.afterDelay,english)}{t(' 可攒够。','.')}{' '}
          <button type="button" onClick={onTank}>{t('去安家','Settle fish')} ↗</button>
        </small>}
      </>:null}
      <small>{t('仅估算，不自动购买。','Estimates only. Never buys automatically.')}</small>
    </div>
    <details className="wt-water-options"><summary>{t('安家后自动产币，如何计算？','How do settled fish earn coins?')}</summary><p>{t('按单养产速排序，前 8 种全速，第 9–24 种按四分之一，第 25–56 种按八分之一，其余按三十二分之一计入。零头持续累积，切换布景或隐藏鱼群不影响产币。','Settled fish earn automatically. The first 8 by rate earn at full rate, the next 16 at ¼, the next 32 at ⅛, and the rest at ¹⁄₃₂. Fractions carry forward. Changing a scene or hiding fish does not change earnings.')}</p></details>
    {current.coinsPerHour===0 && <p className="wt-shop-start">{t('为已解锁的生物安家，即可持续产币。','Settle unlocked fish to start earning.')} <button type="button" onClick={onTank}>{t('去安家','Settle fish')} ↗</button></p>}
    <div className="wt-shop-bar">
      <div className="wt-shop-shelves" role="group" aria-label={t('商店分类','Shop shelves')}>{shelves.map(([id,label])=><button type="button" key={id} aria-pressed={shelf===id} onClick={()=>{setShelf(id);setPlacement(undefined);setStatus('');setKind('');}}>{label}</button>)}</div>
      {annualShelf?<select aria-label={t('收藏年份','Edition year')} value={edition} onChange={e=>setEdition(e.target.value)}>
        <option value="">{t('全部年份','All editions')}</option>
        {years.map(year=><option key={year} value={year}>{year}</option>)}
      </select>:shelf!=='frame'&&<select aria-label={t('商品类型','Item type')} value={kind} onChange={e=>setKind(e.target.value)}>
        <option value="">{t('全部类型','All items')}</option>
        {shelf!=='owned'&&<option value="ready">{t('现在可买','Can buy now')}</option>}
        <option value="water">{t('水域背景','Scenery')}</option>
        <option value="decor">{t('装饰物','Decor')}</option>
        {shelf==='owned'&&<option value="frame">{t('纪念景框','Frames')}</option>}
      </select>}
    </div>
    {shelf==='frame'&&<p className="wt-shop-start">{t('三款景框均可直接用金币购买。试摆会显示在你的鱼缸上，换框不会替换水域或陈设。','Buy any frame with coins. Try it on your own aquarium without replacing scenery or decor.')}</p>}
    {shelf==='yearly'&&<p className="wt-shop-start">{t('年份限定在当年发售。当年有使用记录，跨年仍可购买。','Year editions go on sale in their release year. Activity in that year preserves access.')}</p>}
    {shelf==='festival'&&<p className="wt-shop-start">{t('获得对应的节日徽章后，随时可以购买。','A matching festival badge keeps the item available after the holiday.')}</p>}
    {!trial&&(receipt??<p className="wt-shop-status" role="status">{status}</p>)}
    {goods.length===0 && <p>{!owned.size&&shelf==='owned'?t('仓库还空着。第一件陈设可以从常规货架挑选。','Your inventory is empty. Find your first piece on the regular shelf.'):t('没有符合条件的商品。','No matching items.')}</p>}
    <div className="wt-shop-grid">{goods.map(g=>{
      const placed=equipped.has(g.id);
      const label=placed?t('预览','Preview'):t('试摆','Try');
      return <article key={g.id} className="wt-product" data-product={g.id} data-equipped={placed}>
        <div className="wt-product-art" data-water-card={g.slot==='waters'||g.slot==='frame'}>
          <button type="button" className="wt-fit-button" aria-label={label+' · '+title(g)} aria-haspopup="dialog" onClick={()=>{setPlacement(undefined);setTrial(g);setStatus('');}}>
            <ShopPortrait id={g.id}/><span className="wt-water-zoom">{label} ↗</span>
          </button>
          {placed&&<span>{t('已布置','Placed')}</span>}
        </div>
        <h3>{title(g)}</h3><p>{english?g.enDescription:g.description}</p>
        {details(g)}
      </article>;
    })}</div>
    {trial&&<ShopTrial id={trial.id} key={trial.id+(equipped.has(trial.id)?'-placed':'-trial')} name={title(trial)} preferences={data.preferences.aquarium} equipped={current.equipped} trial={offer(trial).trial}
      english={english} placed={equipped.has(trial.id)} onClose={()=>setTrial(undefined)}>
      {receipt??<>{details(trial)}<div role="status">{status}</div></>}
    </ShopTrial>}
  </section>;
}
