import type {WeatherMode} from '../pixel/weather.ts';
import {useState} from 'react';
import {SHOP_ITEMS} from '../shop-catalog.ts';
import {type Settings, saveScene,loadScene,sceneMatches} from './habitat.ts';
import {ShopPortrait,shopSheetStyle} from './ShopPortrait.tsx';
import {waterPoster} from '../pixel/shop-setting.ts';
import {artUrl} from './art-url.ts';

const backgrounds=SHOP_ITEMS.filter(item=>item.slot==='waters');

export function HabitatScenes({tank,equipped,english,save,weather,onWeather}:{
  weather?:WeatherMode;onWeather?:(sky:WeatherMode)=>void;
  tank:Settings; equipped:readonly string[]; english:boolean;
  save:(patch:Partial<Settings>,equipped?:string[])=>Promise<boolean>;
}) {
  const [name,setName]=useState('');
  const [action,setAction]=useState<{id:string;type:'delete'|'replace'}>();
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  const t=(cn:string,en:string)=>english?en:cn;
  const scenes=tank.presets??[];
  const limit=5;
  const duplicate=scenes.some(s=>s.name===name.trim());
  async function commit(changes:Partial<Settings>,message:string,items?:string[],sky?:WeatherMode) {
    if(busy)return;
    setBusy(true);setNotice('');
    const ok=await save(changes,items);
    if(ok){if(sky)onWeather?.(sky);setNotice(message);setAction(undefined);setName('');}
    setBusy(false);
  }
  return <div className="wt-scenes" style={shopSheetStyle}>
    <p>{t('保存鱼群、陈设位置、光照、天气和动效。切换布景不影响安家与产币。','Save fish, placement, light, weather and movement. Changing scenes preserves residents and income.')}</p>
    <form onSubmit={event=>{
      event.preventDefault();
      if(!name.trim()||duplicate||scenes.length>=limit)return;
      const scene=saveScene(tank,equipped,name,'scene-'+Date.now().toString(36),weather);
      void commit({presets:[...scenes,scene]},t('已存为「','Saved “')+scene.name+t('」','”'));
    }}>
      <input type="text" maxLength={32} value={name} aria-label={t('布景名称','Scene name')} disabled={scenes.length>=limit||busy}
        placeholder={scenes.length>=limit?t('已满，可更新或删除布景','Full · replace or delete a scene'):t('给这片海起个名字','Name your scene')}
        onChange={event=>setName(event.target.value)}/>
      <button className="wt-sea-action" type="submit" disabled={busy||duplicate||!name.trim()||scenes.length>=limit}>{t('保存当前布景','Save scene')}</button>
      <small>{scenes.length} / {limit}</small>
    </form>
    <div role="status">{duplicate?t('这个名字已使用，请换一个。','Choose a different scene name.'):notice}</div>
    {scenes.map(scene=>{
      const backdrop=backgrounds.find(b=>scene.equipped.includes(b.id));
      const isActive=action?.id===scene.id;
      const matches=sceneMatches(tank,equipped,scene,weather);
      return <div key={scene.id} className="wt-scene">
        <div className="wt-scene-thumb">{backdrop?<ShopPortrait id={backdrop.id}/>:<img alt="" src={artUrl(waterPoster([]))}/>}</div>
        <div><strong>{scene.name}</strong><small>
          {backdrop?english?backdrop.enName:backdrop.name:t('基础浅湾','Shallows')} · {scene.selected.length}{t(' 种生物',' species')} · {scene.equipped.length}{t(' 件陈设',' items')}
        </small></div>
        <div className="wt-scene-buttons">
          {isActive?<><button type="button" disabled={busy} onClick={()=>setAction(undefined)}>{t('取消','Cancel')}</button>
            <button type="button" disabled={busy} onClick={()=>void (action.type==='delete'?
              commit({presets:scenes.filter(s=>s!==scene)},t('布景已删除','Scene deleted')):
              commit({presets:scenes.map(s=>s===scene?saveScene(tank,equipped,s.name,s.id,weather):s)},t('布景已更新','Scene updated')))}>
              {action.type==='delete'?t('确认删除','Delete scene'):t('用当前布景覆盖','Overwrite with current')}
            </button></>:<>
            <button type="button" disabled={busy} onClick={()=>setAction({id:scene.id,type:'delete'})}>{t('删除','Delete')}</button>
            <button type="button" disabled={busy} onClick={()=>setAction({id:scene.id,type:'replace'})}>{t('更新','Update')}</button>
            <button type="button" disabled={busy||matches} className="wt-sea-action" onClick={()=>void commit(loadScene(tank,scene),t('已切换到「','Switched to “')+scene.name+t('」','”'),scene.equipped,scene.weather)}>{matches?t('当前','Current'):t('切换','Apply')}</button>
          </>}
        </div>
      </div>;
    })}
  </div>;
}
