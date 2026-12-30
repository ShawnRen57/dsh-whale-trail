import assert from 'node:assert/strict';
import test from 'node:test';
import {Context} from '@deepseek-ai/cordis';
import {requestSchema} from '../src/remote.ts';
import {voyageYears} from '../src/voyage-year.ts';
import {tideStory,letterFacts} from '../src/year-tide.ts';
import {AnnualLetter,parseVerse} from '../src/letter-model.ts';

const date=t=>new Date(t).toISOString().slice(0,10);
const days=['2025-12-31','2026-01-01','2026-01-22'];
const rounds=Array.from({length:11},(_,i)=>({
 time:Date.parse(days[i<5?1:2])+i,session:i===10?'other':'sensitive-project',
 tools:i<6?[]:['internal.edit','private.shell','agent.delegate']
}));
const data=(r,counts)=>voyageYears(days.at(-1),date,days,[],r,[],{chapters:[]},'UTC',Date.parse('2026-02-01'),counts);

test('return intervals, follow-ups and tool windows are chronological, scoped to one year and disjoint',()=>{
 const counts={};
 const [y,last]=data([...rounds,{time:Date.parse(days[0]),session:'sensitive-project'}].reverse(),counts);
 const d=y.log.depth;
 assert.deepEqual(d.returnVisit,{from:days[1],to:days[2],elapsed:21});
 assert.deepEqual(d.focus,{start:days[1],end:days[2],days:2,rounds:10});
 assert.deepEqual([d.multiDay,d.fivePlus,d.linked,d.delegated],[1,1,5,5]);
 assert.deepEqual(d.bookends,{size:5,early:0,late:5});
 assert.deepEqual(counts,{[days[0]]:1,[days[1]]:5,[days[2]]:6});
 assert.equal(last.log.depth.returnVisit,undefined);
 assert.equal(data(rounds.slice(0,9))[0].log.depth.bookends,undefined);
 assert.equal(data(rounds.map(r=>({...r,time:rounds[0].time})))[0].log.depth.bookends,undefined);
 const story=tideStory(y);
 assert.deepEqual(story.keywords.map(k=>k.word),['回航','深潜','并肩']);
 assert.match(story.verse.lines[1],/21 天/);
 assert.match(tideStory(y,true).intro,/21 days/);
 assert.doesNotMatch(JSON.stringify(y),/sensitive|internal|private/);
 assert.equal(tideStory(data([])[0]).verse.lines.length,4);
 assert.match(letterFacts(y),/^年份 · 2026/);
 assert.doesNotMatch(letterFacts({...y,profile:'sensitive',tasks:['private']}),/sensitive|internal|private|2026-01/);
});

const poem={lines:['潮汐','岸','一扇窗','一盏灯'],wish:'愿有回声。'};
const request={type:'year-letter',profile:'sample',year:2026,english:false};
test('only user-confirmed statistics are sent once to the previewed model and never to another route',async t=>{
 const ctx=new Context();
 t.after(()=>ctx.fiber.dispose());
 const host=new AnnualLetter(ctx);
 const y=data(rounds)[0];
 assert.equal(host.preview(y,false),null);
 let provider='testing',options,preparations=0,reply=JSON.stringify(poem);
 ctx.provide('agentDefaultModel',{currentSelection:()=>({provider,model:'small'})});
 ctx.provide('llm',{prepareCall:async(route,signal,configure)=>{
  assert.deepEqual(configure({},{}),{});
  assert.deepEqual(configure({},{reasoning:{efforts:[{id:'light'}]}}),{reasoningEffort:'light'});
  preparations++;
  assert.equal(signal.aborted,false);
  assert.equal(route.provider,'testing');
  return {config:{},async *stream(opts){
    options=opts;
    yield {type:'text-delta',index:0,text:reply.slice(0,10)};
    yield {type:'block-end',index:0,block:{type:'text',text:reply}};
    yield {type:'finish',reason:{kind:'stop'}};
  }};
 }});
 assert.equal(host.preview(data([])[0],false),null);
 const info=host.preview(y,false);
 assert.equal(preparations,0);
 assert.equal(requestSchema.safeParse({...request,ticket:info.ticket}).success,true);
 for(const bad of [{prompt:'free'},{ticket:'x'},{facts:'private'},{model:'other'}])
  assert.equal(requestSchema.safeParse({...request,...bad}).success,false);
 assert.equal(await host.compose(y,true,info.ticket),null);
 assert.deepEqual(await host.compose(y,false,info.ticket),poem);
 assert.equal(preparations,1);
 assert.equal(options.messages.length,1);
 assert.deepEqual(options.messages[0].content,[{type:'text',text:info.facts}]);
 assert.doesNotMatch(JSON.stringify(options),/sensitive-project|private|internal|2026-01|sessionId|tools":/);
 assert.equal(await host.compose(y,false,info.ticket),null);
 const changed=host.preview(y,false);
 provider='other';
 assert.equal(await host.compose(y,false,changed.ticket),null);
 provider='testing';
 assert.equal(await host.compose({...y,days:7},false,host.preview(y,false).ticket),null);
 assert.equal(preparations,1);
 reply='invalid';
 assert.equal(await host.compose(y,false,host.preview(y,false).ticket),null);
 const ticket=host.preview(y,true).ticket;
 host.stop();
 assert.equal(await host.compose(y,true,ticket),null);
});

test('untrusted poem content cannot embed markup, links, hidden controls or extra lines',()=>{
 assert.deepEqual(parseVerse(JSON.stringify({...poem,unwanted:'ignored'}),false),poem);
 for(const wish of ['https://x','<a>','a\nb','\u202eABC','过'.repeat(63)])assert.throws(()=>parseVerse(JSON.stringify({...poem,wish}),false));
 assert.throws(()=>parseVerse(JSON.stringify({...poem,lines:['one']}),true));
});
test('closing the host releases the pending user request even when the model ignores cancellation',async()=>{
 const y=data(rounds)[0];
 const provider={currentSelection:()=>({provider:'test',model:'test'})};
 const host=new AnnualLetter({get:name=>name==='llm'?{prepareCall:()=>new Promise(()=>{})}:provider});
 const result=host.compose(y,false,host.preview(y,false).ticket);
 host.stop();
 assert.equal(await result,null);
});
