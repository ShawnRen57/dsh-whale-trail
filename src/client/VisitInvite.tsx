import {useMemo,useState,useLayoutEffect,useRef,type RefObject} from 'react';
import {visitUrl} from '../visit.ts';
import {tankLight} from '../pixel/tides.ts';
import {resolveWeather} from '../pixel/weather.ts';
import {useSeaSettings} from './sea-settings.ts';
import {usePartner} from './partner-store.ts';
import {useVoyageLook} from './voyage-store.ts';
import {festivalToday} from './seasons.ts';
import {sceneCode,type SceneDraft} from './scene-code.ts';
import {drawQR,saveVisitCard,visitQR} from './visit-card.ts';

type Props={scene:SceneDraft;profile?:string;timezone?:string;english:boolean;stage:RefObject<HTMLDivElement>};

export function VisitInvite({scene,profile,timezone,english:en,stage}:Props){
  const t=(zh:string,eng:string)=>en?eng:zh;
  const populated=scene.selected.length>0;
  const [sea]=useSeaSettings(profile);
  const {prefs,active}=usePartner(profile);
  const {rarities,abyss}=useVoyageLook(profile);
  const [friends,setFriends]=useState(()=>!sea.pure&&!active);
  const [now]=useState(()=>new Date());
  const [status,say]=useState('');
  const link=useRef<HTMLTextAreaElement>(null),old=useRef<HTMLTextAreaElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const {outfit,coat,collar,toy}=prefs;
  const url=useMemo(()=>{
    const timeOfDay=tankLight(scene.timeOfDay,now).period;
    const weather=resolveWeather(scene.weather,now,timeOfDay);
    const forms=[...rarities].filter(id=>scene.selected.some(f=>f.endsWith('-'+id)));
    try{
      return visitUrl({scene:{...scene,timeOfDay,weather},look:friends?{outfit,coat,collar,toy}:undefined,
        forms:forms.length?forms:undefined,abyss:abyss||undefined,
        festival:sea.seasonal?festivalToday(timezone,now):undefined},en);
    }catch{return '';}
  },[scene,friends,now,rarities,abyss,outfit,coat,collar,toy,sea.seasonal,timezone,en]);
  const matrix=useMemo(()=>{try{return url?visitQR(url):null;}catch{return null;}},[url]);
  useLayoutEffect(()=>{
    say('');
    const el=canvas.current;
    if(!matrix||!el)return;
    el.width=el.height=(matrix.getModuleCount()+8)*4;
    const c=el.getContext('2d');
    if(c)drawQR(c,matrix,0,0,el.width);
  },[matrix]);
  async function copy(legacy=false){
    const field=legacy?old.current:link.current;
    if(!field)return;
    try{await navigator.clipboard.writeText(field.value);
      say(legacy?t('布景码已复制','Code copied'):t('链接已复制，发给朋友吧','Link copied'));}
    catch{field.focus();field.select();say(t('已选中，请手动复制','Selected. Copy manually.'));}
  }
  async function invite(){
    if(!matrix||!stage.current)return;
    try{await saveVisitCard(stage.current,matrix,en,scene.selected.length,scene.equipped.length);
      say(t('水景入场券已生成','Invitation ready'));}
    catch{say(t('水景还没准备好，请稍后重试或复制链接','Try again in a moment or copy the link.'));}
  }
  return <div className="wt-studio-export">
    <div className="wt-visit-pass">
      {matrix&&<canvas ref={canvas} role="img" aria-label={t('水族馆访问二维码','Aquarium QR code')} className="wt-visit-qr"/>}
      <div>
        <b>{url?(populated?t('扫码或打开链接，来我这里喂鱼','Scan or open the link to feed the fish'):t('扫码或打开链接，看看这片海','Scan or open the link to visit')):t('当前布景暂不能生成链接，请使用布景码','Link unavailable. Use the scene code below.')}</b>
        {url&&<>
          <p>{t('朋友用浏览器就能逛，无需安装或登录。','Friends can visit in a browser without signing in or installing anything.')}</p>
          <label><input className="wt-visit-friends" type="checkbox" checked={friends} onChange={e=>setFriends(e.target.checked)}/>{t('带上鲸鱼娘和小猫','Include my companions')}</label>
          <textarea ref={link} className="wt-visit-link" readOnly aria-label={t('水族馆分享链接','Aquarium link')} value={url} onFocus={e=>e.currentTarget.select()}/>
          <div className="wt-visit-actions">
            <button type="button" className="wt-sea-action wt-visit-copy" onClick={()=>copy()}>{t('复制链接','Copy link')}</button>
            {matrix&&<button type="button" onClick={invite}>{t('保存入场券','Save invitation')}</button>}
            <a href={url} target="_blank" rel="noopener noreferrer">{t('访客视角 ↗','Visit ↗')}</a>
          </div>
        </>}
      </div>
    </div>
    <span role="status">{status}</span>
    <p>{t('链接保存此刻的布景。任何人拿到后都可查看和转发，无法远程撤回。只含水景和所选装扮，不含账号、会话、收入或工作记录。','Anyone with the link can view or forward this snapshot. It cannot be revoked. Only the scene and optional looks travel. No accounts, chats, pay or work records.')}</p>
    <details><summary>{t('给旧版鲸迹复制 WT4 布景码','WT4 code for earlier versions')}</summary>
      <textarea ref={old} aria-label={t('我的布景码','My scene code')} readOnly value={sceneCode(scene)} onFocus={e=>e.currentTarget.select()}/>
      <button type="button" onClick={()=>copy(true)}>{t('复制布景码','Copy code')}</button>
    </details>
  </div>;
}
