import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Context} from '@deepseek-ai/cordis';
import {WhaleTrail} from '../lib/index.js';
import {Engine} from '../src/engine.ts';
import {AnnualPricing,titleText} from '../src/year-usage.ts';
import {equivalent,money,peakAt,pricingNote,tariff,taskName} from '../src/year-spend.ts';
import {requestSchema} from '../src/remote.ts';

const at=(hhmm,date='2026-07-06')=>Date.parse(date+'T'+hhmm+':00+08:00');
const off=at('20:00'),peak=at('10:00'),boundary=at('00:00','2027-01-01');
const million=1_000_000;
const fixture=(t,zone='Asia/Shanghai')=>{
 const dir=mkdtempSync(join(tmpdir(),'whale-spend-'));
 const e=new Engine(join(dir,'sample.sqlite'),{profileId:'qa',timezone:zone,now:()=>boundary+1000});
 t.after(()=>{e.close();rmSync(dir,{recursive:true,force:true});});
 return e;
};
function replies(tokens,model='deepseek-flash',time=off){
 return ['assistant/message',{message:{source:{kind:'model',model},content:'private-reply'},usage:typeof tokens==='number'?{totalTokens:tokens}:tokens},time];
}
const events=(...triples)=>triples.map(([type,data,time=off],seq)=>({type,data,seq,time}));
const title=name=>['session/title',{title:name,source:{kind:'user'}}];
const sample=usage=>({type:'chunk',chunk:{type:'usage',usage}});
const input=n=>({inputTokens:n,outputTokens:0});
const output=n=>({inputTokens:0,outputTokens:n});
const lines=(session,tokens=100)=>({session,root:session,time:off,tokens,seq:0,type:'assistant/message'});

// Mimic only the supported persistence surface. A rejected read still owns a handle.
function store(logs){
 const opens=[],closed=[],reads=[];
 const history={
   list:async()=>Object.entries(logs).map(([id,v])=>({header:{id},revision:v.revision??'rev-1',formatStatus:v.status})),
   open:async(id,access)=>{
    opens.push([id,access]);
    const v=logs[id];
    if(!v||v.failOpen)throw Error('private-open-error');
    return {header:{id:v.returnId??id},inheritedEventCount:v.inherited??0,
     async read(offset=0,length=Number.MAX_SAFE_INTEGER){
      reads.push([id,offset]);
      if(v.failRead)throw Error('private-read-error');
      return {events:v.events.slice(offset,offset+length)};
     },
     async close(){closed.push(id);if(v.failClose)throw Error('private-close-error');}
    };
   }
 };
 return {history,opens,closed,reads};
}

test('spend uses fixed Beijing peak windows with right-open boundaries, weekends and holidays',()=>{
 for(const [h,expected] of [['08:59',false],['09:00',true],['11:59',true],['12:00',false],
  ['13:59',false],['14:00',true],['17:59',true],['18:00',false],['23:59',false]])
  assert.equal(peakAt(at(h)),expected,h);
 for(const date of ['2026-07-04','2026-07-05','2026-01-01','2026-02-18','2026-10-07','2027-02-09'])
  assert.equal(peakAt(at('10:00',date)),false,date);
 assert.equal(peakAt(at('10:00','2026-10-08')),true);
});

test('tariff recognises only supported DeepSeek identifiers, including namespaced and versioned routes',()=>{
 for(const name of ['deepseek-flash','DEEPSEEK-V4.1-Flash-1017','custom/deepseek-v4-flash'])assert.equal(tariff(name),'flash');
 for(const name of ['deepseek-v4-pro','dsh/DeepSeek-V4-Pro-2026'])assert.equal(tariff(name),'pro');
 for(const name of [undefined,null,'foreign','my-deepseek-flash','deepseek-v4-project',42,{}])assert.equal(tariff(name),'unknown');
});

test('cache read, write and completion rates are separate and reasoning is never charged twice',()=>{
 const usage={inputTokens:million,cacheReadTokens:2*million,cacheWriteTokens:3*million,outputTokens:4*million,reasoningTokens:2*million};
 for(const [model,baseline] of [['flash',20.04],['pro',72.30]]){
  for(const [time,multiplier] of [[off,1],[peak,2]]){
   const result=equivalent({time,tokens:10*million},model,usage);
   assert.equal(result.units/1e8,baseline*multiplier);
   assert.deepEqual([result.assumedSplit,result.assumedModel],[0,0]);
  }
 }
});

