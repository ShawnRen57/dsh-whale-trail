import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Engine} from '../src/engine.ts';
import {groupTool,voyageYears} from '../src/voyage-year.ts';
import {dayLabel,makeInsight,monthLabel,ratio} from '../src/year-insights.ts';
import {setMeeting} from '../src/client/meeting.ts';
import {journalDay} from '../src/client/journal.ts';
import {addViewing,readWatch,rememberReplay,startViewing,toggleWatch,watchEnabled} from '../src/client/year-watch.ts';
import {defaultPreferences} from '../src/collection.ts';
import {saveScene} from '../src/client/habitat.ts';

const boundary=Date.parse('2026-12-31T16:00:00Z');
const day=86400000;
const shanghai='Asia/Shanghai';
function years({zone='UTC',now=boundary,days=[],facts=[],rounds=[],earned=[],chapters=[]}={}){
 const date=t=>journalDay(t,zone);
 return voyageYears(date(now),date,days,facts,rounds,earned,{chapters},zone,now);
}

test('a cross-year dialogue uses the completion clock; usage, stamps and chapters retain their own civil dates',()=>{
 const [current,prior]=years({zone:shanghai,now:boundary+day,days:['2026-12-30','2026-12-31','2027-01-01','2027-01-02'],
  rounds:[
   {time:boundary-1,session:'s'},
   {time:boundary,session:'s',inputs:[{time:boundary-10}],tools:['bash']},
   {time:boundary+day,session:'s'},
   {time:boundary+day+300001,session:'future',tools:['bash']}
  ],
  facts:[{time:boundary-1,feature:{usage:12}},{time:boundary,feature:{usage:23}},
   {time:boundary+1,feature:{missing:true}},{time:boundary+day+300001,feature:{usage:456,missing:true}}],
  earned:[{id:'b',achievedAt:boundary+2},{id:'a',achievedAt:boundary},{id:'old',achievedAt:boundary-1}],
  chapters:[{completedAt:boundary,unlocked:true,rewards:['fish1','fish2']},
    {completedAt:boundary-1,unlocked:false,rewards:['locked']},{unlocked:true,rewards:['undated']}]
 });
 assert.deepEqual([current.year,prior.year],[2027,2026]);
 assert.deepEqual([prior.days,prior.bestStreak,prior.dialogues,prior.tokens,prior.log.missingUsage],[2,2,1,12,0]);
 assert.deepEqual([current.days,current.bestStreak,current.dialogues,current.tokens,current.log.missingUsage],[2,2,2,23,1]);
 assert.deepEqual([prior.log.hours[23],prior.log.weekdays[4],prior.log.busiestMonth,prior.log.repeated],[1,1,11,0]);
 assert.deepEqual([current.log.hours[0],current.log.weekdays[5],current.log.monthlyRounds[0],current.log.monthTools[0]],[2,1,2,1]);
 assert.deepEqual([current.log.sessions,current.log.crossDays,current.log.repeated,current.log.maxRounds],[1,2,1,2]);
 assert.deepEqual([current.badgeIds,current.badges,current.chapters,current.fish],[['a','b'],2,1,2]);
 assert.deepEqual([prior.badgeIds,prior.chapters,prior.fish],[['old'],0,0]);
});

test('repeated DST hour counts both completions; ties use earliest civil date and earliest month',()=>{
 const rounds=['2026-11-01T05:10Z','2026-11-01T06:30Z','2026-09-07T21:00Z','2026-09-07T22:00Z']
  .map(time=>({time:Date.parse(time),session:'s'}));
 const [y]=years({zone:'America/New_York',rounds});
 const l=y.log;
 assert.deepEqual([l.hours[1],l.weekdays[0],l.crossDays,l.repeated,l.maxRounds],[2,2,2,1,4]);
 assert.deepEqual([l.firstRound,l.topDate,l.topDayRounds,l.busiestMonth],['2026-09-07','2026-09-07',2,8]);
});

