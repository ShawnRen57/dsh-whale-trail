import {useMemo,useState,useSyncExternalStore} from 'react';
import type {CollectionView} from '../collection.ts';
import {species} from './habitat.ts';
import {journalDay} from './journal.ts';
import {DecorPortrait} from './DecorPortrait.tsx';
import {
  befriend,friendKey,friendLimit,friendship,nameLimit,nickname,readFriends,stages,
  type DialogueDays,type FishFriend
} from './fish-friends.ts';

const change='whale-trail:fish-friends';
function subscribe(fn:()=>void) {
  window.addEventListener(change,fn);
  window.addEventListener('storage',fn);
  return ()=>{window.removeEventListener(change,fn);window.removeEventListener('storage',fn);};
}
function stored(key:string) {
  try{return key?window.localStorage.getItem(key)??'':'';}
  catch{return '';}
}
export function useFishBook(collection:CollectionView,en:boolean,profile?:string,zone?:string,days?:DialogueDays){
  const key=profile?friendKey(profile):'';
  const raw=useSyncExternalStore(subscribe,()=>stored(key),()=>'');
  const allowed=useMemo(()=>{
    const open=new Set(collection.unlockedDecor);
    return new Set(collection.chapters.flatMap(c=>c.unlocked?c.rewards:[]).filter(id=>open.has(id)&&species.has(id)));
  },[collection]);
  const friends=useMemo(()=>readFriends(raw,allowed),[raw,allowed]);
  if(!key||!zone||!days||!allowed.size)return;
  const t=(zh:string,english:string)=>en?english:zh;
  const today=()=>journalDay(Date.now(),zone);
  function save(id:string,input:string|null) {
    const next=input===null?friends.filter(f=>f.id!==id):befriend(friends,allowed,id,input,today(),days!);
    if(!next||raw!==stored(key))return false;
    try{
      if(next.length)window.localStorage.setItem(key,JSON.stringify(next));
      else window.localStorage.removeItem(key);
      window.dispatchEvent(new window.Event(change));
      return true;
    }catch{return false;}
  }
  return {today,t,friends,days,save,allowed};
}
type Book=NonNullable<ReturnType<typeof useFishBook>>;
type Picker={book:Book;name:(id:string)=>string;open:string;pick:(id:string)=>void};

export function FriendShelf({book,name,open,pick}:Picker){
  const {t,friends}=book;
  return <section className="wt-friends" aria-label={t('特别伙伴','Sea friends')}>
    <div className="wt-friend-strip">
      <strong>{t('特别伙伴','Sea friends')} <small>{friends.length} / {friendLimit}</small></strong>
      {!friends.length?<span>{t('点开已解锁的生物，给它取个名字，记下你们一起走过的日子。','Select an unlocked species to name it and start your story together.')}</span>:
        friends.map(f=><button key={f.id} type="button" aria-expanded={open===f.id} onClick={()=>pick(open===f.id?'':f.id)}>
          <DecorPortrait id={f.id}/><bdi>{f.nickname||name(f.id)}</bdi>
        </button>)}
    </div>
    {friends.some(f=>f.id===open)&&<FriendEntry key={open} book={book} id={open} speciesName={name(open)}/>}
  </section>;
}

// This miniature is only drawn in the private field guide. Its four reef scenes
// gain coral branches, stars and a moon as more conversation days are recorded.
function TidePool({id,level}:{id:string;level:number}){
  return <div className="wt-friend-pool" aria-hidden="true" data-stage={level}>
    <svg viewBox="0 0 120 80" preserveAspectRatio="none" shapeRendering="crispEdges">
      <path fill="#bbefff" opacity=".16" d="M3 0h12L6 40H0V12zm20 0h4L9 61zm52 0h21L57 52z"/>
      <path fill="#fff6c8" d="M0 0h10v2H0zm18 2h11v2H18zm22-2h26v2H40zm47 3h7v2h-7zm16 0h16v1h-16z"/>
      <path fill="#95f9ee" opacity=".8" d="M12 31h2v2h-2zm5-4h2v3h-2zm-2-5h1v1h-1zm90 15h3v2h-3zm4-3h1v1h-1z"/>
      <path fill="#135061" d="M0 51h6v7h8v5h12v5h15v2h35v-3h19v-5h8v-6h8v-5h9v29H0z"/>
      <path fill="#083650" d="M0 61h16v6h7v5h24v3h23v-2h9v-2h21v-5h12v-4h8v18H0z"/>
      <path fill="#73ddba" d="M4 64V51h-3v-8h3v5h3v6h3v-6h3v9h-3v4H7v3zm89 7h3v-7h4v-3h-4v-6h-3z"/>
      <path fill="#ebb474" d="M26 70h6v2h-6zm10 2h3v1h-3zm45-3h7v2h-7z"/>
      {level>=1&&<path fill="#ff9588" d="M106 66v-8h-5v-8h3v4h2V44h3v7h4v-6h3v9h-4v4h-3v8zm-89 1v-4h-3v-4h3v-4h3v6h2v-3h2v6h-4v3z"/>}
      {level>=2&&<path fill="#ffdf86" d="M7 13h3v-3h2v3h3v2h-3v3h-2v-3H7zm88 4h3v-3h2v3h3v2h-3v3h-2v-3h-3zM30 6h2v2h-2zm46 5h2v2h-2zm34 14h2v2h-2z"/>}
      {level>=3&&<path fill="#fff7c2" d="M103 6h5v2h-3v6h3v2h5v-2h2v3h-2v2h-9v-2h-3v-2h-2V9h2V7h2z"/>}
    </svg>
    <DecorPortrait id={id}/>
  </div>;
}

