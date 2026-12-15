import test from 'node:test';
import assert from 'node:assert/strict';
import {agentSignal,createAgentMonitor,createReminders,offworkTimes} from '../src/partner-reminders.ts';

const at=(y,m,d,h=0,min=0)=>new Date(y,m-1,d,h,min).getTime();
const minute=60_000;
const work={start:'09:00',end:'18:00',weekdays:[1,2,3,4,5],annual:100000,extraWork:[],extraRest:[]};
const start=at(2026,12,15,10);
const main={id:'main',header:{id:'main'},inheritedEventCount:0,firstLiveSeq:3};
const event=(seq,type,data)=>({seq,type,data,time:start});
const complete=event(4,'turn/end',{turn:2,reason:{kind:'completed'}});

test('off-work deadlines cover 14 calendar days, overrides, late shifts and no private fields',()=>{
  assert.deepEqual(offworkTimes(null,start),[]);
  assert.deepEqual(offworkTimes({...work,weekdays:[]},start),[]);
  const plan={...work,extraRest:['2026-12-15'],extraWork:['2026-12-19']};
  const alarms=offworkTimes(plan,start);
  assert.deepEqual(alarms,[16,17,18,19,21,22,23,24,25,28].map(day=>at(2026,12,day,17,50)));
  assert.deepEqual(alarms,offworkTimes({...plan,annual:0,hidePay:true},start));
  assert.equal(offworkTimes(work,at(2026,12,15,17,51))[0],at(2026,12,16,17,50));
  const overnight={...work,start:'22:00',end:'06:00',breakStart:'02:00',breakEnd:'03:00',extraRest:['2027-01-01']};
  const expected=at(2027,1,1,5,50);
  const before=offworkTimes(overnight,at(2026,12,31,22,30));
  assert.equal(before[0],expected);
  assert.equal(before[1],at(2027,1,5,5,50));
  assert.equal(offworkTimes(overnight,at(2027,1,1,3))[0],expected);
});

test('focus, end of work and anonymous agent events share one spaced queue without losing simultaneous timers',()=>{
  const timer=createReminders();
  assert.equal(timer.tick({},start,'done'),undefined);
  assert.equal(timer.tick({},start,'approval'),undefined);
  const settings={agent:true,focusAt:start,offworkAt:[start]};
  assert.equal(timer.tick(settings,start-1),undefined);
  assert.equal(timer.tick(settings,start,'approval'),'approval');
  assert.equal(timer.tick(settings,start+1,'approval'),undefined);
  assert.equal(timer.tick(settings,start+2,'done'),undefined);
  assert.equal(timer.tick(settings,start+3,'done'),undefined);
  assert.equal(timer.tick(settings,start+9999),undefined);
  assert.equal(timer.tick(settings,start+10000),'focus');
  assert.equal(timer.tick(settings,start+20000),'offwork');
  assert.equal(timer.tick(settings,start+30000),'done');
  assert.equal(timer.tick(settings,start+40000),undefined);
  assert.equal(timer.tick(settings,start+60000),undefined);
});

test('snooze for five minutes, stop, clear and expired notifications after sleep',()=>{
  const timer=createReminders(),settings={focusAt:start,agent:true};
  assert.equal(timer.tick(settings,start),'focus');
  assert.equal(timer.snooze(start+500),start+500+5*minute);
  assert.equal(timer.snooze(start+700),undefined);
  assert.equal(timer.tick(settings,start+5*minute),undefined);
  assert.equal(timer.tick(settings,start+5*minute+500),'focus');
  timer.snooze(start+5*minute+900);
  assert.equal(timer.tick(settings,start+12*minute),undefined);
  const later={...settings,focusAt:start+13*minute};
  assert.equal(timer.tick(later,later.focusAt,'approval'),'approval');
  assert.equal(timer.tick(later,later.focusAt+3*minute),undefined);
  assert.equal(timer.tick({...settings,focusAt:start+18*minute},start+19*minute),undefined);
  assert.equal(timer.tick(settings,start+21*minute,'done'),'done');
  timer.snooze(start+21*minute);
  timer.clear();
  assert.equal(timer.tick(settings,start+26*minute),undefined);
  assert.equal(timer.tick({focusAt:start+30*minute},start+30*minute),'focus');
  timer.snooze(start+30*minute);
  assert.equal(timer.tick({},start+35*minute),undefined);
});

test('quiet hours respect local midnight and discard alarms instead of replaying them later',()=>{
  const timer=createReminders(),settings={agent:true,quietStart:'22:00',quietEnd:'07:00'};
  assert.equal(timer.tick(settings,at(2026,12,15,21,59),'done'),'done');
  assert.equal(timer.tick(settings,at(2026,12,15,22),'done'),undefined);
  assert.equal(timer.tick(settings,at(2026,12,16,3),'approval'),undefined);
  const end=at(2026,12,16,7);
  assert.equal(timer.tick({...settings,focusAt:end-750},end),undefined);
  assert.equal(timer.tick(settings,end,'done'),'done');
  const day={agent:true,quietStart:'12:00',quietEnd:'14:00'};
  assert.equal(timer.tick(day,at(2026,12,16,12),'approval'),undefined);
  assert.equal(timer.tick(day,at(2026,12,16,14),'approval'),'approval');
});

