import {useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {getEncounters,SYMBIOSIS,type Encounter} from '../symbiosis.ts';
import {SHOP_ITEMS} from '../shop-catalog.ts';
import {Aquarium} from './Aquarium.tsx';
import {useModalLayer} from './platform.tsx';
import {DecorPortrait} from './DecorPortrait.tsx';
import {ShopPortrait,shopSheetStyle} from './ShopPortrait.tsx';
import {CloseIcon} from './HeaderIcons.tsx';
import type {Settings} from './habitat.ts';
import {wonders,dailyLife,journalDay,type Memory,type Observations} from './journal.ts';
import {JournalPostcard} from './journal-postcard.tsx';

const inventory = new Map(SHOP_ITEMS.map(item=>[item.id,item]));
type Chapter='pairs'|'weather'|'life'|'festival'|'voyage';
export type Replay=Encounter|Memory;
export function HabitatEncounters({tank,equipped,revisit,seen,english,name,replay,onReplay,holidays,observed,zone,day}:{
  tank:Settings; equipped:readonly string[]; revisit:boolean; seen:readonly string[]; english:boolean;
  name:(id:string)=>string; replay?:Replay; onReplay:(entry?:Replay)=>void;
  holidays:Memory[]; observed:Observations; zone:string; day:string;
}) {
  const [round,setRound]=useState(0);
  const [chapter,turn]=useState<Chapter>('pairs');
  const panel=useRef<HTMLDivElement>(null);
  useModalLayer(panel,!!replay,()=>onReplay());
  const t=(cn:string,en:string)=>english?en:cn;
  const watching=new Set(getEncounters(tank.selected,equipped,revisit).map(e=>e.id));
  const title=(e:Replay)=>'fish' in e?(english?e.enName:e.name):t(...e.title);
  const description=(e:Replay)=>'fish' in e?(english?e.enDescription:e.description):t(...e.note);
  const ready=(e:Encounter)=>watching.has(e.id)?0:seen.includes(e.id)?1:2;
  const count=(list:Memory[])=>list.filter(m=>observed.has(m.id)).length;
  const pairs=SYMBIOSIS.filter(e=>!e.revisit);
  const voyage=SYMBIOSIS.filter(e=>e.revisit);
  const chapters:[Chapter,string,number,number,string][]=[
    ['pairs',t('共栖图鉴','Encounters'),pairs.filter(m=>seen.includes(m.id)).length,pairs.length,
      t('让伙伴和陈设同时出现在鱼缸里，等它们相遇。','Display the companions and scenery together, then wait for an encounter.')],
    ['weather',t('海洋奇观','Wonders'),count(wonders),wonders.length,
      t('在「自动天气」下亲眼目睹才能记录。手动切换天气只供欣赏。','Watch with automatic weather to make a discovery. Manually selected weather is for viewing only.')],
    ['life',t('居民日常','Daily life'),count(dailyLife),dailyLife.length,
      t('在视窗前和鲸鱼娘、小猫玩一会儿，或静静观察它们。','Join the keeper and her kitten by the glass, or just watch them play.')],
    ['festival',t('节日记忆','Holidays'),holidays.filter(m=>m.available).length,holidays.length,
      t('获得对应节日徽章后即可回看。跨年夜凭 12 月 31 日的有效使用记录收藏。','Each festival badge unlocks its scene. A day of activity on 31 December saves the countdown.')],
    ['voyage',t('航行记忆','Voyages'),voyage.filter(m=>seen.includes(m.id)).length,voyage.length,
      t('继续同一段工作，在不同的三天各完成一轮对话。再让小蓝鲸游进缸里，等它沿着星光归来。','Complete a round in the same conversation on three different days. Display the little whale and watch it return along the lights.')]
  ];
  const entries=chapter==='festival'?holidays:chapter==='life'?dailyLife:chapter==='weather'?wonders:[];
  const first=(id:string)=>{
    const at=observed.get(id);
    if(!at)return null;
    const date=journalDay(at,zone);
    return <time dateTime={date}>{t('初见 ','First seen ')}{date}</time>;
  };
  const action=(entry:Replay)=><button type="button" aria-label={t('回看 · ','Replay · ')+title(entry)} onClick={()=>onReplay(entry)}>{t('回看','Replay')} ▷</button>;
  return <div className="wt-encounters wt-journal" style={shopSheetStyle}>
    <div className="wt-journal-filters" role="group" aria-label={t('观察手册分类','Journal sections')}>
      {chapters.map(([key,label,n,max])=><button type="button" key={key} aria-pressed={chapter===key} onClick={()=>turn(key)}>
        {label}<small>{n}/{max}</small>
      </button>)}
    </div>
    <p>{chapters.find(group=>group[0]===chapter)![4]}</p>
    <div className="wt-encounter-grid">
      {(chapter==='pairs'||chapter==='voyage')&&[...(chapter==='voyage'?voyage:pairs)].sort((a,b)=>ready(a)-ready(b)).map(entry=>{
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
            <div>{first(entry.id)??(found?t('已发现','Discovered'):active?t('可观察','In your tank'):t('待相遇','Not yet seen'))}
              {found&&action(entry)}
            </div>
          </div>
        </article>;
      })}
      {entries.map(entry=>{
        const found=entry.available??observed.has(entry.id);
        const hint=entry.day??(found||chapter==='life'?description(entry):t('在自动天气下等待出现','Wait for automatic weather'));
        const status=found?(first(entry.id)??t('已收藏','Collected')):entry.day?(entry.day<day?t('已错过','Missed'):entry.day===day?t('今日限定','Today'):t('即将到来','Upcoming')):t('待发现','Not yet seen');
        return <article key={entry.id} data-memory={entry.id} data-seen={found}>
          <JournalPostcard memory={entry}/>
          <div>
            <h3>{title(entry)}</h3>
            <small>{hint}</small>
            <div>{status}{found&&action(entry)}</div>
          </div>
        </article>;
      })}
    </div>
    <p>{t('初见日期保存在这台设备上。旧记录没有日期。','First sightings stay on this device. Older entries have no date.')}</p>
    {replay&&createPortal(<div className="wt-overlay wt-gallery-lightbox">
      <div className="wt-mask" onClick={()=>onReplay()}/>
      <div ref={panel} role="dialog" aria-modal="true" aria-label={title(replay)} className="wt-gallery-print wt-shop-trial">
        <header><h2>{title(replay)}</h2><button type="button" aria-label={t('关闭回看','Close replay')} onClick={()=>onReplay()}><CloseIcon/></button></header>
        <div className="wt-trial-scene">
          {'fish' in replay?
            <Aquarium preferences={{...tank,enabled:true,selected:replay.fish,reducedMotion:false,speed:1}}
              mode="preview" variant="pixel" equipped={replay.equipped} revisit={!!replay.revisit} replay={replay.id+':'+round}/>:
            <Aquarium key={replay.id+':'+round} preferences={{...tank,enabled:true,timeOfDay:replay.light??tank.timeOfDay,reducedMotion:false,speed:1}}
              mode="preview" variant="pixel" equipped={equipped} memory={replay.id} timezone={zone}/>}
        </div>
        <div className="wt-trial-tools">
          <span>{description(replay)}</span>
          <button type="button" onClick={()=>setRound(n=>n+1)}>{t('再看一次','Replay')}</button>
        </div>
      </div>
    </div>,document.body)}
  </div>;
}
