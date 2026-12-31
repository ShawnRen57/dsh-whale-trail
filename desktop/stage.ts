import {setDaily,cueDaily} from '../src/panorama/companion.ts';
import {portLabel,type PortSignal} from '../src/port.ts';
import {motions,dailyDefault} from '../src/daily.ts';
import {pixelCompanionPainter,pixelCompanionSheet,pixelKittenSheet,pixelPersonaSheet} from '../src/pixel/companion-art.ts';
import {createCompanion,advanceCompanion,reactCompanion,sendCompanion} from '../src/panorama/companion.ts';
import {visitKeeper,leaveArms} from '../src/panorama/kitten.ts';
import type {Accessory} from '../src/partner.ts';
import {isPersonaOutfit} from '../src/partner-catalog.ts';

const element=<T extends HTMLElement>(id:string)=>document.getElementById(id) as T;
const keeper=element<HTMLButtonElement>('keeper'), cat=element<HTMLCanvasElement>('cat');
const figure=keeper.firstElementChild as HTMLCanvasElement;
const bubble=element('bubble'), words=element('words'), buttons=element('buttons');
const native=(window as any).webkit?.messageHandlers?.whale;
const post=(type:string,kind?:string)=>native?.postMessage(kind?{type,kind}:{type});
const already=new Set<string>();
function record(kind:string){
  if(already.has(kind)||hidden)return;
  already.add(kind);post('life',kind);
}
const sprite=new Image(),kitten=new Image(),persona=new Image();
const paint=pixelCompanionPainter(keeper,()=>sprite,()=>kitten,()=>persona.naturalWidth?persona:undefined);
let outfit:Accessory|undefined;
let hidden=false,reduced=false,english=false,ready=false,pass=false;
let lastHit='',raf=0,previous=0,expiry=0,started=0;
const s=createCompanion(innerWidth,innerHeight*2,Date.now()>>>0,true),k=s.kitten!;
setDaily(s,dailyDefault);
let signal:PortSignal|undefined,waiting:number|undefined;
const handoff=element('handoff');
const media=matchMedia('(prefers-reduced-motion: reduce)');
let preferStill=false;
const text=(zh:string,en:string)=>english?en:zh;
function describeKeeper(){
  const name=text('鲸鱼娘','Whale companion');
  const status=signal&&!hidden?portLabel(signal,english,waiting):'';
  handoff.hidden=!signal||!['approval','done'].includes(reminder??'');
  handoff.textContent=text('查看','View');
  keeper.title=status;
  keeper.setAttribute('aria-label',status?name+' · '+status:name);
}
const alerts:Record<string,[string,string]>={
  test:['听得到吗？这是一条试提醒。','Your reminders are ready.'],
  focus:['专注时间到，歇一会儿吧。','Time for a short break.'],
  offwork:['还有十分钟下班，记得收尾。','Ten minutes to wrap up.'],
  done:['这一轮回复完成了。','The reply is ready.'],
  approval:['有一项操作等你确认。','An action needs your approval.']
};
const hello=[['今天也一起出航吧！','Ready to set sail?'],['我在，慢慢来。','I’m here. Take your time.'],['小家伙又想玩了。','Someone wants to play.']];
let line=0;
let reminder:string|undefined;
function dismiss(){
  clearTimeout(expiry);reminder=undefined;bubble.hidden=true;hits();
}
function talk(label:string,notice?:string){
  // A greeting or a tap on the kitten must not displace an actionable reminder.
  if(!notice&&reminder)return;
  reminder=notice;
  words.textContent=label;buttons.hidden=!notice||pass;bubble.hidden=false;
  describeKeeper();
  element('later').textContent=text('5 分钟后','In 5 min');
  element('mute').textContent=text('今日静音','Mute today');
  element('dismiss').textContent=text('知道了','Got it');
  clearTimeout(expiry);
  expiry=window.setTimeout(dismiss,notice?9400:2900);
  hits();
}
for(const [id,kind] of [['later','snooze'],['mute','mute'],['dismiss','']]){
  element(id).onclick=()=>{if(kind)post('command',kind);dismiss();};
}
function act(kind:string){
  cueDaily(s,undefined);
  if(kind==='cuddle'){
    s.action='idle';s.vx=0;s.targetX=s.x;s.nextIdle=s.clock+6000;
    if(reduced){k.phase='held';k.elapsed=1400;k.lift=.477;}else visitKeeper(k);
    talk(text('来，抱一下。','Come here, kitten.'));
  }else if(kind==='play'){
    leaveArms(s,k);
    k.playAt=k.age;k.nextVisit=k.age+5600;
    sendCompanion(s,innerWidth*(s.x/s.width>.5?.29:.71),'walk');
    talk(text('跟上啦，小尾巴！','Catch me if you can!'));
  }else{
    reactCompanion(s);record('react');talk(text(...hello[line++%hello.length] as [string,string]));
  }
  draw(0);
}
handoff.onclick=()=>{if(signal&&!hidden&&!pass){post('command',reminder==='approval'&&signal.state==='approval'?'handoff':'review');dismiss();}};
keeper.onclick=()=>{
  if(signal&&signal.state!=='idle'&&!hidden&&!pass)post('command','handoff');
  else act(k.phase==='held'?'play':'wave');
};
cat.onclick=()=>act(k.phase==='play'?'cuddle':'play');

