import test from 'node:test';
import assert from 'node:assert/strict';
import {makeInsight} from '../src/year-insights.ts';
import {PERSONA_CODES,personaFor,personaNote} from '../src/year-personas.ts';
import {voyageYears} from '../src/voyage-year.ts';

// Build observations through the same year projection used for real sessions.
// Repeat a tool in one round to distinguish a count of calls from a count of rounds.
function observed(hours,{threads=1,calls=[]}={}){
 const rounds=hours.map((hour,i)=>({
  time:Date.UTC(2026,0,1+i,hour),session:'confidential-thread-'+(i%threads),
  tools:calls[i]?.map(name=>'private__'+name)
 }));
 return voyageYears('2026-12-31',t=>new Date(t).toISOString().slice(0,10),[],[],rounds,[],{chapters:[]},'UTC',Date.UTC(2026,11,31))[0];
}

const codes='INTJ INTP ENTJ ENTP INFJ INFP ENFJ ENFP ISTJ ISFJ ESTJ ESFJ ISTP ISFP ESTP ESFP'.split(' ');
const names='深海建筑师 星图学者 舰队指挥官 奇想发明家 灯塔引路人 鲸歌诗人 潮汐领航员 珊瑚探险家 航海记录官 珍珠守护者 港湾总督 海湾招待官 潜航技师 浪花画师 急流舵手 海星乐手'.split(' ');
const opposite={E:'I',I:'E',S:'N',N:'S',T:'F',F:'T',J:'P',P:'J'};

test('the atlas contains exactly sixteen distinct, stable, localized profiles',()=>{
 assert.deepEqual(PERSONA_CODES,codes);
 assert.deepEqual(codes.map(code=>personaFor(code).name),names);
 for(const en of [false,true]){
  const profiles=codes.map(code=>personaFor(code,en));
  for(const field of ['name','phrase','hint']){
   assert.equal(new Set(profiles.map(p=>p[field])).size,16);
  }
  assert.match(personaNote(en),/MBTI/);
 }
});

for(const code of codes)test('real yearly aggregates reach '+code+' in both languages',()=>{
 const y=observed(code[3]==='J'?[8,9,10,11,12,13,16,17]:[0,3,6,9,12,15,18,21],{
  threads:code[0]==='E'?4:2,
  calls:Array.from({length:code[2]==='T'?6:2},()=>code[1]==='N'?['read','search','bash']:['write','run','list'])
 });
 const original=structuredClone(y);
 for(const en of [false,true]){
  const p=makeInsight(y,en);
  assert.equal(p.code,code);
  assert.equal(p.axes.length,4);
  assert.equal(p.axes.map(a=>a.letter).join(''),code);
  assert.equal(p.axes.map(a=>a.other).join(''),[...code].map(letter=>opposite[letter]).join(''));
  const role=personaFor(code,en);
  for(const key of ['name','phrase','hint'])assert.equal(p[key],role[key]);
  for(const field of [p.name,p.phrase,p.hint,p.proof,...p.axes.flatMap(a=>[a.label,a.proof])]){
   assert.equal(/[\u4e00-\u9fff]/.test(field),!en);
   assert.doesNotMatch(field,/private|confidential|undefined|NaN|Infinity/);
  }
  for(const a of p.axes)assert.match(a.proof,/\d/);
 }
 assert.deepEqual(y,original);
});

test('incomplete time or thread data preserves the starter instead of inventing letters',()=>{
 const y=observed([0,1,2,3]);
 for(const partial of [undefined,{...y.log,sessions:0},{...y.log,hours:Array(24).fill(0)}]){
  const p=makeInsight({...y,log:partial});
  assert.equal(p.code,'00');
  assert.deepEqual(p.axes,[]);
  assert.match(p.proof,/不完整/);
 }
});

test('without classified calls the longest thread serves as the explicit fallback',()=>{
 for(const calls of [[],[['read','write']],[['misc']]]){
  const short=makeInsight(observed([10,11,12],{calls}));
  const long=makeInsight(observed([10,11,12,13],{calls}));
  assert.equal(short.code,'ISFJ');
  assert.equal(long.code,'INFJ');
  assert.match(short.axes[1].proof,/最长会话.*3/);
  assert.match(long.axes[1].proof,/最长会话.*4/);
 }
});

test('delegation needs three calls and eight percent, one burst still counts as a single tool round',()=>{
 const type=(delegates,reads)=>makeInsight(observed([10,11,12,13],{
  calls:[[...Array(delegates).fill('spawn_agent'),...Array(reads).fill('read')]]
 }));
 assert.equal(type(2,1).code,'INFJ');
 assert.equal(type(3,35).code,'INFJ');
 assert.equal(type(4,46).code,'ENFJ');
 assert.match(type(4,46).axes[0].proof,/4.*8%/);
 assert.match(type(4,46).axes[2].proof,/1.*25%/);
});

test('six-hour concentration wraps midnight, includes exactly sixty percent and resolves ties deterministically',()=>{
 const midnight=makeInsight(observed([22,23,3,9,15]));
 assert.equal(midnight.code[3],'J');
 assert.match(midnight.axes[3].proof,/22:00–04:00.*60%/);
 const dispersed=makeInsight(observed([22,23,4,10,16]));
 assert.equal(dispersed.code[3],'P');
 assert.match(dispersed.axes[3].proof,/18:00–24:00.*40%/);
 const ties=makeInsight(observed([0,6,12,18]));
 assert.equal(ties.code[3],'P');
 assert.match(ties.axes[3].proof,/00:00–06:00.*25%/);
});

test('half of rounds with verified calls selects T and exactly three rounds per thread stays I',()=>{
 const y=observed([10,11,12,13,14,15],{threads:2,calls:[['write'],['run'],['read']]});
 const p=makeInsight(y);
 assert.equal(p.code,'ISTJ');
 assert.deepEqual(makeInsight({...y,tokens:999_999_999,badges:91,fish:160,year:2048}),p);
});