function FriendStory({book,friend,speciesName}:{book:Book;friend:FishFriend;speciesName:string}){
  const {t,days,today}=book;
  const {age,active,rounds,level,peak,most,first}=friendship(friend,today(),days);
  const next=stages[level+1];
  const phrase=t(['初见','熟悉','默契','知己'][level],['Hello','Familiar tides','In sync','Kindred spirits'][level]);
  const note=!first?t('我在这里等你。下一轮对话，会是我们一起写下的第一笔。','I’ll be here. Your next round will be our first together.'):
    active===1?t(first+'，我们记下了相遇后的第一轮对话。','Our first recorded round together was on '+first+'.'):
    most===1?t('从 '+first+' 起，'+active+' 轮对话，散落在 '+active+' 个不同的日子。','One round on every day we talked, starting on '+first+'.'):
    t('最热闹的是 '+peak+'，那天我们记下了 '+most+' 轮对话。','Our busiest day was '+peak+' with '+most+' recorded rounds.');
  return <div className="wt-friend-story">
    <TidePool id={friend.id} level={level}/>
    <div>
      <div className="wt-friend-title"><bdi>{friend.nickname||speciesName}</bdi>{friend.nickname&&<small>{speciesName}</small>}<em>{phrase}</em></div>
      <p>{t('初遇 ','Met ')}<time dateTime={friend.since}>{friend.since}</time>
        {age>0&&<> · {t('同行第 '+age+' 天','Day '+age+' together')}</>}</p>
      <strong>{t('见证 '+rounds.toLocaleString()+' 轮完整对话',rounds.toLocaleString()+' complete rounds')}</strong>
      <p>{note}</p>
      <div className="wt-friend-growth">
        <span aria-hidden="true">{stages.map((n,i)=><i key={n} data-lit={i<=level}/>)}</span>
        {next?t('有对话的日子 '+active+' / '+next+' 天',active+' / '+next+' days with conversations'):t('已有 '+active+' 天留下对话',active+' days with conversations')}
      </div>
    </div>
  </div>;
}

export function FriendEntry({book,id,speciesName}:{book:Book;id:string;speciesName:string}){
  const {friends,save,t}=book;
  const friend=friends.find(f=>f.id===id);
  const [mode,setMode]=useState<'view'|'edit'|'remove'>('view');
  const [draft,setDraft]=useState('');
  const [failed,setFailed]=useState(false);
  const full=!friend&&friends.length>=friendLimit;
  function submit(value:string|null){
    const ok=save(id,value);
    setFailed(!ok);
    if(ok)setMode('view');
  }
  const cancel=()=>{setFailed(false);setMode('view');};
  const edit=()=>{setDraft(friend?.nickname??'');setMode('edit');};
  return <div className="wt-friend-entry">
    {friend&&<FriendStory friend={friend} book={book} speciesName={speciesName}/>}
    {full?<small>{t('已有三位特别伙伴。可在图鉴上方管理。','You have three friends. Manage them above the guide.')}</small>:
    mode==='edit'?<form onSubmit={e=>{e.preventDefault();if(nickname(draft)!==undefined)submit(draft);}}>
      <label>{t('昵称','Nickname')} <input type="text" value={draft} maxLength={nameLimit*2} autoComplete="off" spellCheck={false} placeholder={speciesName} onChange={e=>setDraft(e.target.value)}/></label>
      <button type="submit" disabled={nickname(draft)===undefined} className="wt-sea-action">{friend?t('保存','Save'):t('开始同行','Start together')}</button>
      <button type="button" onClick={cancel}>{t('取消','Cancel')}</button>
      <small>{nickname(draft)===undefined?t('请使用最多 16 个可见字符。','Use up to 16 visible characters.'):t('可留空。昵称和陪伴记录仅保存在本机，不会随布景、备份或年度报告分享。','Optional. Names and records stay on this device, outside shared scenes, backups and annual reports.')}</small>
    </form>:mode==='remove'&&friend?<div className="wt-friend-actions">
      <small>{t('结束同行会清除昵称和这段陪伴记录，保留生物及鱼缸布置。','Ending this journey clears its nickname and record. The animal and tank stay yours.')}</small>
      <button type="button" onClick={cancel}>{t('取消','Cancel')}</button>
      <button type="button" onClick={()=>submit(null)}>{t('确认结束同行','Confirm removal')}</button>
    </div>:<div className="wt-friend-actions">
      <button type="button" onClick={edit}>{friend?t('改昵称','Rename'):t('设为特别伙伴','Befriend')}</button>
      {friend&&<><button type="button" onClick={()=>setMode('remove')}>{t('结束同行','End journey')}</button>
        <small>{t('结伴后，满 3、7、30 个对话日，画像和缸里的星光会变。试试点它身边的水。','Portraits and sparkles change after 3, 7 and 30 days of conversations. Tap the water nearby.')}</small></>}
    </div>}
    {failed&&<small role="alert">{t('未能保存，请检查本机存储并重试。','Could not save. Check local storage and retry.')}</small>}
  </div>;
}
