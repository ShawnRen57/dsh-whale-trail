import {randomUUID} from 'node:crypto';
import type {VoyageYear} from './voyage-year.ts';
import {letterFacts,type Verse} from './year-tide.ts';
export interface LetterPreview { ticket:string; model:string; facts:string; }
type Chunk={type:string;index:number;text?:string;reason?:{kind:string};block?:{type:string;text:string}};
type Llm={prepareCall(route:{provider:string;model:string;maxTokens:number},signal:AbortSignal,configure:(controls:object,model:{reasoning?:{efforts?:{id:string}[]}})=>object):Promise<{
 config:object;stream(options:object):AsyncIterable<Chunk>
}>};
type Services={get?(name:string):unknown};
function route(ctx:Services){
 const model=ctx.get?.('agentDefaultModel') as {currentSelection?():{provider:string;model:string}}|undefined;
 const llm=ctx.get?.('llm') as Llm|undefined;
 const selected=model?.currentSelection?.();
 if(!llm?.prepareCall||!selected?.provider||!selected.model)throw Error('Unavailable');
 return {llm,provider:selected.provider,model:selected.model};
}

export function parseVerse(raw:string,en:boolean):Verse {
 const body=raw.trim().replace(/^\x60{3}(?:json)?\s*/i,'').replace(/\s*\x60{3}$/,'');
 const result=JSON.parse(body);
 function line(text:unknown,max:number){
  if(typeof text!=='string'||!text.trim()||Array.from(text.trim()).length>max||/[\u0000-\u001f\u007f<>\u202a-\u202e\u2066-\u2069]|https?:|www\./i.test(text))throw Error('Unexpected text');
  return text.trim();
 }
 if(!Array.isArray(result.lines)||result.lines.length!==4)throw Error('Expected four lines');
 return {lines:result.lines.map((s:unknown)=>line(s,en?62:30)),wish:line(result.wish,en?136:62)};
}

// No free-form prompts, credentials, session IDs, chat context, tools or writes.
export class AnnualLetter {
 private readonly ctx:Services;
 private pending?:LetterPreview & {year:number;en:boolean;expires:number;provider:string;modelId:string};
 private controller?:AbortController;
 constructor(ctx:unknown){this.ctx=ctx as Services;}
 stop(){this.controller?.abort();this.pending=undefined;}
 preview(y:VoyageYear,en:boolean):LetterPreview|null {
  if(!y.dialogues||!y.log||this.controller)return null;
  try{
   const {provider,model}=route(this.ctx);
   const preview={ticket:randomUUID(),model:provider+' / '+model,facts:letterFacts(y,en)};
   this.pending={...preview,year:y.year,en,provider,modelId:model,expires:Date.now()+300000};
   return preview;
  }catch{return null;}
 }
 async compose(y:VoyageYear,en:boolean,ticket:string):Promise<Verse|null>{
  const p=this.pending;
  if(!p||p.ticket!==ticket||p.year!==y.year||p.en!==en||p.expires<Date.now()||this.controller)return null;
  this.pending=undefined;
  const controller=this.controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),45000);
  const signal=controller.signal;
  // Some adapters take time to settle after an abort. Bound the RPC as well as the provider call.
  const aborted=new Promise<null>(resolve=>signal.addEventListener('abort',()=>resolve(null),{once:true}));
  try{return await Promise.race([aborted,this.write(y,en,p,signal)]);}
  catch{return null;}
  finally{clearTimeout(timeout);this.controller=undefined;}
 }
 private async write(y:VoyageYear,en:boolean,p:LetterPreview&{provider:string;modelId:string},signal:AbortSignal){
   const {llm,provider,model}=route(this.ctx);
   if(provider!==p.provider||model!==p.modelId||!y.log||!y.dialogues||letterFacts(y,en)!==p.facts)return null;
   const call=await llm.prepareCall({provider,model,maxTokens:1200},signal,(controls,info)=>{
    const effort=info.reasoning?.efforts?.[0]?.id;
    return effort?{...controls,reasoningEffort:effort}:controls;
   });
   signal.throwIfAborted();
   const system=en?
    'Write a quiet four-line free verse poem to someone working with AI. Weave one true detail from the anonymous counts into a concrete ocean image. End with a personal wish for next year. No invented work, projects, time saved, judgments, gender, or predictions. Only JSON {"lines":["","","",""],"wish":""}, English, each line at most 46 characters, wish at most 96.':
    '你是鲸迹的灯塔守望者。根据这一年的匿名统计，写给与 AI 一起工作的人一首四行中文自由诗和一句来年寄语。选一个真实细节写成具体的海边画面，留白，克制，避免堆砌数字和套话。不虚构职业、项目、情绪、成果、对话内容或节省的时间。只输出 JSON {"lines":["","","",""],"wish":""}。诗每行最多 22 字，寄语最多 45 字。';
   const messages=[{id:randomUUID(),role:'user',content:[{type:'text',text:p.facts}],source:{kind:'whale-trail-year'}}];
   const parts=new Map<number,string>();
   let complete=false;
   for await(const chunk of call.stream({...call.config,messages,system,signal})){
    signal.throwIfAborted();
    if(chunk.type==='finish'){complete=chunk.reason?.kind==='stop';break;}
    if(chunk.type==='text-delta')parts.set(chunk.index,(parts.get(chunk.index)??'')+(chunk.text??''));
    if(chunk.type==='block-end'&&chunk.block?.type==='text')parts.set(chunk.index,chunk.block.text);
    if(parts.size>20||[...parts.values()].join('').length>4096)return null;
   }
   return complete&&!signal.aborted?parseVerse([...parts.values()].join(''),en):null;
 }
}