test('tool families use whole words, qualified names and delegation precedence',()=>{
 for(const [kind,tools] of Object.entries({
  team:['spawn_agent','MCP__Agents.Dispatch','agent.run'],
  build:['apply_patch','write_file','MultiEdit','NotebookEdit'],
  run:['exec_command','PowerShell','shell.test','python'],
  find:['WebFetch','Read','mcp__repo__search','Glob','web.search'],
  other:['agentive','buildup','spreadsheet','unclassified','']
 }))for(const name of tools)assert.equal(groupTool(name),kind,name);
});

test('year totals consume verified calls once after history replay or fork; no private strings enter the projection',t=>{
 const folder=mkdtempSync(join(tmpdir(),'whale-year4-'));
 const engine=new Engine(join(folder,'sample.sqlite'),{profileId:'private-profile',timezone:shanghai,now:()=>boundary+day});
 t.after(()=>{engine.close();rmSync(folder,{recursive:true,force:true});});
 const events=[];
 const push=(type,data)=>events.push({seq:events.length,time:boundary-2+events.length,type,data});
 const turn=1;
 push('turn/start',{turn});
 push('user/message',{source:{kind:'user'},content:[{type:'text',text:'private-prompt'}]});
 for(const [index,name] of ['private__read','private__read','agent.private','whale_trail.read','bash','edit'].entries()){
  const callId='private-'+index;
  push('tool/call',{turn,step:index,callId,name,arguments:'private-args'});
  const result={turn,step:index,message:{role:'tool',source:{kind:'tool',callId},toolCallId:callId,
   isError:name==='bash',content:[{type:'text',text:'private-output'}]}};
  push('tool/result',result);
  if(name==='edit')push('tool/result',result); // Ambiguous evidence is not a verified success.
 }
 push('assistant/message',{turn,message:{content:[{type:'text',text:'private-reply'}]},usage:{totalTokens:37}});
 push('turn/end',{turn,reason:{kind:'completed'}});
 engine.ingest('private-thread',events.slice(0,-1));
 assert.equal(engine.view().years[0].dialogues,0);
 engine.ingest('private-thread',events);
 const snapshot=engine.view().years;
 engine.ingest('private-thread',events);
 engine.ingest('private-fork',events,{inheritedEventCount:events.length});
 const [y,prev]=engine.view().years;
 assert.deepEqual(engine.view().years,snapshot);
 assert.deepEqual([prev.days,prev.dialogues,y.days,y.dialogues,y.tokens],[1,0,0,1,37]);
 assert.deepEqual([y.log.tools,y.log.toolKinds,y.log.toolRounds,y.log.longestChain],[3,2,1,3]);
 assert.deepEqual(y.log.groups,{find:2,build:0,run:0,team:1,other:0});
 assert.doesNotMatch(JSON.stringify([snapshot,makeInsight(y)]),/private|whale_trail|\d{13}/);
});

test('no facts, sparse history and missing usage never fabricate usage or a mature persona',()=>{
 const [empty]=years();
 assert.equal(empty.log.firstRound,undefined);
 assert.equal(empty.log.topDate,undefined);
 assert.equal(empty.firstDay,undefined);
 assert.equal(makeInsight(empty).code,'00');
 assert.deepEqual([dayLabel(undefined),ratio(0,0),ratio(0,5),monthLabel(0,true),monthLabel(11,false)],['—','—','0%','Jan','12 月']);
 const [sparse]=years({days:['2026-03-01'],facts:[{time:boundary,feature:{missing:true}}]});
 assert.deepEqual([sparse.log.busiestMonth,sparse.tokens,sparse.log.missingUsage],[2,0,1]);
});