test('a total without trustworthy buckets uses one explicit fallback; unknown routes keep valid buckets',()=>{
 const line={tokens:million,time:off};
 for(const u of [{},{totalTokens:million},{inputTokens:million},{inputTokens:0,outputTokens:40},
  {inputTokens:-5,outputTokens:million+5},{inputTokens:String(million),outputTokens:0},{...input(million),cacheReadTokens:.3}]){
  const r=equivalent(line,'pro',u);
  assert.deepEqual([r.units/1e8,r.assumedSplit,r.assumedModel],[4.5,million,0]);
 }
 const unknown=equivalent(line,'unknown',output(million));
 assert.deepEqual([unknown.units/1e8,unknown.assumedModel,unknown.assumedSplit],[4,million,0]);
 assert.match(money(.00000001),/0\.0001/);
 assert.doesNotMatch(money(0),/</);
});

test('annual spend matches the filtered ledger in each local year, ignoring imports, replays, inherited and future rows',t=>{
 const e=fixture(t);
 const log=events(
  ['turn/start',{turn:1}],['user/message',{source:{kind:'user'},content:'private-question'}],
  ['assistant/attempt',{stream:[sample(input(123))]}],
  ['assistant/message',{turn:1,message:{source:{kind:'model',provider:'deepseek-chat-export'},content:'imported'},usage:{totalTokens:500}}],
  ['turn/end',{turn:1,reason:{kind:'completed'}}],
  ['turn/start',{turn:2}],replies(432),
  ['turn/end',{turn:2,reason:{kind:'error',error:{code:'DEEPSEEK_EXPORT_ERROR'}}}],
  ['turn/start',{turn:3}],replies(51,'deepseek-flash',boundary-1),
  ['compaction/summary',{usage:input(13),model:'deepseek-v4-pro'},boundary],
  ['assistant/attempt',{stream:[sample(output(23))]},boundary+100],
  replies(undefined),replies(0),replies(9999,'deepseek-flash',boundary+301001)
 );
 e.ingest('original',log);e.ingest('original',log);
 e.ingest('duplicate',log,{parentSession:'original',inheritedEventCount:log.length});
 const yearly=e.view().years;
 for(const [year,want] of [[2025,0],[2026,51],[2027,36]]){
  const charges=e.annualUsage(year);
  assert.equal(charges.reduce((n,r)=>n+r.tokens,0),want);
  assert.equal(yearly.find(y=>y.year===year)?.tokens??0,want);
  assert.ok(charges.every(r=>r.session==='original'&&r.root==='original'&&r.tokens>0));
 }
});

test('selection follows profile timezone even when Beijing pricing falls in another civil year',t=>{
 const e=fixture(t,'America/Los_Angeles');
 e.ingest('time-test',events(replies(input(12),'deepseek-flash',boundary)));
 assert.deepEqual(e.annualUsage(2026).map(r=>r.tokens),[12]);
 assert.deepEqual(e.annualUsage(2027),[]);
});

test('nested agents roll into their nearest independent task, forked work stays separate, and ties have stable top-three order',async t=>{
 const e=fixture(t);
 const logs={
  'root-task':{events:events(title('old'),title('Launch deck'))},
  worker:{events:events(replies(input(40)),title('secret-agent-title')),meta:{origin:'subagent',parentSession:'root-task'}},
  junior:{events:events(replies(input(20))),meta:{origin:'subagent',parentSession:'worker'}},
  fork:{events:events(title('inherited-title'),replies(input(500)),title('Forked design'),replies(input(33))),inherited:2,meta:{parentSession:'root-task',inheritedEventCount:2}},
  'a-small':{events:events(title('First tie'),replies(input(12)))},
  'z-small':{events:events(title('Last tie'),replies(input(12)))}
 };
 for(const [id,log] of Object.entries(logs))e.ingest(id,log.events,log.meta);
 const history=store(logs);
 const pricing=new AnnualPricing(history.history);
 const rows=e.annualUsage(2026);
 const result=await pricing.read(2026,rows);
 assert.deepEqual(result.tasks,[{title:'Launch deck',tokens:60},{title:'Forked design',tokens:33},{title:'First tie',tokens:12}]);
 assert.equal(result.tokens,117);
 assert.deepEqual([result.assumedModel,result.assumedSplit],[0,0]);
 assert.deepEqual(await pricing.read(2026,rows.reverse()),result);
 assert.ok(history.opens.every(([,access])=>access==='read'));
 assert.deepEqual(history.closed,history.opens.map(([id])=>id));
 assert.doesNotMatch(JSON.stringify(result),/secret-agent-title|inherited-title|root-task|junior|Last tie/);
});