// Derive narrow horizontal hit bands once per atlas pose. A transparent margin never
// becomes a 400px-wide invisible panel over the user's editor.
const cache=new Map<string,number[][]>();
const mask=document.createElement('canvas');mask.width=32;
const brush=mask.getContext('2d',{willReadFrequently:true})!;
function silhouette(canvas:HTMLCanvasElement,key:string,rows:number){
  if(canvas.hidden||!canvas.width||!canvas.height)return [];
  const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return [];
  let bands=cache.get(key);
  if(!bands){
    mask.height=rows;brush.drawImage(canvas,0,0,32,rows);
    const pixels=brush.getImageData(0,0,32,rows).data;bands=[];
    for(let y=0;y<rows;y++){
      let a=32,b=-1;
      for(let x=0;x<32;x++)if(pixels[(y*32+x)*4+3]>32){a=Math.min(x,a);b=x;}
      if(b>=a)bands.push([a/32,y/rows,(b-a+1)/32,1/rows]);
    }
    if(cache.size>128)cache.clear();
    cache.set(key,bands);
  }
  return bands.map(([x,y,w,h])=>[r.left+x*r.width,r.top+y*r.height,w*r.width,h*r.height].map(v=>Math.round(v*10)/10));
}
function hits(){
  if(!native||!ready||hidden||pass)return;
  const rects=[...silhouette(figure,[outfit,keeper.dataset.keeperPose,keeper.dataset.frame,s.facing,k.side,s.daily?.motion,s.daily?.coat,s.daily?.collar,
    signal?.state,keeper.dataset.signalSide,Math.min(3,signal?.count??0)].join(':'),20),
    ...silhouette(cat,'cat:'+outfit+k.phase+k.facing+cat.dataset.kittenPose+cat.dataset.frame+s.daily?.motion+s.daily?.toy,8)];
  if(!bubble.hidden&&!buttons.hidden){const r=bubble.getBoundingClientRect();rects.push([r.left,r.top,r.width,r.height]);}
  const key=JSON.stringify(rects);
  if(lastHit!==key){lastHit=key;native.postMessage({type:'hit',rects});}
}
function draw(dt:number){
  if(!ready||hidden)return;
  if(signal?.state==='approval'&&s.daily?.motion!=='signal')cueDaily(s,'signal');
  advanceCompanion(s,dt,innerWidth,innerHeight*1.94,reduced);
  s.footY=innerHeight-9;
  paint(s,outfit,undefined,signal,reduced);
  if(['held','play','follow'].includes(k.phase))record(k.phase);
  bubble.style.setProperty('--pointer',Math.min(innerWidth*.79,Math.max(innerWidth*.21,s.x))-innerWidth/2+'px');
  hits();
}
function frame(now:number){
  if(hidden||reduced||!ready)return;
  const dt=now-previous;
  const moving=s.action!=='idle'||k.phase!=='sit'&&k.phase!=='held';
  if(dt>=(moving?16:48)){draw(Math.min(90,dt));previous=now;}
  raf=requestAnimationFrame(frame);
}
function sync(){
  cancelAnimationFrame(raf);lastHit='';previous=performance.now();
  reduced=preferStill||media.matches;
  // In still mode the introductory wave would otherwise hide a keeper's
  // signature prop forever. Explicit wave and cuddle commands still work.
  if(reduced&&outfit&&isPersonaOutfit(outfit)&&!s.daily?.motion){
    s.action='idle';s.actionMs=0;s.targetX=s.x;s.vx=0;
  }
  draw(0);
  if(ready&&!hidden&&!reduced)raf=requestAnimationFrame(frame);
}
window.addEventListener('resize',sync);media.addEventListener('change',sync);
(window as any).whaleReceive=(p:any)=>{
  if(p.type==='config'){
    if(p.daily)setDaily(s,p.daily);
    if(hidden&&!p.hidden&&s.daily&&s.daily.days>=7)cueDaily(s,'welcome');
    english=!!p.english;pass=!!p.passthrough;hidden=!!p.hidden;
    preferStill=!!p.reduced;outfit=p.outfit==='base'?undefined:p.outfit;
    if(hidden)dismiss();
    else if(reminder)buttons.hidden=pass;
    describeKeeper();sync();
  }else if(p.type==='daily'&&motions.includes(p.kind)&&ready&&!hidden){
    cueDaily(s,p.kind);draw(0);
  }else if(p.type==='port'){
    if(reminder==='approval'&&signal?.state==='approval'&&p.port&&p.port.state!=='approval')dismiss();
    signal=p.port??undefined;waiting=p.waiting;
    if(reminder==='approval'&&signal?.state==='approval'&&waiting)words.textContent=portLabel(signal,english,waiting);
    describeKeeper();
    if(signal?.state!=='approval'&&s.daily?.motion==='signal')cueDaily(s,undefined);
    draw(0);
  }else if(p.type==='act'&&ready&&!hidden)act(p.kind);
  else if(p.type==='notice'&&alerts[p.kind]&&ready&&!hidden){
    if(p.kind!=='approval'||!signal)reactCompanion(s);
    let label=text(...alerts[p.kind]);
    if(p.kind==='approval'&&signal?.state==='approval'&&waiting)label=portLabel(signal,english,waiting);
    if(p.kind==='done'&&(p.failed||p.done))label=[
      p.done&&text(p.done+' 轮完成',p.done+' completed'),
      p.failed&&text(p.failed+' 轮未完成',p.failed+' incomplete')
    ].filter(Boolean).join(' · ');
    talk(label,p.kind==='test'?undefined:p.kind);draw(0);
  }
};
sprite.src=pixelCompanionSheet;kitten.src=pixelKittenSheet;persona.src=pixelPersonaSheet;
Promise.all([sprite.decode(),kitten.decode(),persona.decode().catch(()=>undefined)]).then(()=>{
  s.x=s.targetX=innerWidth*.63;k.x=.41;
  s.action='react';s.actionMs=290;
  ready=true;sync();post('ready');
  // Let the native host finish showing the panel before the first local observation.
  if(!started){started=1;window.setTimeout(()=>{if(!hidden)talk(text('我和小猫来啦。','We’re here!'));},280);}
});
