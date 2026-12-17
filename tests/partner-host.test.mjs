import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {PassThrough} from 'node:stream';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {transformSync} from 'esbuild';
import {requestSchema} from '../src/remote.ts';
import {initialPartner,wardrobe} from '../src/partner.ts';

// The service uses decorators and the bridge uses parameter properties. Load just those two
// modules in memory so this suite can run before packaging and never needs a live installation.
const transform=new Set(['index','partner-host'].map(name=>new URL('../src/'+name+'.ts',import.meta.url).href));
const hook=registerHooks({load(url,context,next){
  if(!transform.has(url))return next(url,context);
  const {code}=transformSync(readFileSync(new URL(url),'utf8'),{loader:'ts',target:'node24',format:'esm'});
  return {format:'module',shortCircuit:true,source:code};
}});
const {PartnerHost}=await import('../src/partner-host.ts');
const {WhaleTrail}=await import('../src/index.ts');
hook.deregister();

const now=new Date(2026,11,15,12).getTime();
const profile='demo-local';
const options={...initialPartner,english:false,reduced:false,seasonal:false,sky:'rain',lighting:'day',offworkAt:[]};
const invite={type:'partner',action:'invite',profile,options};
const session={id:'local',header:{},inheritedEventCount:0,firstLiveSeq:2};
const event=(seq,type,data)=>({seq,type,data,time:Date.now()});

class FakeChild extends EventEmitter {
  stdin=new PassThrough();
  stdout=new PassThrough();
  stderr=new PassThrough();
  exitCode=null;
  signalCode=null;
  messages=[];
  constructor(){
    super();
    this.stdin.on('data',part=>{
      assert.match(part.toString(),/^[^\n]+\n$/);
      this.messages.push(JSON.parse(part.toString()));
    });
  }
  line(type,kind){this.stdout.write(JSON.stringify({type,kind})+'\n');}
  noticeKinds(){return this.messages.filter(m=>m.type==='notice').map(m=>m.kind);}
  kill(signal){this.signalCode=signal;this.emit('exit',null,signal);}
  finish(){this.exitCode=0;this.emit('exit',0,null);}
}
function setup(t){
  t.mock.timers.enable({apis:['Date','setInterval','setTimeout'],now});
  const children=[];
  const closet=wardrobe([]);
  const bridge={available:()=>true,launch(){const c=new FakeChild();children.push(c);return c;}};
  const host=new PartnerHost(profile,'Asia/Shanghai',()=>closet,bridge);
  const service={engine:{options:{profileId:profile}},partner:host};
  const rpc=request=>WhaleTrail.prototype.request.call(service,request);
  const start=(patch={})=>{
    host.request('invite',{...options,...patch});
    const child=children.at(-1);
    child.line('ready');
    return child;
  };
  t.after(()=>{host.stop();for(const c of children)c.finish();});
  return {host,children,bridge,closet,rpc,start,service};
}

test('the partner RPC only accepts known controls and the current profile',async t=>{
  const {children,rpc}=setup(t);
  assert.equal(requestSchema.safeParse(invite).success,true);
  for(const patch of [
    {profile:''},{profile:'p/f'},{profile:'x'.repeat(81)},{action:'open'},{path:'elsewhere'},
    {command:'unknown'},{args:[]},{message:'note'},{url:'https://example.org/'},
    {focusMinutes:-1},{focusMinutes:181},{focusMinutes:0.5}
  ])assert.equal(requestSchema.safeParse({...invite,...patch}).success,false);
  for(const patch of [
    {size:4},{size:'1'},{outfit:'new'},{sky:'eclipse'},{lighting:'unknown'},{quietStart:'25:00'},
    {offworkAt:[-1]},{offworkAt:Array(33).fill(now)},{annual:1234},{path:'sample'},{agent:1},
    {message:'custom'},{environment:{}},{session:'local'}
  ])assert.equal(requestSchema.safeParse({...invite,options:{...options,...patch}}).success,false);
  await assert.rejects(rpc({...invite,profile:'other'}),/profile/i);
  await assert.rejects(rpc({...invite,options:undefined}));
  await assert.rejects(rpc({...invite,options:{...options,extra:'unknown'}}));
  assert.equal((await rpc({type:'partner',action:'status',profile})).profile,profile);
  assert.equal((await rpc({...invite,action:'configure'})).state,'home');
  assert.equal(children.length,0);
  assert.equal((await rpc(invite)).state,'starting');
  assert.equal(children.length,1);
});

