import {WorkInbox} from './WorkInbox.tsx';
import {useLivePort} from './PortSignal.tsx';
import type {PortSignal} from '../port.ts';
import {Routines,CatPage,SignalPage,Diary,type Kit} from './DailyPages.tsx';
import {type Motion,type DailyOptions} from '../daily.ts';
import {type PersonaOutfit,goods,partnerProduct,partnerItems,personaOutfits,isPersonaOutfit,outfitPersona,outfitBadge} from '../partner-catalog.ts';
import {projectedBalance,type EconomyView} from '../economy.ts';
import {timeToAfford} from './shop-rules.ts';
import {useObservations} from './encounters.ts';
import {isWonder} from '../partner.ts';
import {useState,useEffect,useRef,type ReactNode} from 'react';
import type {Api,Snapshot} from './BadgeDialog.tsx';
import {dailyOutfits,accessory,canWear,type PartnerAction,type PartnerPreferences,type Outfit} from '../partner.ts';
import {usePartnerControls,hasPartnerLink,PartnerLink,closetFrom} from './partner-store.ts';
import {PartnerPicture,SuitThumbnail} from './PartnerPicture.tsx';
import {resolveWeather} from '../pixel/weather.ts';
import {useSeaSettings,useSeason} from './sea-settings.ts';
import {SHOP_ITEMS} from '../shop-catalog.ts';