test('accounting follows direct model, request context, header, compaction and last stream usage',async t=>{
 const e=fixture(t);
 const log=events(
  ['request/header',{header:{config:{model:'deepseek-v4-pro'}}}],
  ['assistant/attempt',{stream:[sample(input(1)),sample(output(million)),{type:'chunk',chunk:{type:'finish'}}]}],
  ['request/context',{model:'deepseek-flash'}],
  ['request/header',{header:{tools:[]}}],
  ['assistant/attempt',{stream:[sample(output(million)),sample(input(million))]}],
  replies(output(million),'deepseek-v4-pro'),
  ['compaction/summary',{usage:{...input(0),cacheReadTokens:million},model:'deepseek-v4-pro'}],
  replies({totalTokens:million},'deepseek-flash',peak)
 );
 e.ingest('s',log);
 const pricing=new AnnualPricing(store({s:{events:log}}).history);
 const result=await pricing.read(2026,e.annualUsage(2026));
 assert.equal(result.tokens,5*million);
 assert.equal(result.yuan,30.15); // 13.5 + 1 + 13.5 + .15 + 2
 assert.deepEqual([result.assumedModel,result.assumedSplit],[0,million]);
 assert.match(pricingNote(result,false),/未分项/);
 assert.doesNotMatch(pricingNote(result,false),/未知模型/);
});

test('titles are the latest non-inherited snapshots and never leak into the ledger, backup or general projection',async t=>{
 const e=fixture(t),log=events(
  title('private-parent'),['user/message',{source:{kind:'user'},content:'private-user-message'}],
  title('private-old-title'),replies(input(23)),title('  Optimise\n\t\u202e charts \u0000  ')
 );
 e.ingest('sid-private',log,{inheritedEventCount:1});
 const before=e.export();
 const logs={'sid-private':{events:log,inherited:1}};
 const pricing=new AnnualPricing(store(logs).history);
 const result=await pricing.read(2026,e.annualUsage(2026));
 assert.equal(result.tasks[0].title,'Optimise charts');
 assert.equal(taskName(result.tasks[0],0,false,false),'任务 01');
 assert.doesNotMatch(JSON.stringify(result),/private/);
 assert.doesNotMatch(JSON.stringify(e.view()),/private|Optimise/);
 const saved=e.export();
 for(const backup of [before,saved])assert.doesNotMatch(backup,/Optimise|private-user-message|private-reply|private-old-title/);
 logs['sid-private'].events=[...log,{seq:5,time:off,type:'session/title',data:{title:'Renamed'}}];
 assert.equal((await pricing.read(2026,e.annualUsage(2026))).tasks[0].title,'Renamed');
 logs['sid-private'].events=log.filter(ev=>ev.seq!==2&&ev.seq!==4);
 const anon=await pricing.read(2026,e.annualUsage(2026));
 assert.deepEqual(anon.tasks,[{tokens:23}]);
 assert.equal(taskName(anon.tasks[0],0,true),'Task 01');
});

test('title sanitization caps complete Unicode points and rejects empty or malformed names',()=>{
 for(const raw of [undefined,45,[],null,'\t\u2066\r\n'])assert.equal(titleText(raw),undefined);
 assert.equal(titleText('🐳'.repeat(121)),'🐳'.repeat(120));
});

test('closed, migrated, missing and stale histories keep totals without reading a different session',async()=>{
 const logs={
   absent:{failOpen:true},
   closed:{failRead:true},
   moved:{returnId:'private-wrong-id',events:events(title('private-other'))},
   migrating:{status:'migration-required',events:events(title('private-never'))},
   changedTime:{events:events(replies(output(100),'deepseek-v4-pro',off-1))},
   changedType:{events:events(['compaction/summary',{model:'deepseek-v4-pro',usage:output(100)}])},
   inherited:{events:events(replies(output(100),'deepseek-v4-pro')),inherited:1},
 };
 const h=store(logs);
 const result=await new AnnualPricing(h.history).read(2026,[...Object.keys(logs),'missing'].map(id=>lines(id)));
 assert.deepEqual([result.tokens,result.assumedSplit,result.assumedModel,result.yuan],[800,800,800,.0008]);
 assert.ok(h.opens.every(([id,access])=>access==='read'&&!['missing','migrating'].includes(id)));
 assert.deepEqual(h.closed.sort(),['closed','moved','changedTime','changedType','inherited'].sort());
 assert.ok(!h.reads.some(([id])=>id==='moved'));
 assert.doesNotMatch(JSON.stringify(result),/private|title/);
});

