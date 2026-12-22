import './icons.ts';
import {scenes,times} from './scenes.ts';
import {feed,change,keepers,wear,photo,pause,running,sync} from './tank.ts';
import {dailyOutfits,outfits,type Outfit} from '../src/partner.ts';
import {personaFor,PERSONA_CODES,type PersonaCode} from '../src/year-personas.ts';
import {personaOutfit} from '../src/partner-catalog.ts';
import {portraitStyle} from '../src/client/year-portraits.ts';

const repo='https://github.com/ShawnRen57/dsh-whale-trail';
const command='dsh plugin --profile desktop add dsh-whale-trail@latest --ignore-scripts';
const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
const button=(id:string)=>$<HTMLButtonElement>(id);
const modal=document.querySelector('dialog')!, panel=$('panel');
const params=new URLSearchParams(location.search);
let english=params.has('lang')?params.get('lang')==='en':navigator.language.startsWith('en');
const tr=(cn:string,en:string)=>english?en:cn;
let scene=scenes.find(s=>s.key===params.get('reef'))??scenes[0];
let light=times.find(t=>t===params.get('time'))??'day';
let dress:Outfit=outfits.find(t=>t===params.get('look')&&t!=='auto')??'base';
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
 labelMotion();
}
function address(){
 const q=new URLSearchParams({reef:scene.key,time:light,look:dress,lang:tr('zh','en')});
 return location.origin+location.pathname+'?'+q;
}
function remember(){history.replaceState(null,'',address());}
function lock(value:boolean){
 busy=value;
 for(const id of ['light','scene','dress','share'])button(id).disabled=value||!ready;
}
function intro(){notice(tr('点一下水面，小鱼会游过来','Tap the water to feed the fish'),4200);}
async function load(next=scene,time=light){
 if(busy)return;
 lock(true);
 notice(ready?tr('正在换景…','Changing scene…'):tr('小鱼正在赶来…','Gathering the shoal…'),0);
 try{
  await change(next,time);
  const initial=!ready;
  ready=true;scene=next;light=time;
  if(initial){
    if(firstFeed){drop(...firstFeed);firstFeed=undefined;}
    else intro();
  }
  else {remember();notice(scene.name[+english]+' · '+lights[times.indexOf(light)][+english]);}
 }catch(e){
  console.error(e);
  notice(ready?tr('换景失败，请再试一次','Could not change the scene. Please try again.'):tr('水景加载失败，点水面重试','Could not load the reef. Tap the water to retry.'),ready?3000:0);
 }finally{lock(false);}
}
async function setOutfit(style:Outfit,label:string){
 try{
  await wear(style);dress=style;remember();notice(label);
 }catch{notice(tr('装扮加载失败，请再试一次','Could not load outfit. Try again.'));}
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
$('scene').onclick=()=>load(scenes[(scenes.indexOf(scene)+1)%scenes.length],light);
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
async function copy(id:string){
 const el=$<HTMLInputElement>(id);
 try{
  await navigator.clipboard.writeText(el.value);$('copy').textContent=tr('已复制','Copied!');
 }catch{
  el.focus();el.select();$('copy').textContent=tr('请手动复制','Select and copy');
 }
}
$('install').onclick=()=>{
 open(tr('安装鲸迹','Install Whale Trail'),
   '<p>'+tr('在 DeepSeek Harness 桌面端的 dsh-market 中搜索 ','In the dsh-market plugin on DeepSeek Harness desktop, search for ')+'<b>dsh-whale-trail</b>'+tr('。','.')+'</p>'+
   '<p>'+tr('也可以先打开一次桌面端，完全退出后在终端运行以下命令。','Or launch the desktop app once, quit it completely, then run this command.')+'</p>'+
   '<textarea id="command" rows="3" readonly aria-label="DSH CLI">'+command+'</textarea>'+
   '<div class="row"><button class="key gold" id="copy">'+tr('复制安装命令','Copy command')+'</button><a href="'+repo+tr('#install','/blob/main/README.en.md#install')+'" target="_blank" rel="noopener">'+tr('更多安装方式 ↗','More options ↗')+'</a></div>'+
   '<p>'+tr('重启后点左下角头像 → 我的徽章 → 放入浅湾。首次安装会同步本机可读取的 Harness 历史。','Restart, then open your profile → My badges. Use your first complete exchange to unlock the shallows. Available local history counts.')+'</p>');
 $('copy').onclick=()=>copy('command');
};
$('share').onclick=()=>{
 const snapshot=photo();
 open(tr('分享我的水族馆','Share my aquarium'),
   '<div id="image"></div><small>'+tr('链接保留水景、光线和装扮。照片记录眼前这一刻。','Share your reef, light and outfit by link, or save this moment as a picture.')+'</small>'+
   '<input id="url" aria-label="URL" readonly><div class="row"><button id="copy" class="key gold">'+tr('复制链接','Copy link')+'</button><button id="save" class="key">'+tr('保存图片','Save PNG')+'</button></div>'+
   '<p><a href="'+repo+'/discussions/categories/show-and-tell" target="_blank" rel="noopener">'+tr('去 GitHub 晒鱼缸 ↗','Show your tank on GitHub ↗')+'</a></p>');
 snapshot.id='photo';$('image').append(snapshot);
 $<HTMLInputElement>('url').value=address();
 $('copy').onclick=()=>copy('url');
 $('save').onclick=()=>snapshot.toBlob(blob=>{
  if(!blob){$('save').textContent=tr('再试一次','Retry');return;}
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='whale-trail-'+scene.key+'-'+light+'.png';a.click();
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
void keepers().then(()=>wear(dress)).catch(()=>notice(tr('伙伴暂时没赶上，请刷新重试','Keeper unavailable. Refresh to retry.')));
void load();
