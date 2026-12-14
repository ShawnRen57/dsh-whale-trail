import {useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {getEncounters, SYMBIOSIS, type Encounter} from '../symbiosis.ts';
import {SHOP_ITEMS} from '../shop-catalog.ts';
import {Aquarium} from './Aquarium.tsx';
import {useModalLayer} from './platform.tsx';
import {DecorPortrait} from './DecorPortrait.tsx';
import {ShopPortrait,shopSheetStyle} from './ShopPortrait.tsx';
import {CloseIcon} from './HeaderIcons.tsx';
import type {Settings} from './habitat.ts';

const inventory = new Map(SHOP_ITEMS.map(item=>[item.id,item]));
export function HabitatEncounters({tank, equipped, revisit, seen, english, name, replay, onReplay}:{
  tank:Settings; equipped:readonly string[]; revisit:boolean; seen:readonly string[]; english:boolean;
  name:(id:string)=>string; replay?:Encounter; onReplay:(entry?:Encounter)=>void;
}) {
  const [round,setRound]=useState(0);
  const panel=useRef<HTMLDivElement>(null);
  useModalLayer(panel,!!replay,()=>onReplay());
  const t=(cn:string,en:string)=>english?en:cn;
  const watching=new Set(getEncounters(tank.selected,equipped,revisit).map(e=>e.id));
  const title=(e:Encounter)=>english?e.enName:e.name;
  const description=(e:Encounter)=>english?e.enDescription:e.description;
  const ready=(e:Encounter)=>watching.has(e.id)?0:seen.includes(e.id)?1:2;
  return <div className="wt-encounters" style={shopSheetStyle}>
    <p>{t('让伙伴和陈设同时出现在鱼缸里，等它们相遇。发现记录保存在这台设备上。','Display the companions and scenery together and wait for an encounter. Discoveries stay on this device.')}</p>
    <div className="wt-encounter-grid">
      {[...SYMBIOSIS].sort((a,b)=>ready(a)-ready(b)).map(entry=>{
        const found=seen.includes(entry.id);
        const active=watching.has(entry.id);
        const requirements=[...entry.fish.map(name),...entry.equipped.map(id=>{
          const product=inventory.get(id);
          return product?english?product.enName:product.name:id;
        }),...(entry.revisit?[t('三日续航徽章','Three-day revisit badge')]:[])];
        return <article key={entry.id} data-encounter={entry.id} data-active={active} data-seen={found}>
          <div className="wt-pair">
            {entry.fish.map(id=><DecorPortrait id={id} key={id}/>)}
            {entry.equipped.map(id=><div className="wt-encounter-item" key={id}><ShopPortrait id={id}/></div>)}
          </div>
          <div>
            <h3>{title(entry)}</h3>
            <small>{requirements.join(' + ')}</small>
            <div>{active?t('可观察','In your tank'):found?t('已发现','Discovered'):t('待相遇','Not yet seen')}
              {found&&<button type="button" aria-label={t('回看 · ','Replay · ')+title(entry)} onClick={()=>onReplay(entry)}>{t('回看','Replay')} ▷</button>}
            </div>
          </div>
        </article>;
      })}
    </div>
    {replay&&createPortal(<div className="wt-overlay wt-gallery-lightbox">
      <div className="wt-mask" onClick={()=>onReplay()}/>
      <div ref={panel} role="dialog" aria-modal="true" aria-label={title(replay)} className="wt-gallery-print wt-shop-trial">
        <header><h2>{title(replay)}</h2><button type="button" aria-label={t('关闭回看','Close replay')} onClick={()=>onReplay()}><CloseIcon/></button></header>
        <div className="wt-trial-scene">
          <Aquarium preferences={{...tank,enabled:true,selected:replay.fish,reducedMotion:false,speed:1}}
            mode="preview" variant="pixel" equipped={replay.equipped} revisit={!!replay.revisit} replay={replay.id+':'+round}/>
        </div>
        <div className="wt-trial-tools">
          <span>{description(replay)}</span>
          <button type="button" onClick={()=>setRound(n=>n+1)}>{t('再看一次','Replay')}</button>
        </div>
      </div>
    </div>,document.body)}
  </div>;
}