test('the first frame gates handoff and only appearance reaches the child pipe',t=>{
  const {host,children}=setup(t);
  host.request('invite',{...options,agent:true,offwork:true,offworkAt:[now+60000]});
  const c=children[0];
  assert.deepEqual(c.messages,[{type:'config',size:2,locked:false,passthrough:false,topmost:true,english:false,
    reduced:false,hidden:false,outfit:'rain',daily:{coat:'ginger',collar:'none',toy:'none',days:0}}]);
  c.line('life','react');
  c.stdout.write('bad json\nnull\n{"type":"rea');
  assert.equal(host.status().state,'starting');
  c.stdout.write('dy"}\n{"type":"command","kind":"large"}\n');
  assert.equal(host.status().state,'desktop');
  assert.deepEqual(host.status().visits,{});
  assert.equal(host.status().settings.size,3);
  host.request('invite',options);
  assert.equal(children.length,1);
  c.line('ready');
  c.line('command','pass');c.line('command','lock');c.line('command','top');
  assert.deepEqual(host.status().settings,{...initialPartner,passthrough:true,locked:true,topmost:false});
  const before=c.messages.length;
  c.line('command','unknown');c.line('command','invite');c.line('script','wave');
  assert.equal(c.messages.length,before);
  host.request('cuddle');host.request('wave');host.request('play');
  assert.deepEqual(c.messages.slice(-3),['cuddle','wave','play'].map(kind=>({type:'act',kind})));
});

test('the host checks the wardrobe against the ledger before launch and on every outfit change',t=>{
  const {host,closet,children,start}=setup(t);
  assert.throws(()=>host.request('invite',{...options,outfit:'star'}),/outfit/i);
  assert.equal(children.length,0);
  const c=start({outfit:'base'});
  assert.throws(()=>host.request('configure',{...options,outfit:'winter'}),/outfit/i);
  assert.equal(c.messages.at(-1).outfit,'base');
  Object.assign(closet,wardrobe([{id:'festival.winter-solstice.2026'}],['astrolabe']));
  for(const outfit of ['winter','star']){
    host.request('configure',{...options,outfit});
    assert.equal(c.messages.at(-1).outfit,outfit);
  }
  assert.ok(['winter','star'].every(k=>wardrobe([{id:'festival.new-year.2027'}],['c4-lighthouse'])[k]));
});

test('only the four resident observations count, once each and only while visible',t=>{
  const {host,start}=setup(t);
  const c=start();
  c.line('life','held');c.line('life','weather:snow');c.line('life','constructor');
  c.line('command','hide');
  assert.equal(host.status().state,'hidden');
  assert.equal(c.messages.at(-1).hidden,true);
  c.line('life','react');
  t.mock.timers.tick(2000);
  assert.deepEqual(host.status().visits,{held:now});
  c.line('command','show');
  assert.equal(host.status().state,'desktop');
  assert.equal(c.messages.at(-1).hidden,false);
  for(const kind of ['held','react','play','follow'])c.line('life',kind);
  assert.deepEqual(host.status().visits,{held:now,react:now+2000,play:now+2000,follow:now+2000});
  c.line('command','back');
  assert.equal(host.status().returned,'back');
  assert.equal(host.status().state,'home');
  assert.deepEqual(c.messages.at(-1),{type:'quit'});
  assert.ok(c.stdin.writableEnded);
  c.finish();
  const next=start();
  assert.equal(host.status().returned,undefined);
  host.request('water');
  assert.equal(host.status().returned,'water');
  assert.equal(host.status().state,'home');
  assert.deepEqual(next.messages.at(-1),{type:'quit'});
});