test('unavailable persistence reports the assumed cost without suppressing work or inventing titles',async()=>{
 for(const history of [undefined,{async list(){throw Error('private-error');}}]){
  const pricing=new AnnualPricing(history);
  const s=await pricing.read(2026,[lines('private-thread',million)]);
  assert.deepEqual(s,{year:2026,tokens:million,yuan:1,assumedSplit:million,assumedModel:million,tasks:[{tokens:million}]});
  assert.match(pricingNote(s,true),/Flash/);
  assert.match(pricingNote(s,true),/uncached/i);
 }
 const empty=await new AnnualPricing({list:()=>assert.fail('unnecessary lookup')}).read(2026,[]);
 assert.deepEqual(empty,{year:2026,tokens:0,yuan:0,assumedModel:0,assumedSplit:0,tasks:[]});
});

test('cost cache changes with revisions, title rows always refresh, and a disposed reader stops opening handles',async()=>{
 const logs=Object.fromEntries(['a','b','c','d'].map(id=>[id,{events:events(replies(input(million)),title(id))}]));
 const l=Object.keys(logs).map(id=>lines(id,million));
 const h=store(logs),pricing=new AnnualPricing(h.history);
 assert.equal((await pricing.read(2026,l)).yuan,4);
 await pricing.read(2026,l);
 assert.equal(h.opens.filter(([id])=>id==='d').length,1);
 assert.equal(h.opens.filter(([id])=>id==='a').length,2);
 logs.d={revision:'rev-2',events:events(replies(output(million)))};
 assert.equal((await pricing.read(2026,l)).yuan,7);
 const before=h.opens.length;
 await assert.rejects(new AnnualPricing(h.history,()=>true).read(2026,l),/disposed/i);
 assert.equal(h.opens.length,before);
});

test('the year-spend RPC accepts a bounded civil year and profile only, never caller-supplied names or sessions',()=>{
 const valid={type:'year-spend',year:2026,profile:'preview-a'};
 assert.deepEqual(requestSchema.parse(valid),valid);
 for(const patch of [{profile:undefined},{profile:'../private'},{year:'2026'},{year:2026.1},{year:1969},
   {year:10000},{session:'other'},{title:'private'},{tokens:99},{route:'deepseek-v4-pro'}])
   assert.equal(requestSchema.safeParse({...valid,...patch}).success,false);
});

test('mixed yearly usage is priced line by line and reconciles with one ranked task, avoiding a blended rate',async t=>{
 const e=fixture(t),log=events(
   title('Annual review'),
   replies({inputTokens:250_000,outputTokens:100_000,cacheReadTokens:650_000},'deepseek-flash',peak),
   replies({inputTokens:250_000,outputTokens:100_000,cacheReadTokens:650_000},'deepseek-v4-pro',off),
   replies({inputTokens:250_000,outputTokens:100_000,cacheReadTokens:650_000},'deepseek-v4-pro',boundary),
   replies(undefined)
 );
 e.ingest('x',log);
 const h=store({x:{events:log}});
 const pricing=new AnnualPricing(h.history);
 const a=await pricing.read(2026,e.annualUsage(2026)),b=await pricing.read(2027,e.annualUsage(2027));
 assert.deepEqual(a.tasks,[{title:'Annual review',tokens:2*million}]);
 assert.deepEqual(b.tasks,[{title:'Annual review',tokens:million}]);
 assert.equal(a.yuan,3.8985);
 assert.equal(b.yuan,2.5725);
 assert.equal(a.tokens+b.tokens,e.view().metrics.tokens);
 assert.equal(a.assumedModel+a.assumedSplit+b.assumedModel+b.assumedSplit,0);
});

test('a failure on handle close never escapes to the annual UI or prevents other ranked tasks',async()=>{
 const h=store({a:{events:events(replies(output(10))),failClose:true},b:{events:events(replies(output(30)),title('Verified'))}});
 const result=await new AnnualPricing(h.history).read(2026,[lines('a',10),lines('b',30)]);
 assert.equal(result.tokens,40);
 assert.deepEqual(result.tasks[0],{tokens:30,title:'Verified'});
 assert.doesNotMatch(JSON.stringify(result),/private/);
 assert.deepEqual(h.closed,['a','b']);
});