const flagScene={kind:'signal'} as const;
type Props={onNavigate?:()=>void;initialSignals?:boolean;initialOutfit?:PersonaOutfit;api:Api;english:boolean;data:Snapshot;onChange:(s:Snapshot)=>void};
function Check({label,checked,disabled=false,set}:{label:string;checked:boolean;disabled?:boolean;set:(v:boolean)=>Promise<boolean>}){
  const [pending,wait]=useState<boolean>();
  return <label className="wt-pocket-check"><input type="checkbox" checked={pending??checked} disabled={disabled||pending!==undefined}
    onChange={async e=>{const next=e.target.checked;wait(next);try{await set(next);}finally{wait(undefined);}}}/>{label}</label>;
}
function Row({title,children}:{title:string;children:ReactNode}){
  return <div className="wt-pocket-row"><strong>{title}</strong><div>{children}</div></div>;
}
// Recheck at coin boundaries so a fitting can become affordable while it is open.
function useBalance(wallet?:EconomyView){
  const [now,tick]=useState(Date.now);
  useEffect(()=>{
    if(!wallet?.coinsPerHour)return;
    let timer:number|undefined;
    function check(){
      window.clearTimeout(timer);
      if(document.hidden||!wallet)return;
      const at=Date.now();tick(at);
      const wait=timeToAfford(wallet,projectedBalance(wallet,at)+1,at);
      if(wait!==null)timer=window.setTimeout(check,Math.min(60_000,Math.max(250,wait)));
    }
    check();document.addEventListener('visibilitychange',check);
    return ()=>{window.clearTimeout(timer);document.removeEventListener('visibilitychange',check);};
  },[wallet]);
  return wallet?projectedBalance(wallet,now):0;
}
function Timer({at}:{at:number}){
  const [now,refresh]=useState(Date.now);
  useEffect(()=>{const id=window.setInterval(()=>refresh(Date.now()),1000);return()=>clearInterval(id);},[]);
  const seconds=Math.max(0,Math.ceil((at-now)/1000));
  return <strong>{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</strong>;
}
export function PartnerPanel({onNavigate,initialSignals,initialOutfit,data,api,onChange,english:en}:Props){
  const t=(zh:string,eng:string)=>en?eng:zh;
  const profile=data.profileId??'personal';
  const {prefs,active,starting,run,work,status}=usePartnerControls(profile,en,api.partner);
  const [sea,patch]=useSeaSettings(profile);
  const season=useSeason(data.timezone,sea.seasonal);
  const sky=resolveWeather(sea.weather,new Date(),data.preferences.aquarium.timeOfDay);
  const panelRef=useRef<HTMLElement>(null);
  const [fitting,select]=useState<Outfit|undefined>(initialOutfit);
  const [confirm,ask]=useState(false),[saving,save]=useState(false);
  const [minutes,duration]=useState(25);
  const [error,warn]=useState('');
  const [tab,page]=useState(initialSignals?'port':'dress');
  const [kit,tryKit]=useState<Kit>();
  const [scene,preview]=useState<{kind:Motion;day?:number}>();
  const [story,chapter]=useState('');
  const [portDemo,setPortDemo]=useState<PortSignal>();
  const [activeDay,replay]=useState<{day:number}>();
  useEffect(()=>{
    if(!activeDay||tab!=='diary')return;
    const day=activeDay.day;
    const story:[number,Motion,string][] = day===365?[
      [0,'gift',t(name+' 把贝壳放在你脚边。',name+' brings a shell.')],
      [4100,'read',t('她翻到画册的第一页。','The sketchbook opens.')],
      [8400,'celebrate',t('一起出航的第 365 天！','365 days together!')],
    ]:[[0,'sunset',t('暮色里，第一盏灯亮了。','The first lantern is lit.')],[6000,'snuggle',t('这一盏，留给明天的你。','One light for tomorrow.')]];
    const timers=story.map(([ms,kind,caption])=>window.setTimeout(()=>{preview({kind,day});chapter(caption);},ms));
    return ()=>timers.forEach(id=>window.clearTimeout(id));
  },[activeDay,tab]);
  const nameKey='whale-trail.kitten.'+encodeURIComponent(profile);
  const [name,rename]=useState(()=>{try{return window.localStorage.getItem(nameKey)?.slice(0,12)||t('小猫','Kitten');}catch{return t('小猫','Kitten');}});
  const eligible=closetFrom(data);
  const observations=useObservations(profile);
  const rare=[...observations.keys()].some(isWonder);
  const style=fitting??prefs.outfit;
  const owned=data.economy?.owned??[];
  const days=data.metrics.days;
  const badges=new Set(data.earned.map(b=>b.id));
  const wearingPersona=isPersonaOutfit(style);
  const collected=personaOutfits.filter(o=>canWear(o,eligible));
  function tryStyle(o:Outfit){
    select(o);ask(false);warn('');
    const scroll=panelRef.current?.closest('.wt-scroll');if(scroll)scroll.scrollTop=0;
  }
  function switchCollection(personas:boolean){
    if(wearingPersona===personas)return;
    if(isPersonaOutfit(prefs.outfit)===personas)return tryStyle(prefs.outfit);
    // Lead with the user's latest matching badge rather than the first locked sprite.
    const latest=data.earned.find(b=>b.id.startsWith('mbti.'));
    const match=latest&&personaOutfits.find(o=>outfitBadge(o)===latest.id);
    tryStyle(personas?match??collected[0]??personaOutfits[0]:'base');
  }
  const settings:DailyOptions={coat:prefs.coat,collar:prefs.collar,toy:prefs.toy,days};
  const current={...settings,...kit};
  const catItem=kit?.collar??kit?.toy;
  const productFor=(o:Outfit)=>o==='winter'||o==='star'?SHOP_ITEMS.find(p=>p.id===(o==='winter'?'c4-lighthouse':'astrolabe')):
      partnerItems.find(p=>p.id==='partner-'+o);
  const product=tab==='cat'?catItem&&catItem!=='none'?partnerItems.find(p=>p.id===partnerProduct(catItem)):undefined:productFor(style);
  const available=tab==='cat'?(!product||owned.includes(product.id)):canWear(style,eligible,rare);
  function play(kind?:Motion,day?:number){
    const scroll=panelRef.current?.closest('.wt-scroll');
    if(scroll&&scroll.scrollTop>8)scroll.scrollTop=0;
    chapter('');replay(day&&day>=180?{day}:undefined);
    preview(kind?{kind,day}:undefined);
    if(kind&&active&&!held&&tab!=='port'&&!day)void run('motion',undefined,undefined,kind).catch(()=>warn(issue));
  }
  function tryCat(test:Kit){
    const scroll=panelRef.current?.closest('.wt-scroll');if(scroll)scroll.scrollTop=0;
    tryKit(test);ask(false);warn('');
    preview({kind:test.toy==='yarn'?'light':test.toy==='wand'?'tease':test.toy==='bed'||test.toy==='box'?'sleep':'catstretch'});
  }
  const held=status?.state==='hidden';
  const muted=!!status?.mutedUntil;
  const connected=!!api.partner&&!!status?.available;
  const setup=status?.setup,building=setup==='building';
  const canBuild=!!api.partner&&!!setup&&setup!=='package';
  const canInvite=(connected||canBuild)&&!active&&!starting;
  const suits:Record<typeof dailyOutfits[number],string>={
    base:t('经典鲸鱼娘','Classic'),auto:t('随天气','Auto'),rain:t('晴雨同行','Raincoat'),winter:t('冬至暖意','Winter'),star:t('星夜提灯','Starlight'),
    navigator:t('远洋领航员','Wayfinder'),captain:t('远洋船长','Captain'),researcher:t('海洋研究员','Researcher'),beach:t('海边假日','Seaside'),polar:t('冬日暖洋','Snow day'),
    astro:t('星海观测员','Stargazer'),spring:t('新春鲸愿','Spring festival'),pearl:t('珍珠潮汐','Pearl tide'),
    coffee:goods.coffee[en?1:0],surf:goods.surf[en?1:0],sakura:goods.sakura[en?1:0]
  };
  const suitName=(o:Outfit)=>isPersonaOutfit(o)?goods[o][en?1:0]:suits[o];
  const unlock:Partial<Record<Outfit,string>>={
    captain:t('累计完成 100 轮对话，获得相应航海徽章。','Reach 100 dialogue rounds.'),
    researcher:t('完成航海收藏册任意 3 章。','Complete any 3 chapters.'),
    beach:t('在 6 至 8 月有效使用一次，永久收藏。','Use Harness in June, July or August.'),
    polar:t('在 12 至 2 月有效使用一次，永久收藏。','Use Harness in December, January or February.'),
    astro:t('在自动天气里遇见极光、流星雨、蓝眼泪、浮游潮或月光鲸群。','Witness a rare wonder in automatic weather.'),
    spring:t('获得任意年份的春节徽章。','Earn a Spring Festival badge.'),
    navigator:t('相伴满 270 个有效使用日。','Use Harness on 270 different days.'),
    pearl:t('相伴满 100 个有效使用日。','Use Harness on 100 different days.'),
    winter:t('获得冬至徽章，或购买「海岸灯塔」。','Winter Solstice badge or Coastal lighthouse.'),
    star:t('获得元旦徽章，或购买「黄铜星盘」。','New Year badge or Brass astrolabe.')
  };
  const invite=t('请到桌面','Invite to desktop');
  const location=building?t('正在本机编译…','Building locally…'):starting?t('正在出发…','Setting off…'):held?t('暂时隐藏','Hidden'):active?t('正在桌面陪伴','On your desktop'):sea.pure?t('纯水景','Water only'):t('馆内陪伴','At the aquarium');
  const failed=status?.state==='failed';
  const issue=t('没有收到桌面伙伴的回应。请重试。','No response from the desktop companion. Please retry.');
  async function command(action:PartnerAction,p?:Partial<PartnerPreferences>,focus?:number){
    warn('');
    try{await run(action,p,focus);return true;}catch{warn(issue);return false;}
  }
  async function locationTo(pure:boolean){
    if(active||starting){if(!await command(pure?'water':'back'))return;}
    patch({pure});
  }
  const configure=(next:Partial<PartnerPreferences>)=>command('configure',next);
  async function wear(buy=false){
    if(locked||(!available&&(!buy||!product||missingBadge||balance<price)))return;
    save(true);warn('');
    try{
      if(buy&&product){
        const result=await api.buyItem(product.id,false);
        onChange(result);
        if(!result.economy?.owned.includes(product.id))throw Error('purchase');
      }
      if(await command('configure',tab==='cat'?kit:{outfit:style})){
        select(undefined);tryKit(undefined);
      }
    }catch{warn(t('购买未完成，请刷新后核对金币和库存。','Purchase not confirmed. Refresh to check your balance.'));}
    finally{save(false);ask(false);}
  }
  const tabs=[['dress',t('衣橱','Wardrobe')],['cat',t('小猫','Kitten')],['daily',t('日常','Routines')],['diary',t('陪伴日记','Diary')],['port',t('任务信号','Agent signals')],['settings',t('桌面设置','Desktop')],['clock',t('提醒','Reminders')]] as const;
  const currentSignal=useLivePort(status?.port,prefs.port&&tab==='port'&&!portDemo);
  const shownSignal=tab==='port'?portDemo??(prefs.port?currentSignal:undefined):undefined;
  const shownScene=shownSignal?.state==='approval'?flagScene:scene;
  const signalHint=!prefs.port||starting?undefined:
    held?t('桌面伙伴已隐藏，点上方「找回伙伴」即可恢复显示。','Choose Show above to see your companion and signals again.'):
    active?undefined:
    !data.preferences.aquarium.enabled?t('馆内信号需要开启水族馆，并选择「馆内陪伴」。','To see signals in the aquarium, enable it and select Gallery.'):
    sea.pure?t('当前为纯水景，切到上方「馆内陪伴」即可看到信号。','Water only hides the keeper. Choose Gallery above to see her signals.'):undefined;
  function previewSignal(sample?:PortSignal){
    setPortDemo(sample);
    if(sample){
      const scroll=panelRef.current?.closest('.wt-scroll');if(scroll)scroll.scrollTop=0;
    }
  }
  const locked=saving||starting;
  const balance=useBalance(data.economy);
  const missingBadge=!!product?.badgeId&&!badges.has(product.badgeId);
  const price=product?.price??0;
  const activeChoice=tab==='cat'?(!kit||Object.entries(kit).every(([key,v])=>prefs[key as keyof Kit]===v)):prefs.outfit===style;
  const details=tab==='cat'?catItem&&catItem!=='none'?goods[catItem][en?1:0]:t('毛色与配饰可分别更换。','Choose fur and accessories separately.'):
    available?style==='auto'?t('随天气和节日自动换装。','Follows weather and holidays.'):t('馆内与桌面共用这套装扮。','One outfit for both locations.'):
    wearingPersona?missingBadge?t('先在年度航海回顾获得 '+outfitPersona(style)+' 徽章，再用金币购买。','Earn the '+outfitPersona(style)+' badge in Year at Sea before buying this outfit.'):
      t('已获得 '+outfitPersona(style)+' 徽章，购买后可永久穿戴。',outfitPersona(style)+' badge earned. Buy once to keep this outfit.'):
    unlock[style]??t('可直接购买，无需徽章。','No badge needed.');
  const buyBar=<div className="wt-wear">
    <div>{details}{!available&&product&&<small>{t('余额 ','Balance ')}{balance.toLocaleString()}
      {price>balance?t(' · 还差 ',' · Short by ')+(price-balance).toLocaleString():confirm?t(' · 购买后剩余 ',' · Remaining ')+(balance-price).toLocaleString():''}</small>}</div>
    {available&&!activeChoice&&<button type="button" className="wt-sea-action" disabled={locked} onClick={()=>void wear()}>{tab==='cat'?t('应用更改','Apply'):t('穿上这套','Wear outfit')}</button>}
    {!available&&product&&<><button type="button" className="wt-sea-action" disabled={locked||missingBadge||balance<price} onClick={()=>confirm?void wear(true):ask(true)}>
      {missingBadge?t('需徽章','Badge needed'):confirm?t('确认购买并使用','Confirm and use'):product.slot==='partner'?t('购买','Buy'):t('购买陈设','Buy decor')} · {price.toLocaleString()}</button>
      {confirm&&<button type="button" disabled={saving} onClick={()=>ask(false)}>{t('取消','Cancel')}</button>}</>}
  </div>;
  return <section ref={panelRef} className="wt-editor wt-partners" aria-label={t('桌面伙伴','Desktop companions')}>
    {api.partner&&!hasPartnerLink(profile)&&<><WorkInbox call={api.partner} profile={profile} english={en}/><PartnerLink fallback call={api.partner} profile={profile} english={en} lighting={data.preferences.aquarium.timeOfDay}/></>}
    <div className="wt-berth">
      <PartnerPicture english={en} settings={current} scene={shownScene} signal={shownSignal} gift={accessory(style,sky,season)} leaving={starting} label={tab==='port'?'':story|| (tab==='cat'?name:tab==='diary'?t('相伴 ','Day ')+days+t(' 天',''):fitting&&fitting!==prefs.outfit?t('试穿 · ','Try · ')+suitName(style):suitName(style))}/>
      <div className="wt-partner-summary">
        <div className="wt-companion-state" role="status"><i/>{location}</div>
        <h2>{t('鲸鱼娘和'+name,'Keeper & '+name)}</h2>
        <p>{active?t('拖动任一伙伴移动，右键或点菜单栏小鲸鱼可找回、隐藏或回馆。','Drag either character. Right-click or use the whale in the menu bar to bring them back.'):
          connected?t('邀请后会打开独立的 macOS 浮窗。切换应用仍可陪伴，退出 Harness 一起离开。','Opens a floating macOS window. They stay when you switch apps and leave when Harness quits.'):
          building?t('首次准备可能需要一分钟。可以关闭此页，完成后会自动出发。','This can take a minute. You can close this panel. The companion will launch when ready.'):
          setup==='tools'?t('需要 Apple 命令行工具。安装后点「重试编译」。','Install Apple Command Line Tools, then retry.'):
          setup==='package'?t('桌面源码包缺失或不匹配，请重新构建完整插件。','The desktop source package is missing or mismatched. Rebuild the entire plugin.'):
          setup==='build'||setup==='integrity'?t('编译或签名校验未通过，请检查命令行工具和磁盘空间后重试。','Build or signature check failed. Check your developer tools and free space, then retry.'):
          canBuild?t('首次邀请会用 Apple 命令行工具在本机编译、签名并保存桌宠。以后可直接打开。','The first invitation builds, signs and saves the companion locally with Apple Command Line Tools.'):
          status?.reason==='platform'?t('当前平台可使用馆内陪伴和纯水景。桌面版目前支持 macOS。','Use the gallery or water-only mode. The companion currently supports macOS.'):
          t('尚未安装匹配的 macOS 桌面伴侣。仍可在馆内换装和互动。','The matching macOS companion isn’t installed. Enjoy the wardrobe in the aquarium.')}</p>
        <div className="wt-partner-actions">
          {active?<button type="button" className="wt-sea-action" onClick={()=>void command(held?'show':'hide')}>{held?t('找回伙伴','Show'):t('暂时隐藏','Hide')}</button>:
            building?<button type="button" onClick={()=>void command('back')}>{t('取消编译','Cancel build')}</button>:
            <button type="button" className="wt-sea-action" disabled={!canInvite} onClick={()=>void command(canBuild?'prepare':'invite')}>{starting?t('正在出发…','Starting…'):canBuild?setup==='ready'?t('本机编译并邀请','Build & invite'):t('重试编译','Retry build'):failed?t('重新邀请','Retry'):invite}</button>}
          <button type="button" disabled={locked} aria-pressed={!active&&!sea.pure} onClick={()=>void locationTo(false)}>{active?t('回到馆内','Return'):t('馆内陪伴','Gallery')}</button>
          <button type="button" disabled={locked} aria-pressed={!active&&sea.pure} onClick={()=>void locationTo(true)}>{t('纯水景','Water only')}</button>
        </div>
        {active&&!held&&<div className="wt-pet-actions">
          {([['wave',t('挥挥手','Wave')],['cuddle',t('抱抱小猫','Cuddle')],['play',t('追着玩','Play')]] as const).map(([key,title])=>
            <button key={key} type="button" onClick={()=>void command(key)}>{title}</button>)}
        </div>}
      </div>
    </div>
    {(failed&&!setup||error)&&<p className="wt-warning" role="alert">{error||t('桌面连接已断开，已恢复原来的鱼缸。','Disconnected. Your previous tank has been restored.')}</p>}
    <nav className="wt-partner-nav" aria-label={t('伙伴选项','Companion options')}>
      {tabs.map(([key,title])=><button key={key} type="button" aria-pressed={tab===key} disabled={saving} onClick={()=>{page(key);replay(undefined);chapter('');setPortDemo(undefined);select(undefined);tryKit(undefined);preview(undefined);ask(false);warn('');}}>{title}</button>)}
    </nav>
    {tab==='dress'&&<>
      <div className="wt-closet-picker" role="group" aria-label={t('衣橱系列','Wardrobe collection')}>
        <button type="button" disabled={saving} aria-pressed={!wearingPersona} onClick={()=>switchCollection(false)}>{t('日常装扮','Everyday')}</button>
        <button type="button" disabled={saving} aria-pressed={wearingPersona} onClick={()=>switchCollection(true)}>{t('人格限定','Persona outfits')} <small>{collected.length}/{personaOutfits.length}</small></button>
      </div>
      {buyBar}
      <div className={'wt-suits'+(wearingPersona?' wt-persona-suits':'')}>
        {(wearingPersona?personaOutfits:dailyOutfits).map(o=>{
          const item=productFor(o);
          const ready=canWear(o,eligible,rare);
          const persona=isPersonaOutfit(o);
          const note=prefs.outfit===o?t('已穿戴','Wearing'):ready?(persona?t('已拥有','Owned'):t('可穿戴','Available')):
            item?.badgeId&&!badges.has(item.badgeId)?t('待获徽章','Badge needed'):
            persona&&item&&item.price>balance?t('还差 ','Need ')+(item.price-balance).toLocaleString()+t(' 金币',' more'):
            item?.slot==='partner'?(persona?t('可购买 · ','Buy · '):'')+item.price.toLocaleString()+t(' 金币',' coins'):t('可试穿','Try on');
          return <button type="button" data-suit={o} key={o} disabled={saving} aria-pressed={style===o} onClick={()=>tryStyle(o)}>
            {persona&&<span className="wt-suit-code">{outfitPersona(o)}</span>}
            <SuitThumbnail gift={accessory(o,sky,season)}/>
            <strong>{suitName(o)}</strong>
            <small>{note}</small>
          </button>;
        })}
      </div>
    </>}
    {tab==='cat'&&<>{buyBar}<CatPage en={en} name={name} rename={val=>{try{window.localStorage.setItem(nameKey,val);rename(val);}catch{warn(t('无法保存名字','Could not save the name'));}}}
      preview={tryCat} owned={owned} current={current} settings={settings}/></>}
    {tab==='daily'&&<Routines en={en} play={play} days={days} chosen={scene?.kind}/>}
    {tab==='diary'&&<Diary en={en} name={name} play={play} days={days} dates={data.activeDates}/>}
    {tab==='port'&&<SignalPage profile={profile} onNavigate={onNavigate} waiting={status?.work?.waiting} en={en} signal={shownSignal} demo={!!portDemo} play={previewSignal} hint={signalHint}>
      <Check label={t('鲸鱼娘联动 Agent 工作状态','Show Agent activity on the keeper')} checked={prefs.port}
        set={port=>{setPortDemo(undefined);return configure({port});}}/>
    </SignalPage>}
    {tab==='settings'&&<>
      <Row title={t('伙伴大小','Size')}>{([1,2,3] as const).map(v=><button key={v} type="button" aria-pressed={prefs.size===v} onClick={()=>configure({size:v})}>{(en?['Small','Medium','Large']:['小','中','大'])[v-1]}</button>)}</Row>
      <Row title={t('窗口行为','Window')}>
        <Check label={t('始终置顶','Keep on top')} checked={prefs.topmost} set={topmost=>configure({topmost})}/>
        <Check label={t('锁定位置','Lock position')} checked={prefs.locked} set={locked=>configure({locked})}/>
        <Check label={t('鼠标穿透','Click through')} checked={prefs.passthrough} set={passthrough=>configure({passthrough})}/>
      </Row>
      <p>{t('透明区域始终可穿透。开启鼠标穿透后，角色也不接收点击，可在这里或菜单栏小鲸鱼中恢复。','Transparent margins always pass clicks through. Restore character clicks here or from the menu bar.')}</p>
    </>}
    {tab==='clock'&&<>
      <Row title={t('专注计时','Focus')}>
        {status?.focusAt?<><Timer at={status.focusAt}/><button type="button" onClick={()=>void command('configure',{},0)}>{t('取消计时','Cancel timer')}</button></>:<>
          <select aria-label={t('专注时长','Duration')} value={minutes} onChange={e=>duration(+e.target.value)}>{[1,15,25,45,60].map(v=><option value={v} key={v}>{v}{t(' 分钟',' min')}</option>)}</select>
          <button className="wt-sea-action" type="button" disabled={!active||held} onClick={()=>void command('configure',{},minutes)}>{t('开始专注','Start focus')}</button></>}
        <button type="button" disabled={!active||held} onClick={()=>void command('test')}>{t('试一下提醒','Test reminder')}</button>
        {active&&<button type="button" aria-pressed={muted} onClick={()=>void command(muted?'unmute':'mute')}>{muted?t('取消静音','Unmute'):t('今日静音','Mute today')}</button>}
      </Row>
      <Row title={t('主动提醒','Notify me')}>
        <Check label={work?t('下班前 10 分钟','10 min before work ends'):t('下班前 10 分钟（先在显示屏设置排班）','Set a shift in Display first')} checked={!!work&&prefs.offwork} disabled={!work} set={offwork=>configure({offwork})}/>
        <Check label={t('Agent 回复完成或等待确认','Agent replied or needs approval')} checked={prefs.agent} set={agent=>configure({agent})}/>
      </Row>
      <Row title={t('免打扰','Quiet hours')}>
        <Check label={t('开启','On')} checked={prefs.quiet} set={quiet=>configure({quiet})}/>
        {(['quietStart','quietEnd'] as const).map((key,i)=><label key={key}>{i===1?t(' 至 ',' to '):''}
          <input type="time" aria-label={i?t('免打扰结束','Quiet until'):t('免打扰开始','Quiet from')} disabled={!prefs.quiet} value={prefs[key]} onChange={e=>{if(e.target.value)configure({[key]:e.target.value});}}/></label>)}
      </Row>
      <p>{active?t('提醒只在桌面伙伴可见时出现。暂时隐藏不会暂停计时，回馆会结束计时。','Only visible companions show alerts. Hiding keeps the timer running. Returning ends it.'):t('请先把伙伴请到桌面。只有提醒类型会传给桌宠，不含会话正文、标题或工资。','Invite the companions first. Alerts omit chats, titles and pay.')}</p>
    </>}
  </section>;
}