test('desktop deadlines support snooze, mute, unmute and stopping focus without exposing the schedule',t=>{
  const {host,start}=setup(t);
  const settings={...options,offwork:true,offworkAt:[now+2000]};
  const c=start(settings);
  t.mock.timers.tick(2000);
  assert.deepEqual(c.noticeKinds(),['offwork']);
  c.line('command','snooze');
  t.mock.timers.tick(300000);
  assert.deepEqual(c.noticeKinds(),['offwork','offwork']);
  host.request('configure',settings,1);
  assert.equal(host.status().focusAt,Date.now()+60000);
  c.line('command','mute');
  assert.equal(host.status().mutedUntil,new Date(2026,11,16).getTime());
  t.mock.timers.tick(60000);
  host.request('unmute');
  assert.equal(host.status().mutedUntil,undefined);
  t.mock.timers.tick(1000);
  assert.equal(c.noticeKinds().length,2);
  host.request('configure',settings,1);
  host.request('configure',settings,0);
  t.mock.timers.tick(60000);
  assert.equal(c.noticeKinds().length,2);
  host.request('configure',settings,1);
  t.mock.timers.tick(60000);
  assert.deepEqual(c.noticeKinds(),['offwork','offwork','focus']);
  assert.ok(c.messages.every(m=>!('offworkAt' in m)&&!('focusAt' in m)&&!('profile' in m)));
});

test('agent signals are opt-in, anonymous, hidden when idle and removed after a decision',t=>{
  const {host,start}=setup(t);
  const c=start();
  const done=seq=>host.observe(session,event(seq,'turn/end',{turn:3,reason:{kind:'completed'}}));
  done(2);
  assert.deepEqual(c.noticeKinds(),[]);
  host.request('configure',{...options,agent:true});
  host.observe(session,event(3,'approval/asked',{id:'ephemeral',reason:'not for display'}));
  t.mock.timers.tick(1500);
  assert.deepEqual(c.messages.at(-1),{type:'notice',kind:'approval'});
  host.request('snooze');
  host.observe(session,event(4,'approval/decided',{id:'ephemeral'}));
  t.mock.timers.tick(300000);
  host.request('hide');
  done(5);
  host.request('show');
  assert.deepEqual(c.noticeKinds(),['approval']);
  done(6);
  assert.deepEqual(c.messages.at(-1),{type:'notice',kind:'done'});
  assert.doesNotMatch(JSON.stringify(c.messages),/ephemeral|not for display|demo-local/);
});

test('missing or stuck helpers fall back cleanly and late output cannot replace a retry',t=>{
  const {host,bridge,children,start}=setup(t);
  const launch=bridge.launch;
  bridge.available=()=>false;
  bridge.launch=()=>{throw Error('private local path');};
  assert.equal(host.status().available,false);
  const failure=host.request('invite',options);
  assert.equal(failure.state,'failed');
  assert.equal(failure.reason,'launch');
  assert.doesNotMatch(JSON.stringify(failure),/private local path/);
  bridge.available=()=>true;bridge.launch=launch;
  host.request('invite',options);
  const old=children[0];
  t.mock.timers.tick(10000);
  assert.equal(host.status().state,'failed');
  assert.equal(host.status().reason,'launch');
  assert.deepEqual(old.messages.at(-1),{type:'quit'});
  const current=start();
  old.line('ready');old.line('command','back');
  t.mock.timers.tick(1800);
  assert.equal(old.signalCode,'SIGTERM');
  assert.equal(host.status().state,'desktop');
  assert.equal(current.signalCode,null);
});

test('an interrupted or oversized companion stream restores the aquarium and stops the clock',t=>{
  const {host,start}=setup(t);
  for(const breakPipe of [
    c=>c.stdout.write('x'.repeat(16385)),
    c=>c.stdout.emit('end'),
    c=>c.emit('close'),
    c=>c.stdout.emit('error',Error('pipe closed')),
    c=>c.stdin.emit('error',Error('pipe closed')),
    c=>c.emit('error',Error('disconnected')),
    c=>c.finish()
  ]){
    const c=start();
    host.request('configure',options,1);
    breakPipe(c);
    assert.equal(host.status().state,'failed',breakPipe.toString());
    assert.equal(host.status().reason,'disconnected');
    assert.equal(host.status().focusAt,undefined);
    t.mock.timers.tick(60000);
    assert.deepEqual(c.noticeKinds(),[]);
  }
});

