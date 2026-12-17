import {journalDay} from './journal.ts';
import {SYMBIOSIS} from '../symbiosis.ts';
import {sceneMatches,species,type Settings} from './habitat.ts';
import {meetingActive} from './meeting.ts';
import type {WeatherMode} from '../pixel/weather.ts';

type Counts=Record<string,number>;
export interface WatchBook {fish:Counts;scenes:Counts;replays:Counts;total:number}
const key=(profile:string,year:number)=>'whale-trail.yearwatch.v1.'+encodeURIComponent(profile)+'.'+year;
const enabledKey=(profile:string)=>'whale-trail.yearwatch.off.'+encodeURIComponent(profile);
export function watchEnabled(profile:string){
 try{return !window.localStorage.getItem(enabledKey(profile));}catch{return false;}
}
export function toggleWatch(profile:string,next:boolean){
 try{
   if(next)window.localStorage.removeItem(enabledKey(profile));
   else window.localStorage.setItem(enabledKey(profile),'1');
   window.dispatchEvent(new Event('whale-trail:year-watch'));
 }catch{}
 return watchEnabled(profile);
}
const number=(n:unknown)=>Number.isSafeInteger(n)&&Number(n)>0?Number(n):0;
export function readWatch(profile:string,year:number):WatchBook{
 const empty={fish:{},scenes:{},replays:{},total:0};
 try{
  const raw=JSON.parse(window.localStorage.getItem(key(profile,year))??'{}');
  const counts=(values:unknown):Counts=>Object.fromEntries(Object.entries(values??{}).filter(([k,v])=>
   /^[a-zA-Z0-9_.:-]{1,96}$/.test(k)&&!Object.hasOwn(Object.prototype,k)&&number(v)));
  return {fish:counts(raw.fish),scenes:counts(raw.scenes),replays:counts(raw.replays),total:number(raw.total)};
 }catch{return empty;}
}
function save(profile:string,year:number,b:WatchBook){
 try{window.localStorage.setItem(key(profile,year),JSON.stringify(b));}catch{/* Quota failures must not interrupt the tank. */}
}
export function rememberReplay(profile:string,zone:string,id:string){
 if(!watchEnabled(profile)||meetingActive()||!SYMBIOSIS.some(x=>!x.revisit&&x.id===id))return;
 const year=Number(journalDay(Date.now(),zone).slice(0,4)),b=readWatch(profile,year);
 b.replays[id]=(b.replays[id]??0)+1;save(profile,year,b);
}
export function addViewing(b:WatchBook,seconds:number,selected:string[],scene?:string){
 if(!Number.isInteger(seconds)||seconds<=0||seconds>32)return;
 b.total+=seconds;
 for(const id of new Set(selected))if(species.has(id))b.fish[id]=(b.fish[id]??0)+seconds;
 if(scene&&!Object.hasOwn(Object.prototype,scene))b.scenes[scene]=(b.scenes[scene]??0)+seconds;
}
// Observe only a loaded, foreground new-chat display. Never store a title, hostname,
// chat key or raw timestamp. Count a cohort once per visible second, not per sprite.
export function startViewing(doc:Document,profile:string,zone:string,tank:Settings,equipped:readonly string[],weather:WeatherMode,live:()=>boolean){
 const view=doc.defaultView!;
 let since=Date.now(),visible=false,interval:number|undefined;
 const eligible=()=>live()&&!doc.hidden&&doc.hasFocus()&&!meetingActive()&&watchEnabled(profile);
 function update(){
   const now=Date.now(),next=eligible();
   if(visible&&now>since&&now-since<=32000){
    const collect=(year:number,ms:number)=>{
     if(ms<1000)return;
     const b=readWatch(profile,year);
     const id=tank.presets?.find(s=>sceneMatches(tank,equipped,s,weather))?.id;
     addViewing(b,Math.floor(ms/1000),tank.selected,id);
     save(profile,year,b);
    };
    const year=(t:number)=>Number(journalDay(t,zone).slice(0,4)),from=year(since),to=year(now);
    if(from===to)collect(from,now-since);
    else{
     let lo=since,hi=now;
     while(hi-lo>1){const mid=Math.floor((hi+lo)/2);if(year(mid)===from)lo=mid;else hi=mid;}
     collect(from,hi-since);collect(to,now-hi);
    }
   }
   since=now;visible=next;
   if(visible&&interval===undefined)interval=view.setInterval(update,25000);
   if(!visible&&interval!==undefined){view.clearInterval(interval);interval=undefined;}
 }
 for(const type of ['focus','blur','whale-trail:meeting','whale-trail:year-watch'])view.addEventListener(type,update);
 doc.addEventListener('visibilitychange',update);
 return {update,stop(){
  update();view.clearInterval(interval);
  for(const type of ['focus','blur','whale-trail:meeting','whale-trail:year-watch'])view.removeEventListener(type,update);
  doc.removeEventListener('visibilitychange',update);
 }};
}