// Derive each result through the same year projection as real rounds, without injecting a personality score.
function insight(n,{hours=[],sessions=[],tools=[],days=[]}={}){
 const rounds=Array.from({length:n},(_,i)=>({
  time:Date.UTC(2026,0,days[i]??1,hours[i]??12,i),session:sessions[i]??'thread',tools:tools[i]
 }));
 return years({rounds})[0];
}
test('bilingual insight retains the starter and uses only annual activity across the three-round boundary',()=>{
 const starter=insight(2,{tools:[['spawn','spawn','spawn']]});
 assert.equal(makeInsight(starter,true).name,'First Voyager');
 assert.equal(makeInsight(starter).code,'00');
 assert.deepEqual(makeInsight(starter).axes,[]);
 const captain=insight(3,{tools:[['spawn','dispatch','agent'],['read']]});
 assert.equal(makeInsight(captain,true).name,'Fleet Captain');
 assert.equal(makeInsight(captain).code,'ENTJ');
});

test('arrival of four-letter roles keeps the rhythm and workshop statistics intact in either language',()=>{
 const y=insight(5,{hours:[22,0,4,5,21],sessions:['a','b','c','c','c'],days:[1,2,3,4,5],
  tools:[['read','find','ls','open'],['glob','web'],['test','python']]});
 const cn=makeInsight(y),en=makeInsight(y,true);
 assert.equal(cn.code,en.code);
 assert.deepEqual([cn.night,en.peakIndex],[3,0]);
 assert.deepEqual([y.log.toolKinds,y.log.longestChain,en.groups[0]],[8,4,'find']);
 assert.deepEqual([y.log.sessions,y.log.repeated,y.log.crossDays],[3,1,3]);
});

const book=()=>({fish:{},scenes:{},replays:{},total:0});
const profile='qa/a · 港';
const fish='c1-clownfish';
const preset='scene-a';
function browser(t,start=boundary){
 const storage=new Map(),timers=new Map();
 let now=start,serial=0;
 t.mock.method(Date,'now',()=>now);
 const view=Object.assign(new EventTarget(),{Event,
  localStorage:{
   getItem:key=>storage.get(key)??null,
   setItem:(key,value)=>storage.set(key,value),
   removeItem:key=>storage.delete(key)
  },
  setInterval(fn){timers.set(++serial,fn);return serial;},
  clearInterval(id){timers.delete(id);}
 });
 const previous=Object.getOwnPropertyDescriptor(globalThis,'window');
 Object.defineProperty(globalThis,'window',{value:view,configurable:true});
 t.after(()=>{if(previous)Object.defineProperty(globalThis,'window',previous);else delete globalThis.window;});
 const doc=Object.assign(new EventTarget(),{
  defaultView:view,hidden:false,focused:true,hasFocus(){return this.focused;},
  title:'private-conversation',location:{hostname:'private-host'}
 });
 const tank={...defaultPreferences().aquarium,selected:[fish],enabled:true};
 const equipped=['c2-anemone'];
 tank.presets=[saveScene(tank,equipped,'private-preset',preset,'rain')];
 return {storage,view,doc,timers,tank,equipped,advance(ms){now+=ms;},
  sample(){for(const fn of [...timers.values()])fn();},
  start:(live=()=>true)=>startViewing(doc,profile,shanghai,tank,equipped,'rain',live)};
}

test('one viewing segment counts each displayed species once, ignoring invalid intervals and unknown sprites',()=>{
 const b=book();
 for(const bad of [0,-1,1.5,NaN,Infinity,33])addViewing(b,bad,[fish],preset);
 assert.deepEqual(b,book());
 addViewing(b,32,[fish,fish,'c1-whale','private-fish'],preset);
 addViewing(b,1,[fish],'__proto__');
 assert.deepEqual(b,{total:33,fish:{[fish]:33,'c1-whale':32},scenes:{[preset]:32},replays:{}});
});

