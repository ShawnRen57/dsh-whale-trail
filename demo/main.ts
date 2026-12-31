import './icons.ts';
import {growth} from './growth.ts';
import {scenes,times} from './scenes.ts';
import {parseVisit,visitUrl,guestCode,type Visit} from '../src/visit.ts';
import {tankLight} from '../src/pixel/tides.ts';
import {feed,change,currentLook,wear,photo,pause,running,sync,showGrowth} from './tank.ts';
import {dailyOutfits,outfits,type Outfit} from '../src/partner.ts';
import {personaFor,PERSONA_CODES,type PersonaCode} from '../src/year-personas.ts';
import {personaOutfit} from '../src/partner-catalog.ts';
import {portraitStyle} from '../src/client/year-portraits.ts';

declare const __WHALE_TRAIL_VERSION__:string;
const version='v'+__WHALE_TRAIL_VERSION__;
const repo='https://github.com/ShawnRen57/dsh-whale-trail';
const command='dsh plugin --profile desktop add dsh-whale-trail@latest --ignore-scripts';
const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
const button=(id:string)=>$<HTMLButtonElement>(id);
const modal=document.querySelector('dialog')!, panel=$('panel');
const params=new URLSearchParams(location.search);
let english=params.has('lang')?params.get('lang')==='en':navigator.language.startsWith('en');
const tr=(cn:string,en:string)=>english?en:cn;
// Keep the sender’s snapshot intact. Exploring is local until a new link is explicitly copied.
let original:Visit|undefined,invalid=false;
if(location.hash.startsWith('#sea')){
 try{original=parseVisit(location.hash);}catch{invalid=true;}
}
let view=original;
const grow=button('growth');
let stage=growth.find(s=>s.key===params.get('growth'))??growth[growth.length-1]!;
if(view||invalid)grow.remove();
else{
 grow.hidden=false;
 document.body.classList.add('sample');
 showGrowth(stage.look);
}
if(view){
 document.body.classList.add('visiting');
 $('landing').append($('install'));
}
window.addEventListener('hashchange',()=>location.reload());
let scene=scenes.find(s=>s.key===params.get('reef'))??scenes[0];
const sourceLight=tankLight(original?.scene.timeOfDay).period;
let light=view?sourceLight:times.find(t=>t===params.get('time'))??'day';
let dress:Outfit=view?(view.look?.outfit??'auto'):outfits.find(t=>t===params.get('look')&&t!=='auto')??'base';
let persona=PERSONA_CODES.find(code=>personaOutfit(code)===dress)??'ENTJ';
let timeout=0, busy=false, ready=false;
// Keep a first tap on a slow connection. It should feed the fish as soon as they arrive.
let firstFeed:[number|undefined,number|undefined]|undefined;
const lights=[['白昼','Day'],['深夜','Night'],['破晓','Dawn'],['黄昏','Dusk']];
const styles=[
 ['经典鲸鱼娘','Classic'],['晴雨同行','Raincoat'],['海洋研究员','Marine scientist'],['远洋船长','Captain'],['午后咖啡','Coffee break'],['海边假日','Beach holiday'],['冬日暖洋','Polar explorer'],['星海观测员','Stargazer'],['新春鲸愿','Lunar New Year'],['冬至暖意','Winter solstice'],['星夜提灯','Starlight'],['珊瑚海假期','Coral surf'],['花见浴衣','Sakura yukata'],['珍珠潮汐','Pearl tide'],['远洋领航员','Navigator']
];
const controls=['feed','light','scene','dress','year'];
function notice(text:string,ms=2000){
 clearTimeout(timeout);$('notice').textContent=text;
 if(ms)timeout=window.setTimeout(()=>$('notice').textContent='',ms);
}
function labelMotion(){
 const text=running()?tr('暂停','Pause'):tr('继续游动','Resume');
 $('motion').textContent=running()?'Ⅱ':'▶';
 $('motion').title=text;$('motion').setAttribute('aria-label',text);
}
function labelGrowth(){
 grow.dataset.stage=stage.key;
 grow.lastChild!.textContent=tr('生长','Grow');
 grow.title=tr('生长示例 · ','Growth sample · ')+stage.label[+english]+tr('，点按切换阶段','. Tap to change stage.');
 grow.setAttribute('aria-label',grow.title);
}
function translate(){
 document.documentElement.lang=tr('zh-Hans','en');
 document.title=tr('鲸迹 Whale Trail · 像素水族馆','Whale Trail · Pixel aquarium');
 $('language').textContent=tr('EN','中');
 $('language').setAttribute('aria-label',tr('English','切换中文'));
 $('ocean').setAttribute('aria-label',tr('点击水面喂鱼','Tap the water to feed the fish'));
 $('keeper').setAttribute('aria-label',tr('和鲸鱼娘打招呼','Greet the whale keeper'));
 $('install').textContent=tr('安装到 DSH','Install');
 $('close').setAttribute('aria-label',tr('关闭','Close'));
 $('share').querySelector('span')!.textContent=tr('分享','Share');
 $('share').setAttribute('aria-label',tr('分享我的水族馆','Share my aquarium'));
 controls.forEach((id,i)=>$(id).lastChild!.textContent=tr(['喂鱼','昼夜','换景','换装','年度人格'][i],['Feed','Light','Scene','Outfit','Your type'][i]));
 if(!view&&!invalid)labelGrowth();
 if(view){
   document.title=tr('来看看我的海 · 鲸迹','Come see my ocean · Whale Trail');
   document.querySelector('h1 span')!.textContent=tr('朋友的水族馆','A friend’s tank');
   $('install').textContent=tr('在 Harness 里养一座自己的水族馆 →','Start my own tank in Harness →');
   $('scene').lastChild!.textContent=tr('还原','Reset');
   $('scene').title=tr('恢复朋友分享的原始布景','Restore the original scene');
   $('share').setAttribute('aria-label',tr('分享当前水景','Share this view'));
 }
 labelMotion();
}
function address(){
 if(view)return visitUrl(view,english);
 const q=new URLSearchParams({reef:scene.key,time:light,look:dress,growth:stage.key,lang:tr('zh','en')});
 return location.origin+location.pathname+'?'+q;
}
function remember(){
 const url=view?location.pathname+'?lang='+tr('zh','en')+location.hash:address();
 history.replaceState(null,'',url);
}
function lock(value:boolean){
 busy=value;
 grow.disabled=value||!ready;
 for(const id of ['light','scene','dress','share','year',...(view?['install']:[])])button(id).disabled=value||!ready;
}
function intro(){
 if(view){
  const n=view.scene.selected.length;
  notice((n?n+tr(' 种生物 · 点水面喂鱼',' species · Tap to feed'):tr('点水面，吹个泡泡','Tap to make bubbles'))+
   (view.look?tr('，点鲸鱼娘打招呼',' · Tap the keeper to say hi'):''),4500);return;
 }
 notice(tr('点水面喂鱼，点「生长」看变化','Tap to feed. Try Grow to see changes.'),4200);}
