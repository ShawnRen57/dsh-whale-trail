// Prices frozen on 2026-12-17. This is a CNY equivalent, not an invoice.
// https://api-docs.deepseek.com/zh-cn/quick_start/pricing/
export const PRICE_DATE='2026-12-17';
export type TaskSpend={title?:string;tokens:number};
export interface YearSpend {
 year:number; tokens:number; yuan:number; tasks:TaskSpend[];
 assumedSplit:number; assumedModel:number;
}
export type UsageLine={session:string;root:string;seq:number;time:number;type:string;tokens:number};
export type Route='pro'|'flash'|'unknown';
const holidays:Record<number,number[][]>={
 2025:[[101,101],[128,204],[404,406],[501,505],[531,602],[1001,1008]],
 2026:[[101,103],[215,223],[404,406],[501,505],[619,621],[925,927],[1001,1007]],
 2027:[[101,103],[205,213],[403,405],[501,505],[609,609],[915,915],[1001,1007]]
};
export function peakAt(time:number){
 const date=new Date(time+8*3_600_000);
 const h=date.getUTCHours(),day=date.getUTCDay();
 if(day===0||day===6||!((h>=9&&h<12)||(h>=14&&h<18)))return false;
 const md=(date.getUTCMonth()+1)*100+date.getUTCDate();
 return !holidays[date.getUTCFullYear()]?.some(([a,b])=>md>=a&&md<=b);
}
export function tariff(route:unknown):Route{
 if(typeof route!=='string')return 'unknown';
 const id=route.toLowerCase().split('/').pop()!;
 if(/^deepseek-v4-pro(?:-|$)/.test(id))return 'pro';
 if(/^deepseek-(?:v4(?:\.1)?-)?flash(?:-|$)/.test(id))return 'flash';
 return 'unknown';
}
const count=(n:unknown)=>Number.isSafeInteger(n)&&Number(n)>=0;
export function equivalent(line:Pick<UsageLine,'time'|'tokens'>,model:Route,usage:Record<string,unknown>={}){
 const input=usage.inputTokens,output=usage.outputTokens,read=usage.cacheReadTokens??0,write=usage.cacheWriteTokens??0;
 // Host input, output and cache buckets are disjoint. Reasoning is already in output.
 const split=[input,output,read,write].every(count)&&
    Number(input)+Number(output)+Number(read)+Number(write)===line.tokens;
 const [cached,regular,completion]=model==='pro'?[15,450,1350]:[2,100,400]; // fen per million at off-peak
 const subtotal=split?(Number(input)+Number(write))*regular+Number(read)*cached+Number(output)*completion:line.tokens*regular;
 return {units:subtotal*(peakAt(line.time)?2:1),assumedSplit:split?0:line.tokens,assumedModel:model==='unknown'?line.tokens:0};
}
export function money(n:number){
 if(n>0&&n<.0001)return '< ¥0.0001';
 return '¥'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:n<.1?4:2});
}
export function taskName(task:TaskSpend,i:number,en:boolean,show=true){
 return show&&task.title?task.title:(en?'Task ':'任务 ')+String(i+1).padStart(2,'0');
}
export function pricingNote(s:YearSpend,en:boolean){
 const model=s.assumedModel>0?(en?'Unknown models as Flash':'未知模型按 Flash'):'';
 const split=s.assumedSplit>0?(en?'Unsplit tokens as uncached input':'未分项用量按未缓存输入'):'';
 return [en?'DeepSeek list price':'DeepSeek 刊例价',PRICE_DATE,model,split].filter(Boolean).join(' · ');
}