test('host resolves ranked titles on demand, rejecting profile changes and respecting disabled history',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'whale-spend-rpc-'));
 const year=2025;
 const profile='qa',entry=events(
   ['session/title',{title:'Annual task name'},at('20:00','2025-07-06')],
   replies(output(million),'deepseek-v4-pro',at('20:00','2025-07-06'))
 );
 const request={type:'year-spend',profile,year};
 const enabled=store({task:{events:entry}});
 const ctx=new Context();
 ctx.provide('sessionPersistence',enabled.history);
 const service=new WhaleTrail(ctx,{dataRoot:join(dir,'a'),profileId:profile,timezone:'Asia/Shanghai',scanHistory:true});
 const disabled=store({task:{events:entry}});
 const smallCtx=new Context();
 smallCtx.provide('sessionPersistence',disabled.history);
 const privateService=new WhaleTrail(smallCtx,{dataRoot:join(dir,'b'),profileId:profile,timezone:'Asia/Shanghai',scanHistory:false});
 t.after(async()=>{
   for(const c of [ctx,smallCtx])await c.fiber.dispose();
   rmSync(dir,{recursive:true,force:true});
 });
 const snapshot=await service.request({type:'snapshot'});
 assert.doesNotMatch(JSON.stringify(snapshot),/Annual task name|private-reply/);
 assert.equal(enabled.opens.length,1);
 await assert.rejects(service.request({...request,profile:'not-qa'}),/profile changed/);
 assert.equal(enabled.opens.length,1);
 const report=await service.request(request);
 assert.deepEqual(report.tasks,[{title:'Annual task name',tokens:million}]);
 assert.equal(report.yuan,13.5);
 assert.deepEqual(enabled.closed,['task','task']);
 assert.doesNotMatch(JSON.stringify(await service.request({type:'backup'})),/Annual task name|private-reply/);
 privateService.engine.ingest('task',entry);
 const local=await privateService.request(request);
 assert.equal(local.assumedModel,million);
 assert.equal(local.assumedSplit,million);
 assert.deepEqual(local.tasks,[{tokens:million}]);
 assert.deepEqual(disabled.opens,[]);
});


test('an old missing settlement can be enriched from the final stream chunk without stacking or replacing totals',t=>{
 const e=fixture(t);
 const entry=stream=>events(['assistant/message',{turn:0,step:0,message:{content:'ok'},stream}]);
 const missing=entry([]),full=entry([sample(input(10)),sample(input(23))]);
 e.ingest('recover',missing);e.ingest('recover',full);e.ingest('recover',missing);
 assert.equal(e.view().metrics.tokens,23);
 assert.equal(e.view().metrics.missingUsage,0);
 assert.throws(()=>e.ingest('recover',entry([sample(input(22))])),/conflict/);
 const direct=entry([sample(input(50))]);direct[0].data.usage=input(6);
 e.ingest('direct',direct);
 assert.equal(e.annualUsage(2026).reduce((a,l)=>a+l.tokens,0),29);
});

test('very long sessions are priced in bounded slices and the last title wins',async t=>{
 const e=fixture(t);
 const log=events(['request/context',{model:'deepseek-v4-pro'}],title('prior'),...Array(512).fill(['metadata',{}]),['assistant/attempt',{stream:[sample(input(1000000))]}],title('Final task'));
 e.ingest('one',log);
 const h=store({one:{events:log}});
 const report=await new AnnualPricing(h.history).read(2026,e.annualUsage(2026));
 assert.equal(report.yuan,4.5);
 assert.equal(report.tasks[0].title,'Final task');
 assert.deepEqual(h.reads.map(v=>v[1]),[0,256,512]);
});

test('a replaced session with the same id cannot supply another task’s title or rates',async()=>{
 const logs={
  absent:{events:events(title('private-missing'))},
  changedTime:{events:events(replies(input(100),'deepseek-v4-pro',off+1),title('private-time'))},
  changedAmount:{events:events(replies(input(101),'deepseek-v4-pro'),title('private-tokens'))}
 };
 const s=await new AnnualPricing(store(logs).history).read(2026,Object.keys(logs).map(id=>lines(id)));
 assert.deepEqual(s.tasks,[{tokens:100},{tokens:100},{tokens:100}]);
 assert.equal(s.assumedModel,300);
 assert.equal(s.assumedSplit,300);
 assert.doesNotMatch(JSON.stringify(s),/private-/);
});

test('annual estimates follow the exact usage chunk used by the ledger, even with trailing incomplete fragments',async t=>{
 const e=fixture(t);
 const log=events(
   ['request/context',{model:'deepseek-v4-pro'}],
   ['assistant/message',{usage:{},stream:[sample(output(million)),sample({})]}],
   ['assistant/attempt',{usage:input(million),stream:[sample(output(million)),sample({inputTokens:0})]}],
   title('Stream totals')
 );
 e.ingest('s',log);
 const result=await new AnnualPricing(store({s:{events:log}}).history).read(2026,e.annualUsage(2026));
 assert.deepEqual(result.tasks,[{title:'Stream totals',tokens:2*million}]);
 assert.equal(result.yuan,27);
 assert.equal(result.assumedModel+result.assumedSplit,0);
});
