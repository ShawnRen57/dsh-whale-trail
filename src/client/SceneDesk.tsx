import {useLayoutEffect,useRef,useState,type PointerEvent} from 'react';
import {createPortal} from 'react-dom';
import {CHAPTERS,type TimeOfDay} from '../collection.ts';
import type {Placement} from '../placements.ts';
import {DECOR} from '../aquarium.ts';
import {placedShopItems,fittingRect,waterPoster} from '../pixel/shop-setting.ts';
import type {WeatherMode} from '../pixel/weather.ts';
import {useModalLayer} from './platform.tsx';
import {Aquarium} from './Aquarium.tsx';
import {ShopPortrait,shopSheetStyle} from './ShopPortrait.tsx';
import {furnishings,tryPlacement} from './shop-rules.ts';
import {badgeName} from './badge-names.ts';
import {fieldGuide} from './field-guide.ts';
import {CloseIcon} from './HeaderIcons.tsx';
import {artUrl} from './art-url.ts';
import {skies} from './seasons.ts';
import {settle,type Settings} from './habitat.ts';
import type {Snapshot} from './BadgeDialog.tsx';
import {applyTemplate,boundProp,draftOf,importPlan,replaceProp,sameScene,sceneCode,type SceneDraft,type Template} from './scene-code.ts';

const goods=new Map(furnishings.map(item=>[item.id,item]));
const species=new Map(DECOR.map(item=>[item.id,item]));
const movable=(id:string)=>{const slot=goods.get(id)?.slot;return slot&&slot!=='frame'&&slot!=='waters';};
const layers=[['far','远景','Far'],['mid','中景','Middle'],['near','前景','Front']] as const;
const lights=[['auto','自动','Auto'],['dawn','晨曦','Dawn'],['day','白昼','Day'],['dusk','黄昏','Dusk'],['night','夜晚','Night']] as const;
const moods:[Template,string,string,string][]=[
  ['lagoon','晴昼浅滩','Sunlit shoal','water-sunlit'],['harbour','暮雨港湾','Rainy dusk','water-harbour'],['polar','极光海峡','Polar strait','water-ice']
];
type Props={
  tank:Settings;equipped:readonly string[];english:boolean;data:Snapshot;weather:WeatherMode;share:boolean;
  save:(patch:Partial<Settings>,equipped:string[],weather:WeatherMode)=>Promise<boolean>;
  close:()=>void;
};
type Drag={id:string;startX:number;startY:number;fromX:number;fromY:number;pointer:number;item?:Placement;gx?:number;gy?:number};