test('back during launch never hands off to a late ready signal and disables reminders before retry',t=>{
  const {host,children,start}=setup(t);
  host.request('invite',{...options,agent:true});
  const old=children[0];
  host.request('back');
  old.line('ready');
  assert.equal(host.status().state,'home');
  const current=start({agent:true});
  host.observe(session,event(7,'approval/asked',{id:'pending'}));
  host.request('configure',options);
  t.mock.timers.tick(2000);
  assert.equal(host.status().state,'desktop');
  assert.equal(host.status().settings.agent,false);
  assert.deepEqual(current.noticeKinds(),[]);
  host.request('configure',options,1);
  host.request('hide');
  t.mock.timers.tick(120000);
  host.request('show');
  t.mock.timers.tick(2000);
  assert.deepEqual(current.noticeKinds(),[]);
});

test('the harbour works outside the helper and independently of notifications; snapshots contain no session fields',t=>{
  const {host}=setup(t);
  host.request('configure',{...options,port:true});
  const first={...session,id:'private-id'};
  host.observe(first,event(3,'turn/start',{turn:1,title:'not public'}));
  assert.equal(host.status().port.state,'working');
  const second={...session,id:'other'};
  host.observe(second,event(3,'turn/start',{turn:2}));
  assert.equal(host.status().port.count,2);
  host.observe(first,event(4,'approval/asked',{id:'ask',message:'not public'}));
  t.mock.timers.tick(1600);
  assert.equal(host.status().port.state,'approval');
  assert.doesNotMatch(JSON.stringify(host.status()),/private-id|not public|other/);
  host.request('configure',options);
  assert.equal(host.status().port,undefined);
});

test('only owned accessories and eligible clothes can reach the desktop, with local-only cues',t=>{
  const {host,closet,start}=setup(t);
  for(const change of [{outfit:'surf'},{toy:'bed'},{collar:'hat'},{outfit:'researcher'},{outfit:'pearl'}]){
    assert.throws(()=>host.request('invite',{...options,...change}),/available/);
  }
  Object.assign(closet,wardrobe([{id:'dialogues.100'}],['partner-surf','partner-bed','partner-hat'],{days:100,chapters:3,dates:['2026-07-08','2026-12-15']}));
  const child=start({outfit:'surf',toy:'bed',collar:'hat',coat:'calico'});
  assert.deepEqual(child.messages.at(-1).daily,{days:100,coat:'calico',toy:'bed',collar:'hat'});
  for(const outfit of ['pearl','polar','beach','researcher','captain'])host.request('configure',{...options,outfit});
  host.progress(100,10,[]);
  host.progress(100,10,['a']);
  assert.deepEqual(child.messages.at(-1),{type:'daily',kind:'fish'});
  host.progress(100,11);
  assert.deepEqual(child.messages.at(-1),{type:'daily',kind:'badge'});
  host.request('motion',{...options,motion:'brush'});
  assert.deepEqual(child.messages.at(-1),{type:'daily',kind:'brush'});
});

test('settling a hidden newcomer elicits a single greeting even if later displayed',async t=>{
  const {rpc,start,service}=setup(t);
  const child=start();
  Object.assign(service.engine,{
    view:()=>({metrics:{days:3},earned:[]}),setPreferences:value=>value,aquariumStatus:()=>({})
  });
  const update=(selected,settled)=>rpc({type:'set-aquarium',aquarium:{selected,settled}});
  await update(['whale'],undefined);
  const greetings=()=>child.messages.filter(m=>m.type==='daily'&&m.kind==='fish').length;
  assert.equal(greetings(),0);
  await update(['whale'],['whale','clownfish']);
  assert.equal(greetings(),1);
  await update(['whale','clownfish'],['whale','clownfish']);
  assert.equal(greetings(),1);
});

test('desktop RPC validates the persona outfit receipt even if a badge exists or rare is asserted',async t=>{
  const {closet,rpc,children}=setup(t);
  const configure=outfit=>rpc({...invite,action:'configure',options:{...options,outfit,rare:true}});
  Object.assign(closet,wardrobe([{id:'mbti.intj'}]));
  await assert.rejects(configure('mbti-intj'),/not available/);
  await assert.rejects(configure('mbti-xxxx'));
  Object.assign(closet,wardrobe([{id:'mbti.intj'}],['partner-mbti-intj']));
  assert.equal((await configure('mbti-intj')).state,'home');
  await assert.rejects(configure('mbti-intp'),/not available/);
  assert.equal(children.length,0);
});