test('mute through the end of the civil day survives a new clock and DST changes',()=>{
  const old=process.env.TZ;
  try{
    process.env.TZ='America/New_York';
    const timer=createReminders(),now=at(2026,3,8),next=at(2026,3,9);
    assert.equal(next-now,23*60*minute);
    assert.equal(timer.tick({agent:true},now,'done'),'done');
    const mutedUntil=timer.mute(now);
    assert.equal(mutedUntil,next);
    assert.equal(timer.tick({agent:true},now+minute,'approval'),undefined);
    const restarted=createReminders();
    assert.equal(restarted.tick({mutedUntil,agent:true},next-minute,'done'),undefined);
    assert.equal(restarted.tick({mutedUntil,agent:true},next,'done'),'done');
  }finally{if(old===undefined)delete process.env.TZ;else process.env.TZ=old;}
});

test('live main-session terminal signals use only explicit event kinds, time and sequence',()=>{
  const signal=(session=main,e=complete)=>agentSignal(session,e,start);
  assert.equal(signal(),'done');
  assert.equal(signal(main,event(5,'approval/asked',{id:'x',get reason(){throw Error('must not read');}})),'approval');
  assert.equal(signal(main,event(6,'approval/decided',{id:'x'})),undefined);
  assert.equal(signal(main,event(7,'assistant/message',{get content(){throw Error('must not read');}})),undefined);
  assert.equal(signal(main,event(8,'turn/end',{turn:2})),undefined);
  for(const kind of ['blocked','error','aborted','max-tokens','user','failed']) {
    assert.equal(signal(main,event(9,'turn/end',{turn:2,reason:{kind}})),undefined);
  }
  for(const header of [{origin:'subagent'},{origin:'side'},{parentSession:'source'},{delegationDepth:1}]) {
    assert.equal(signal({...main,header}),undefined);
  }
  assert.equal(signal({...main,inheritedEventCount:7}),undefined);
  assert.equal(signal({...main,firstLiveSeq:7}),undefined);
  assert.equal(signal(main,{...complete,time:start-minute}),undefined);
  assert.equal(signal(main,{...complete,time:start+minute}),undefined);
});

test('pending decisions are paired on the host, settled decisions and duplicate turns stay silent',t=>{
  t.mock.timers.enable({apis:['Date','setTimeout'],now:start});
  const log=[],monitor=createAgentMonitor(kind=>log.push(kind));
  monitor.observe(main,event(3,'approval/asked',{id:'fast'}));
  monitor.observe(main,event(4,'approval/decided',{id:'fast',outcome:'rejected'}));
  t.mock.timers.tick(2000);
  assert.deepEqual(log,[]);
  monitor.observe(main,event(5,'approval/asked',{id:'open'}));
  t.mock.timers.tick(1499);
  assert.deepEqual(log,[]);
  t.mock.timers.tick(1);
  assert.deepEqual(log,['approval']);
  monitor.observe(main,event(6,'approval/asked',{id:'cancel'}));
  monitor.observe(main,{...complete,seq:7});
  monitor.observe(main,{...complete,seq:7});
  t.mock.timers.tick(2000);
  assert.deepEqual(log,['approval','done']);
  monitor.observe(main,event(8,'approval/asked',{id:'disposed'}));
  monitor.clear();
  t.mock.timers.tick(2000);
  assert.deepEqual(log,['approval','done']);
});

test('explicitly disabled switches do not keep stale quiet hours or shift reminders active',()=>{
  const timer=createReminders();
  const settings={agent:true,quiet:false,quietStart:'09:00',quietEnd:'18:00',offwork:false,offworkAt:[start]};
  assert.equal(timer.tick(settings,start),undefined);
  assert.equal(timer.tick(settings,start,'done'),'done');
  timer.mute(start);
  assert.equal(timer.tick(settings,start+minute,'approval'),undefined);
  timer.unmute();
  assert.equal(timer.tick(settings,start+minute,'approval'),'approval');
});

test('a resolved decision cancels a snoozed or queued approval without discarding other timers',t=>{
  t.mock.timers.enable({apis:['Date','setTimeout'],now:start});
  const settings={agent:true,focusAt:start+5000};
  const reminders=createReminders(),log=[];
  const monitor=createAgentMonitor(kind=>log.push(reminders.tick(settings,Date.now(),kind)),()=>reminders.settled());
  monitor.observe(main,event(3,'approval/asked',{id:'once'}));
  t.mock.timers.tick(1500);
  assert.deepEqual(log,['approval']);
  reminders.snooze();
  monitor.observe(main,event(4,'approval/decided',{id:'once'}));
  t.mock.timers.tick(10000);
  assert.equal(reminders.tick(settings),'focus');
  t.mock.timers.tick(290000);
  assert.equal(reminders.tick(settings),undefined);
  monitor.clear();
});