export function SceneDesk({tank,equipped,english:en,data,weather,save,close,share}:Props){
  const t=(zh:string,eng:string)=>en?eng:zh;
  const panel=useRef<HTMLDivElement>(null),stage=useRef<HTMLDivElement>(null);
  const [size,setSize]=useState({w:640,h:360});
  const {w,h}=size,aspect=w/h;
  const [history,track]=useState(()=>({past:[] as SceneDraft[],scene:draftOf(tank,equipped,weather),future:[] as SceneDraft[]}));
  const {past,scene,future}=history;
  const original=useRef(scene);
  const [active,select]=useState(equipped.find(movable));
  const [snap,toggleSnap]=useState(true);
  const [sharing,shareOpen]=useState(share);
  const [raw,setRaw]=useState(''),[error,setError]=useState(false);
  const [plan,setPlan]=useState<ReturnType<typeof importPlan>>();
  const [busy,saving]=useState(false),[failed,fail]=useState(false),[discard,askDiscard]=useState(false);
  const [copyState,setCopyState]=useState<'ok'|'select'>();
  const output=useRef<HTMLTextAreaElement>(null);
  const [drag,setDrag]=useState<Drag>();
  const dragging=useRef<Drag>();
  const [showHandles,setHandles]=useState(true);
  const [inventory,setInventory]=useState(false);
  const owned=data.economy?.owned??[];
  const available=furnishings.filter(item=>owned.includes(item.id));
  const unlocked=data.collection.unlockedDecor;
  const badgeById=new Map([...data.earned,...data.unearned].map(b=>[b.id,b]));
  const labels=(id:string)=>{const item=goods.get(id);return item?(en?item.enName:item.name):id;};
  const fishName=(id:string)=>(en?fieldGuide(id)?.[0]:species.get(id)?.name)??id;
  const dirty=!sameScene(scene,original.current);
  function leave(){if(!busy){if(dirty)askDiscard(true);else close();}}
  useModalLayer(panel,true,()=>dragging.current?finish(true):discard?askDiscard(false):leave());
  useLayoutEffect(()=>{
    const box=stage.current;
    if(!box)return;
    const resize=()=>{if(box.clientWidth>0&&box.clientHeight>0)setSize({w:box.clientWidth,h:box.clientHeight*1.0776*.93});};
    resize();
    if(typeof ResizeObserver!=='function')return;
    const observer=new ResizeObserver(resize);observer.observe(box);
    return ()=>observer.disconnect();
  },[]);
  function update(next:SceneDraft){
    if(discard||busy||sameScene(scene,next))return;
    track({past:[...past.slice(-39),scene],scene:next,future:[]});
    setCopyState(undefined);fail(false);setPlan(undefined);
  }
  function undo(){
    if(!past.length||busy)return;
    track({past:past.slice(0,-1),scene:past.at(-1)!,future:[scene,...future]});
    setPlan(undefined);setCopyState(undefined);fail(false);
  }
  function redo(){
    if(!future.length||busy)return;
    track({past:[...past,scene],scene:future[0],future:future.slice(1)});
    setPlan(undefined);setCopyState(undefined);fail(false);
  }
  const placed=placedShopItems(scene.equipped,aspect,scene.layout);
  const chosen=placed.find(item=>item.id===active)??placed[0];
  const id=chosen?.id;
  const pick=chosen&&boundProp(scene,id,{},aspect);
  function change(part:Partial<Placement>){if(id)update(replaceProp(scene,boundProp(scene,id,part,aspect)));}
  function start(event:PointerEvent<HTMLButtonElement>,key:string){
    if(busy||discard||event.button!==0||dragging.current)return;
    const a=placed.find(item=>item.id===key)?.anchor;
    if(!a)return;
    select(key);event.currentTarget.setPointerCapture?.(event.pointerId);
    dragging.current={id:key,startX:event.clientX,startY:event.clientY,fromX:a.x,fromY:a.foot,pointer:event.pointerId};
  }
  function move(event:PointerEvent<HTMLButtonElement>){
    const d=dragging.current;
    if(!d||d.pointer!==event.pointerId||discard)return;
    const dx=event.clientX-d.startX,dy=event.clientY-d.startY;
    if(Math.abs(dx)+Math.abs(dy)<3&&!d.item)return;
    let x=d.fromX+dx/w,foot=d.fromY+dy/h;
    const rest=placed.filter(p=>p.id!==d.id);
    const nearest=(n:number,values:number[],size:number)=>values.reduce<number|undefined>(
      (v,k)=>Math.abs(k-n)<Math.min(7/size,v===undefined?1:Math.abs(v-n))?k:v,undefined);
    const gx=snap?nearest(x,[.25,.5,.75,...rest.map(p=>p.anchor.x)],w):undefined;
    const gy=snap?nearest(foot,[.8,.9,.95,...rest.map(p=>p.anchor.foot)],h):undefined;
    const item=boundProp(scene,d.id,{x:gx??x,foot:gy??foot},aspect);
    setDrag(dragging.current={...d,item,gx:gx!==undefined&&Math.abs(gx-item.x)<.002?gx:undefined,gy:gy!==undefined&&Math.abs(gy-item.foot)<.002?gy:undefined});
  }
  function finish(cancel:boolean){
    const last=dragging.current;
    dragging.current=undefined;setDrag(undefined);
    if(last?.item&&!cancel)update(replaceProp(scene,last.item));
  }
  async function commit(){
    if(busy||!dirty)return;
    saving(true);
    const {layout,selected,density,speed,timeOfDay,equipped,weather}=scene;
    try{
      const ok=await save({...settle(tank,selected),selected,layout,density,speed,timeOfDay},equipped,weather);
      if(ok)close();else fail(true);
    }catch{fail(true);}finally{saving(false);}
  }
  async function copy(){
    try{await navigator.clipboard.writeText(sceneCode(scene));setCopyState('ok');}
    catch{output.current?.select();setCopyState('select');}
  }
  function inspect(){
    try{setPlan(importPlan(raw,scene,unlocked,owned));setError(false);}
    catch{setError(true);setPlan(undefined);}
  }
  const layout=drag?.item?replaceProp(scene,drag.item).layout:scene.layout;
  const show=showHandles&&!sharing;
  const focus=sharing?undefined:chosen;
  const changes=plan?[
    ['+',plan.fish.plus.map(fishName)],['−',plan.fish.minus.map(fishName)],
    ['+',plan.items.plus.map(labels)],['−',plan.items.minus.map(labels)]
  ] as const:[];
  const lightName=(value:SceneDraft['timeOfDay'])=>lights.find(l=>l[0]===value)![en?2:1];
  const skyName=(value:WeatherMode)=>skies[value][en?1:0];
  const draftPreview={...tank,enabled:true,selected:scene.selected,layout,density:scene.density,timeOfDay:scene.timeOfDay,speed:scene.speed};
  return createPortal(<div className="wt-overlay wt-artboard">
    <div className="wt-mask" onClick={leave}/>
    <div ref={panel} role="dialog" aria-modal="true" aria-label={t('自由布景','Scene studio')} className="wt-panel wt-studio" onKeyDown={e=>{
      if((e.target as HTMLElement).tagName==='TEXTAREA'||busy||discard||dragging.current)return;
      if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();}
    }}>
      <header>
        <h2>{t('自由布景','Scene studio')}</h2>
        <div className="wt-studio-actions">
          <button disabled={!past.length||busy||discard} onClick={undo}>{t('撤销','Undo')}</button>
          <button disabled={!future.length||busy||discard} onClick={redo}>{t('重做','Redo')}</button>
          <button disabled={busy||discard} onClick={()=>shareOpen(!sharing)} aria-pressed={sharing}>{sharing?t('返回编辑','Edit'):t('分享码','Share')}</button>
          <button aria-label={t('关闭布景','Close studio')} onClick={leave}><CloseIcon/></button>
        </div>
      </header>
      <div style={shopSheetStyle} className="wt-studio-scroll wt-editor" ref={node=>{if(node)node.inert=busy||discard;}}>
        <div className="wt-studio-board">
          <section>
            <div ref={stage} className="wt-studio-water">
              <Aquarium mode="preview" variant="pixel" pure profile={data.profileId} timezone={data.timezone} preferences={draftPreview} equipped={scene.equipped} weather={scene.weather}/>
              {show&&placed.map(p=>{
                const item=drag?.item?.id===p.id?placedShopItems(scene.equipped,aspect,layout).find(a=>a.id===p.id)??p:p;
                const r=fittingRect(item,w,h),sw=Math.max(25,r.width+6),sh=Math.max(25,r.height+6);
                return <button key={p.id} className="wt-prop-handle"
                  style={{width:sw,height:sh,left:r.x+(r.width-sw)/2,top:r.y+(r.height-sh)/2}}
                  aria-label={t('移动 · ','Move · ')+labels(p.id)} aria-pressed={p.id===id}
                  onClick={()=>select(p.id)} onPointerDown={event=>start(event,p.id)}
                  onPointerMove={move} onPointerUp={e=>{if(e.pointerId===dragging.current?.pointer)finish(false);}}
                  onPointerCancel={e=>{if(e.pointerId===dragging.current?.pointer)finish(true);}}
                  onLostPointerCapture={e=>{if(e.pointerId===dragging.current?.pointer)finish(true);}}
                  onKeyDown={event=>{
                    if(dragging.current||!event.key.startsWith('Arrow'))return;
                    event.preventDefault();const d=event.shiftKey?.04:.009;
                    const x=p.anchor.x+(event.key==='ArrowLeft'?-d:event.key==='ArrowRight'?d:0);
                    const foot=p.anchor.foot+(event.key==='ArrowUp'?-d:event.key==='ArrowDown'?d:0);
                    select(p.id);update(replaceProp(scene,boundProp(scene,p.id,{x,foot},aspect)));
                  }}/>
              })}
              {drag?.gx!==undefined&&<i style={{left:drag.gx*w}} className="wt-studio-x"/>}
              {drag?.gy!==undefined&&<i style={{top:drag.gy*h}} className="wt-studio-y"/>}
              {show&&focus&&<b className="wt-studio-label">{labels(id)}</b>}
            </div>
            {!sharing&&<>
              <div className="wt-studio-tools">
                <label><input type="checkbox" checked={showHandles} onChange={e=>setHandles(e.currentTarget.checked)}/>{t('编辑标记','Handles')}</label>
                <label><input type="checkbox" checked={snap} onChange={e=>toggleSnap(e.currentTarget.checked)}/>{t('自动吸附','Snap')}</label>
                <button type="button" onClick={()=>update({...scene,layout:[]})} disabled={!scene.layout.length}>{t('恢复推荐构图','Reset placement')}</button>
              </div>
              <div className="wt-mood-list">
                {moods.map(([key,zh,eng,plate])=><button key={key} onClick={()=>update(applyTemplate(scene,key))}>
                  <img src={artUrl(waterPoster([plate]))} alt="" draggable={false}/><b>{t(zh,eng)}</b></button>)}
              </div>
              <small>{t('模板会重新排列当前陈设，并调整光照和天气。原有背景与景框保留。','Templates arrange existing pieces and change the light and weather. Your backdrop and frame stay in place.')}</small>
            </>}
            {sharing&&<div className="wt-studio-export">
              <b>{t('分享这片海','Share this scene')}</b>
              <p>{t('只包含当前预览的生物、陈设、位置、光照、天气和动效参数。不会分享你的名字、收入或工作记录。','Only species, furnishings, placement, light, weather and motion are included. Names, pay and activity stay private.')}</p>
              <textarea ref={output} aria-label={t('我的布景码','My scene code')} readOnly value={sceneCode(scene)} onFocus={e=>e.currentTarget.select()}/>
              <button type="button" className="wt-sea-action" onClick={copy}>{t('复制布景码','Copy code')}</button>
              <span role="status">{copyState==='ok'?t('已复制','Copied'):copyState==='select'?t('已选中，请手动复制','Selected. Copy manually.'):''}</span>
            </div>}
          </section>
          {sharing?<aside className="wt-studio-share">
            <strong>{t('试试朋友的布景','Try a friend’s scene')}</strong>
            <textarea placeholder={t('在这里粘贴 WT4 布景码','Paste a WT4 scene code')} aria-label={t('导入布景码','Import code')} maxLength={16384} value={raw} onChange={e=>{setRaw(e.target.value);setPlan(undefined);setError(false);}}/>
            <button type="button" onClick={inspect} disabled={!raw.trim()}>{t('查看差异','Compare')}</button>
            {error&&<p className="wt-warning" role="alert">{t('无法读取，请检查布景码是否完整，或更新鲸迹。','Check the complete code or update Whale Trail.')}</p>}
            {plan&&<>
              <div className="wt-studio-delta">
                <b>{t('展示生物','On display')}</b><span>{scene.selected.length} → {plan.draft.selected.length}　+{plan.fish.plus.length} −{plan.fish.minus.length}</span>
                <b>{t('陈设和背景','Furnishings')}</b><span>{scene.equipped.length} → {plan.draft.equipped.length}　+{plan.items.plus.length} −{plan.items.minus.length}</span>
                <b>{t('光照','Lighting')}</b><span>{lightName(scene.timeOfDay)} → {lightName(plan.draft.timeOfDay)}</span>
                <b>{t('天气','Sky')}</b><span>{skyName(scene.weather)} → {skyName(plan.draft.weather)}</span>
                <b>{t('自定义位置','Placements')}</b><span>{scene.layout.length} → {plan.draft.layout.length}{plan.adjusted.length>0&&<em>{t('调整 ','Changed ')}{plan.adjusted.length}</em>}</span>
                <b>{t('生物密度','Density')}</b><span>{scene.density} → {plan.draft.density}</span>
                <b>{t('游动速度','Speed')}</b><span>{scene.speed}× → {plan.draft.speed}×</span>
              </div>
              {(plan.adjusted.length>0||changes.some(([,list])=>list.length>0))&&<details className="wt-studio-missing">
                <summary>{t('查看布景变化清单','Show changes')}</summary>
                {plan.adjusted.length>0&&<p><b>{t('位置或造型调整','Placement or style changed')} · {plan.adjusted.length}</b><small>{plan.adjusted.map(labels).join(' · ')}</small></p>}
                {changes.map(([sign,list],idx)=>list.length?<p key={idx}><b>{sign} {idx<2?t('生物','Species'):t('陈设','Furnishings')}</b><small>{list.join(' · ')}</small></p>:null)}
              </details>}
              <small>{t('只载入已拥有的内容，未包含的陈设会收起。保存后首次展示的鱼会自动安家。','Only owned content is loaded. Other decorations are put away. First-time displays settle when you save.')}</small>
              {!!(plan.missingFish.length+plan.missingGoods.length)&&<details className="wt-studio-missing wt-studio-shortfall">
                <summary>{t('未拥有 · 查看获取方式','Missing · How to get')} ({plan.missingFish.length+plan.missingGoods.length})</summary>
                {CHAPTERS.map((chapter,i)=>{
                  const fish=chapter.rewards.filter(f=>plan.missingFish.includes(f));
                  return fish.length?<p key={chapter.id}>{fish.map(fishName).join(' · ')}<small>{en?'Ch. '+(i+1)+' · '+chapter.days+' days, '+chapter.dialogues+' rounds':'第 '+(i+1)+' 章 · '+chapter.days+' 天，'+chapter.dialogues+' 轮'}</small></p>:null;
                })}
                {plan.missingGoods.map(item=>{
                  const g=goods.get(item)!;
                  const badge=g.badgeId&&badgeById.get(g.badgeId);
                  return <p key={item}>{labels(item)}<small>{t('海洋商店 · ','Ocean shop · ')}{g.price.toLocaleString('en-US')}{t(' 金币',' coins')}
                    {badge&&' + '+badgeName(badge,en)}{g.category==='yearly'&&' · '+g.startsOn+' – '+g.endsOn}</small></p>;
                })}
              </details>}
              {sameScene(scene,plan.draft)?<p role="status">{t('已拥有的内容与当前布景一致。','Owned items match this scene.')}</p>:<button className="wt-sea-action" type="button" onClick={()=>{update(plan.draft);shareOpen(false);setInventory(false);setHandles(false);}}>{t('载入预览','Load preview')}</button>}
            </>}
          </aside>:<aside className="wt-studio-side">
            <div className="wt-studio-switch">
              <button aria-pressed={!inventory} onClick={()=>setInventory(false)}>{t('已布置','Placed')} · {placed.length}</button>
              <button aria-pressed={inventory} onClick={()=>setInventory(true)}>{t('我的仓库','Inventory')} · {available.length}</button>
            </div>
            {inventory?<section>
              <small>{t('点击收放，放入新陈设会替换同一位置的旧陈设。','Click to place or remove. A new piece replaces the one in its slot.')}</small>
              {!available.length&&<p>{t('先去海洋商店挑一件陈设吧。','Visit the ocean shop to pick your first piece.')}</p>}
              <div className="wt-studio-stock">
                {available.map(item=><button key={item.id} title={labels(item.id)} aria-pressed={scene.equipped.includes(item.id)} onClick={()=>{
                  const {trial}=tryPlacement(scene.equipped,item);
                  update({...scene,equipped:trial,layout:scene.layout.filter(v=>trial.includes(v.id))});
                  select(item.id);
                }}><span><ShopPortrait id={item.id}/></span><b>{labels(item.id)}</b></button>)}
              </div>
            </section>:<>
              {pick?<section className="wt-studio-item">
                <select aria-label={t('选择陈设','Select decoration')} value={id} onChange={e=>{select(e.target.value);setHandles(true);}}>
                  {placed.map(p=><option key={p.id} value={p.id}>{labels(p.id)}</option>)}
                </select>
                <small>{t('直接拖动陈设或用方向键微调。会自动贴合沙床与礁台。','Drag a piece or use arrow keys to nudge it. Placement follows the sand and rock shelves.')}</small>
                <div className="wt-studio-switch">
                  {layers.map(([value,zh,eng])=><button aria-pressed={pick.layer===value} key={value} onClick={()=>change({layer:value})}>{t(zh,eng)}</button>)}
                </div>
                <div className="wt-studio-zoom">
                  <button aria-label={t('缩小','Smaller')} disabled={pick.scale<=.65} onClick={()=>change({scale:pick.scale-.05})}>−</button>
                  <b>{Math.round(pick.scale*100)}%</b>
                  <button aria-label={t('放大','Larger')} disabled={pick.scale>=1.55} onClick={()=>change({scale:pick.scale+.05})}>+</button>
                  <button aria-pressed={pick.flip} onClick={()=>change({flip:!pick.flip})}>{t('翻转','Flip')}</button>
                </div>
                <div className="wt-studio-tools">
                  <button onClick={()=>update({...scene,layout:scene.layout.filter(p=>p.id!==id)})} disabled={!scene.layout.some(p=>p.id===id)}>{t('单件复位','Reset piece')}</button>
                  <button onClick={()=>update({...scene,layout:scene.layout.filter(p=>p.id!==id),equipped:scene.equipped.filter(key=>key!==id)})}>{t('收起陈设','Put away')}</button>
                </div>
              </section>:<section>
                <p>{t('从仓库放入一件陈设，就能在画面里直接拖动它。也可以先试试下面的三套光影模板。','Place a decoration from your inventory to move it, or try a lighting template.')}</p>
                <button onClick={()=>setInventory(true)}>{t('打开仓库','Open inventory')}</button>
              </section>}
              <section className="wt-studio-light">
                <label>{t('光照','Light')}<select value={scene.timeOfDay} onChange={e=>update({...scene,timeOfDay:e.target.value as TimeOfDay})}>
                  {lights.map(([key,zh,eng])=><option key={key} value={key}>{t(zh,eng)}</option>)}
                </select></label>
                <label>{t('天气','Sky')}<select value={scene.weather} onChange={e=>update({...scene,weather:e.target.value as WeatherMode})}>
                  {Object.entries(skies).map(([value,names])=><option key={value} value={value}>{names[en?1:0]}</option>)}
                </select></label>
              </section>
            </>}
          </aside>}
        </div>
      </div>
      <div className="wt-studio-footer">
        {discard?<><span role="alert">{t('放弃未保存的布景修改？','Discard unsaved changes?')}</span>
          <button key="keep" autoFocus onClick={()=>askDiscard(false)}>{t('继续编辑','Keep editing')}</button><button onClick={close}>{t('放弃修改','Discard')}</button></>:<>
          <span role="status">{failed?t('保存失败，请重试。','Could not save. Try again.'):dirty?t('仅预览，保存后应用到我的鱼缸。','Preview only until you save.'):t('正在查看我的鱼缸','Viewing your tank')}</span>
          <button type="button" onClick={leave}>{t('取消','Cancel')}</button>
          <button type="button" disabled={!dirty||busy} onClick={commit}>{busy?t('保存中…','Saving…'):t('应用到我的鱼缸','Apply to my tank')}</button>
        </>}
      </div>
    </div>
  </div>,document.body);
}