async function load(next=scene,time=light,reset=false){
 if(busy)return;
 lock(true);
 notice(ready?tr('正在换景…','Changing scene…'):tr('小鱼正在赶来…','Gathering the shoal…'),0);
 try{
  const source=reset?original:view;
  const nextView=source?{...source,scene:{...source.scene,timeOfDay:time}}:undefined;
  await change(next,time,nextView);
  view=nextView;
  if(view)dress=currentLook()?.outfit??'auto';
  const initial=!ready;
  ready=true;scene=next;light=time;
  if(initial){
    if(!view&&dress!=='base'){
      try{await wear(dress);}catch{dress='base';notice(tr('装扮加载失败，请再试一次','Could not load outfit. Try again.'));return;}
    }
    if(firstFeed){drop(...firstFeed);firstFeed=undefined;}
    else intro();
  }
  else {remember();notice(reset?tr('已还原朋友的布景','Original view restored'):
    (view?'':scene.name[+english]+' · ')+lights[times.indexOf(light)][+english]);}
 }catch(e){
  console.error(e);
  notice(ready?tr('换景失败，请再试一次','Could not change the scene. Please try again.'):tr('水景加载失败，点水面重试','Could not load the reef. Tap the water to retry.'),ready?3000:0);
 }finally{lock(false);}
}
async function setOutfit(style:Outfit,label:string){
 try{
  lock(true);
  await wear(style);dress=style;
  if(view)view={...view,look:currentLook()};
  remember();notice(label);
 }catch{notice(tr('装扮加载失败，请再试一次','Could not load outfit. Try again.'));}
 finally{lock(false);}
}
function drop(x?:number,y?:number){
 if(!ready){firstFeed=[x,y];if(!busy)void load();return;}
 notice(running()?'':tr('已暂停，点 ▶ 继续游动','Paused. Press ▶ to resume.'));
 feed(x,y);
}
$('water').onclick=e=>{
 const r=$('water').getBoundingClientRect();drop((e.clientX-r.x)/r.width,(e.clientY-r.y)/r.height);
};
$('feed').onclick=()=>drop(.27+Math.random()*.46,.24+Math.random()*.29);
$('light').onclick=()=>load(scene,times[(times.indexOf(light)+1)%times.length]);
$('scene').onclick=()=>view?load(scene,sourceLight,true):load(scenes[(scenes.indexOf(scene)+1)%scenes.length],light);
grow.onclick=()=>{
 if(!ready||busy||original||invalid)return;
 stage=growth[(growth.indexOf(stage)+1)%growth.length]!;
 showGrowth(stage.look);labelGrowth();remember();
 notice(tr('示例 ','Sample ')+(growth.indexOf(stage)+1)+'/'+growth.length+' · '+stage.story[+english],3300);
};
$('dress').onclick=()=>{
 const next=Math.max(1,(dailyOutfits.findIndex(o=>o===dress)+1)%dailyOutfits.length);
 void setOutfit(dailyOutfits[next],styles[next-1][+english]);
};
$('language').onclick=()=>{english=!english;translate();remember();if(ready)intro();};
$('motion').onclick=()=>{pause(running());labelMotion();notice(running()?tr('继续游动','Resumed'):tr('已暂停','Paused'));};
function open(title:string,markup:string){
 $('title').textContent=title;panel.innerHTML=markup;modal.showModal();sync();
}
$('close').onclick=()=>modal.close();
modal.onclick=e=>{
 const b=modal.getBoundingClientRect();
 if(e.target===modal&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))modal.close();
};
async function copy(id:string,trigger='copy'){
 const el=$<HTMLInputElement>(id);
 try{
  await navigator.clipboard.writeText(el.value);$(trigger).textContent=tr('已复制','Copied!');
 }catch{
  el.focus();el.select();$(trigger).textContent=tr('请手动复制','Select and copy');
 }
}
$('install').onclick=()=>{
 const visiting=view!==undefined;
 open(visiting?tr('把这片海带回家','Take this reef home'):tr('安装鲸迹 ','Install Whale Trail ')+version,
   (visiting?
   '<p>'+tr('复制朋友的原始布景码，在鲸迹的「水族馆 → 我的布景 → 分享与导入」中粘贴，查看差异后再决定是否应用。','Copy the original scene code and paste it in Aquarium → Scenes → Share or import. Review the changes before applying.')+'</p>'+
   '<textarea rows="2" id="scene-code" aria-label="WT4" readonly></textarea>'+
   '<button class="key gold" id="take">'+tr('复制布景码','Copy scene code')+'</button>'+
   '<small>'+tr('只会放入你已解锁的生物和陈设。装扮、节日和特殊形态仅供参观。','Only unlocked species and furnishings carry over. Looks, festivals and rare forms are for the visit only.')+'</small>'+
   '<details><summary>'+tr('安装鲸迹 ','Install Whale Trail ')+version+'</summary>':'')+
   '<p>'+tr('已安装插件市场？在 dsh-market 中搜索 ','Have dsh-market? Search for ')+'<b>dsh-whale-trail</b>'+tr('。','.')+'</p>'+
   '<p>'+tr('从 npm 安装或更新，先打开一次 DeepSeek Harness 桌面端，完全退出后在终端运行以下命令。','To install or update from npm, launch DeepSeek Harness desktop once, quit it completely, then run this command.')+'</p>'+
   '<textarea id="command" rows="3" readonly aria-label="DSH CLI">'+command+'</textarea>'+
   '<div class="row"><button class="key gold" id="copy">'+tr('复制安装命令','Copy command')+'</button><a href="'+repo+tr('#install','/blob/main/README.en.md#install')+'" target="_blank" rel="noopener">'+tr('更多安装方式 ↗','More options ↗')+'</a></div>'+
   '<p>'+tr('重启后点左下角头像 → 我的徽章 → 水族馆。海里的变化来自本机可读取的协作记录。','Restart, then open your profile → My badges → Aquarium. The reef grows from local Harness activity.')+'</p>'+(visiting?'</details>':''));
 if(original){
  $<HTMLTextAreaElement>('scene-code').value=guestCode(original.scene);
  $('take').onclick=()=>copy('scene-code','take');
 }
 $('copy').onclick=()=>copy('command');
};
$('share').onclick=()=>{
 const snapshot=photo();
 open(view?tr('分享此刻的水景','Share this view'):tr('分享我的水族馆','Share my aquarium'),
   '<div id="image"></div><small>'+(view?
    tr('链接保留水景、光线和装扮。照片记录眼前这一刻。','Share your reef, light and outfit by link, or save this moment as a picture.'):
    tr('链接保留水景、光线、装扮和生长示例。照片记录眼前这一刻。','The link keeps the scene, light, outfit and sample growth stage. A photo captures this moment.'))+'</small>'+
   '<input id="url" aria-label="URL" readonly><div class="row"><button id="copy" class="key gold">'+tr('复制链接','Copy link')+'</button><button id="save" class="key">'+tr('保存图片','Save PNG')+'</button></div>'+
   '<p><a href="'+repo+'/discussions/categories/show-and-tell" target="_blank" rel="noopener">'+tr('去 GitHub 晒鱼缸 ↗','Show your tank on GitHub ↗')+'</a></p>');
 snapshot.id='photo';$('image').append(snapshot);
 $<HTMLInputElement>('url').value=address();
 $('copy').onclick=()=>copy('url');
 $('save').onclick=()=>snapshot.toBlob(blob=>{
  if(!blob){$('save').textContent=tr('再试一次','Retry');return;}
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='whale-trail-'+(view?'visit':scene.key)+'-'+light+'.png';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 });
};
$('year').onclick=()=>{
 open(tr('年度人格 · 试穿','Annual types · Preview'),
  '<div id="persona"><div id="portrait"></div><div><h3 id="name"></h3><p id="phrase"></p></div></div>'+
  '<div id="types"></div><small>'+tr('这里可以试穿 16 型装扮。安装鲸迹后，年度航海回顾会根据本机协作记录生成趣味人格。','Try any of the 16 looks here. The plugin uses local activity for a playful annual portrait.')+'</small>'+
  '<div class="row"><button class="key gold" id="try">'+tr('穿这套去看海','Wear this outfit')+'</button>'+
  '<a href="'+repo+tr('#year-at-sea','/blob/main/README.en.md#year-at-sea')+'" target="_blank" rel="noopener">'+tr('看年度回顾示例 ↗','Sample review ↗')+'</a></div>');
 function select(code:PersonaCode){
  persona=code;
  const p=personaFor(code,english);
  $('name').textContent=code+' · '+p.name;$('phrase').textContent=p.phrase;
  Object.assign($('portrait').style,portraitStyle(code));
  for(const b of $('types').children)b.setAttribute('aria-pressed',String(b.textContent===code));
 }
 for(const code of PERSONA_CODES){
  const b=document.createElement('button');b.textContent=code;b.onclick=()=>select(code);$('types').append(b);
 }
 select(persona);
 $('try').onclick=()=>{modal.close();void setOutfit(personaOutfit(persona),personaFor(persona,english).name);};
};
translate();
if(invalid){
 document.body.classList.add('invalid');
 const demo='?lang='+tr('zh','en');
 open(tr('这张入场券打不开','This pass couldn’t be read'),
   '<p>'+tr('链接可能被截断，或需要新版页面。请让朋友再发一次完整链接。','The link may be incomplete or require a newer viewer. Ask for the entire link again.')+'</p>'+
   '<a id="sample" href="'+demo+'" class="key gold">'+tr('先逛逛示例水族馆','Visit a sample aquarium')+'</a>');
 modal.onclose=()=>location.replace(demo);
}else{
 void load();
}
