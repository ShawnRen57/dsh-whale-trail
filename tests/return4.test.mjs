import {test} from 'node:test';
import assert from 'node:assert/strict';
import {returnVoyage,crossings} from '../src/return-voyage.ts';
import {canTransform,rareTide,themeDay,horizons} from '../src/rare-tide.ts';
import {CHAPTERS} from '../src/collection.ts';
import {wardrobe} from '../src/partner.ts';
import {paintForm,formPose} from '../src/pixel/rare-art.ts';
import {drawRoute} from '../src/pixel/route-art.ts';
import {drawHorizon} from '../src/pixel/horizons.ts';

const origin=Date.UTC(2024,0,1);
const stamp=n=>origin+n*86400000;
const localDate=t=>new Date(t).toISOString().slice(0,10);
const round=(day,session='sensitive-session',tools=[],length=1)=>({
 session,inputs:[{time:stamp(day)}],time:stamp(day)+60000*length,tools
});
const child=(at,turn=1,completed=true)=>[
 {time:at,type:'turn/start',feature:{turn}},
 {time:at+1800,type:'turn/end',feature:{turn,completed}}
];
const input={
 localDate,now:stamp(1000),sessions:new Map(),metas:new Map(),dates:[],active:new Map(),earned:[],rounds:[]
};
test('return routes are bounded, date-deduplicated and do not export names',()=>{
 const days=Array.from({length:730},(_,i)=>stamp(i<15?i:i+8));
 const active=new Map(days.map(at=>[localDate(at),at+10]));
 const caller={origin:'subagent',parentSession:'sensitive-session'};
 const ledger={...input,dates:[...active.keys()],active,
  metas:new Map([['one',caller],['two',caller]]),
  sessions:new Map([['one',child(stamp(0)+10)],['two',child(stamp(0)+5000)]]),
  rounds:[round(0,undefined,['secret-tool'],31),round(0,undefined,['secret-tool','different-tool'],42),
    ...Array.from({length:89},(_,i)=>round(i<14?i+1:i+9))],
  earned:days.slice(0,11).map(achievedAt=>({achievedAt}))
 };
 const v=returnVoyage(ledger);
 assert.deepEqual(returnVoyage(ledger),v);
 assert.equal(v.days,730);
 const by=Object.fromEntries(v.events.map(e=>[e.id,e]));
 assert.deepEqual(Object.keys(by).sort(),[...crossings].sort());
 assert.equal(by.shell.value,2);
 assert.equal(by.harbour.value,42);
 assert.equal(by.harbour.at,stamp(0)+31*60000);
 assert.equal(by.fleet.value,2);
 assert.equal(by.welcome.value,8);
 assert.equal(by.welcome.at,days[15]+10);
 assert.equal(by.welcome.day,localDate(days[15]));
 assert.equal(by.fanfare.at,days[9]);
 assert.equal(by.stars.at,days[364]+10);
 assert.equal(by.migration.at,stamp(37)+60000);
 assert.equal(by.trail.value,90);
 assert.equal(v.chart.length,64);assert.equal(v.sky.length,64);
 assert.equal(v.chart.at(-1),97);
 assert.doesNotMatch(JSON.stringify(v),/sensitive|secret-tool|different-tool/);
});
test('no invented routes from abandoned children, repeats, cross-session data or future rounds',()=>{
 const caller={origin:'subagent',parentSession:'root'};
 const proof={...input,metas:new Map([['a',caller],['b',caller],['c',caller],['d',caller],['e',caller]]),
  sessions:new Map([['a',[...child(stamp(0)),...child(stamp(0)+9000,2)]],
    ['b',child(stamp(0)+1000,1,false)],['c',child(stamp(0)-300)],['d',child(stamp(1)+100)],
    ['e',child(stamp(0)+1000).slice(1)]]),
  rounds:[round(0,'root'),round(0,'root'),round(0,'a',['tool'],35),round(1,'root'),
    round(3,'other',[],45),round(1001,'root',['tool'],55)],
  earned:[{achievedAt:stamp(0)},...Array(12).fill({achievedAt:stamp(1001)})]
 };
 assert.deepEqual(returnVoyage(proof).events,[]);
 assert.deepEqual(returnVoyage(input).chart,[]);
});
test('all eight milestones grant real scenery, wardrobe or form rewards',()=>{
 assert.deepEqual(horizons.map(h=>h[0]),[210,240,270,300,330,365,500,730]);
 assert.deepEqual(horizons.filter(h=>themeDay(h[0])).map(h=>h[0]),[210,240,300,365,500,730]);
 for(const days of [269,270])assert.equal(wardrobe([],[],{days,dates:[],chapters:0}).navigator,days>=270);
 const owned=new Set(CHAPTERS.flatMap(c=>c.rewards));
 const log=new Map(['home','wing','kelp','flying','moon','weather:meteor','weather:aurora','weather:whales'].map(k=>[k,0]));
 const voyage={days:730,events:crossings.map(id=>({id}))};
 assert.equal(new Set(rareTide.map(([id])=>id)).size,12);
 for(const r of rareTide){
   assert.equal(canTransform(r,voyage,new Set(),log,true),false);
   assert.equal(canTransform(r,voyage,owned,log,true),true,r[0]);
   assert.equal(canTransform(r,{days:0,events:[]},owned,new Map(),false),false);
 }
});
function paint(draw){
 const pixels=[];
 const c={fillStyle:'',globalAlpha:1,save(){},restore(){},createLinearGradient(){return {addColorStop(){}};},
   fillRect(x,y,w,h){assert.ok([x,y,w,h].every(Number.isFinite));pixels.push([this.fillStyle,x,y,w,h]);}};
 draw(c);return JSON.stringify(pixels);
}
test('all rare forms have independent animated silhouettes, route paintings and distant scenery draw valid pixels',()=>{
 const shapes=new Set();
 for(const [id] of rareTide){
   const kind=id.split('-')[1];
   assert.notDeepEqual(formPose(kind,0,0),formPose(kind,1,1));
   const shot=t=>paint(c=>paintForm(c,kind,t,t,-92,-45,184,90));
   assert.notEqual(shot(0),shot(1),kind);shapes.add(shot(1));
 }
 assert.equal(shapes.size,12);
 for(const [day] of horizons)if(themeDay(day))assert.ok(paint(c=>drawHorizon(c,720,405,2,day)).length>100);
 for(const id of crossings)assert.ok(paint(c=>drawRoute(c,id,[0,5,7,17],4)).length>200);
});