test('foreground observation splits at profile midnight and retains matching scene IDs, never names or timestamps',t=>{
 const {start,advance,timers,storage,tank,sample}=browser(t,boundary-8000);
 const observer=start();
 observer.update();
 observer.update();
 assert.equal(timers.size,1);
 advance(25000);sample();
 assert.deepEqual(readWatch(profile,2026),{...book(),total:8,fish:{[fish]:8},scenes:{[preset]:8}});
 assert.deepEqual(readWatch(profile,2027),{...book(),total:17,fish:{[fish]:17},scenes:{[preset]:17}});
 tank.presets[0].weather='snow'; // Changing the scene no longer credits the saved composition.
 advance(3000);observer.stop();
 assert.deepEqual(readWatch(profile,2027),{...book(),total:20,fish:{[fish]:20},scenes:{[preset]:17}});
 assert.doesNotMatch([...storage.values()].join(''),/private|\d{13}|qa\/a|2026-|2027-/);
 assert.deepEqual(readWatch('qa/a',2027),book());
 assert.equal(timers.size,0);
});

test('pause, blur, visibility, meeting, opt-out and long suspensions cannot accrue idle viewing time',t=>{
 const {start,advance,view,doc,timers,sample}=browser(t);
 let loaded=false;
 const observer=start(()=>loaded);
 const total=()=>readWatch(profile,2027).total;
 observer.update();advance(5000);
 loaded=true;observer.update();assert.equal(total(),0);
 advance(3000);doc.focused=false;view.dispatchEvent(new Event('blur'));
 assert.equal(total(),3);assert.equal(timers.size,0);
 advance(7000);doc.focused=true;view.dispatchEvent(new Event('focus'));
 advance(2000);doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));
 assert.equal(total(),5);
 advance(9000);doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));
 advance(33000);sample();assert.equal(total(),5);
 advance(2000);setMeeting(true);assert.equal(total(),7);
 advance(4000);rememberReplay(profile,shanghai,'home');setMeeting(false);
 assert.equal(total(),7);assert.deepEqual(readWatch(profile,2027).replays,{});
 advance(1000);assert.equal(toggleWatch(profile,false),false);
 assert.equal(total(),8);assert.equal(timers.size,0);
 assert.equal(watchEnabled('other-profile'),true);
 advance(9000);rememberReplay(profile,shanghai,'home');assert.equal(toggleWatch(profile,true),true);
 assert.deepEqual(readWatch(profile,2027).replays,{});
 advance(2000);loaded=false;observer.update();advance(6000);observer.stop();
 assert.equal(total(),10);
 loaded=true;view.dispatchEvent(new Event('focus'));doc.dispatchEvent(new Event('visibilitychange'));
 assert.equal(timers.size,0);
});

test('only repeatable encounters are logged, in the local year and the selected profile',t=>{
 const {advance}=browser(t,boundary-1);
 for(const id of ['private-event','return','home','home'])rememberReplay(profile,shanghai,id);
 advance(1);rememberReplay(profile,shanghai,'cleaning');
 assert.deepEqual(readWatch(profile,2026),{...book(),replays:{home:2}});
 assert.deepEqual(readWatch(profile,2027),{...book(),replays:{cleaning:1}});
 assert.deepEqual(readWatch('other',2027),book());
});

test('malformed counters, unavailable storage and quota failures degrade without disrupting the aquarium',t=>{
 const {view,storage}=browser(t);
 rememberReplay(profile,shanghai,'home');
 const [key]=storage.keys();
 storage.set(key,'invalid');
 assert.deepEqual(readWatch(profile,2027),book());
 storage.set(key,'{"total":-1,"fish":{"c1-whale":1.5,"constructor":5,"__proto__":1,"bad key":1,"c1-clownfish":2},"scenes":{"scene-a":"9"},"replays":{"home":9007199254740992}}');
 assert.deepEqual(readWatch(profile,2027),{...book(),fish:{[fish]:2}});
 view.localStorage.setItem=()=>{throw new Error('quota');};
 assert.doesNotThrow(()=>rememberReplay(profile,shanghai,'home'));
 assert.deepEqual(readWatch(profile,2027).replays,{});
 view.localStorage.getItem=()=>{throw new Error('disabled');};
 assert.equal(watchEnabled(profile),false);
 assert.equal(toggleWatch(profile,true),false);
 assert.deepEqual(readWatch(profile,2027),book());
});
