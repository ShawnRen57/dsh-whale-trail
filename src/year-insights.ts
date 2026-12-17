import {personaFor} from './year-personas.ts';
import type {VoyageYear,ToolGroup} from './voyage-year.ts';
export const num=(n:number)=>n.toLocaleString('en-US');
export const pad=(n:number)=>String(n).padStart(2,'0');
export function dayLabel(day:string|undefined){return day?.slice(5).replace('-',' / ')??'—';}
export const ratio=(a:number,b:number)=>b?Math.round(100*a/b)+'%':'—';
export function monthLabel(m:number,en:boolean){
 return en?'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m]:(m+1)+' 月';
}
export const groupNames:Record<ToolGroup,[string,string]>={
 find:['检索与阅读','Research'],build:['写入与修改','Editing'],run:['执行与验证','Execution'],team:['协作与委派','Delegation'],other:['其他工具','Other tools']
};

export interface InsightAxis {
 letter:string;
 other:string;
 label:string;
 proof:string;
}

// A fixed-width window can cross midnight. On equal counts, prefer the earliest
// start. These are completion hours in the local profile, never hours worked.
function busiestWindow(hours:number[]){
 let start=0,count=0;
 for(let h=0;h<24;h++){
  let n=0;
  for(let i=0;i<6;i++)n+=hours[(h+i)%24];
  if(n>count){start=h;count=n;}
 }
 return {start,count};
}

export function makeInsight(y:VoyageYear,en=false){
 const t=(cn:string,us:string)=>en?us:cn;
 const log=y.log,n=y.dialogues;
 const hours=log?.hours??[];
 const groups=(Object.keys(groupNames) as ToolGroup[]).sort((a,b)=>log?log.groups[b]-log.groups[a]:0);
 const common={
  night:hours.reduce((a,total,h)=>a+(h>=22||h<5?total:0),0),
  peakIndex:hours.length?hours.indexOf(Math.max(...hours)):0,
  groups
 };
 const axes:InsightAxis[]=[];
 // Older clients can have totals without a session or clock breakdown.
 if(n<3||!log||!log.sessions||hours.length!==24||hours.reduce((a,b)=>a+b,0)!==n)return {
  ...common,code:'00' as const,axes,name:t('初航见习生','First Voyager'),
  phrase:t('第一行航海日志，留给好奇心。','It all starts with curiosity.'),
  proof:n<3?t('满 3 轮完整对话后，鲸鱼娘会换上你的年度人格装扮。','Complete three rounds to reveal your annual character.'):
   t('这年的会话或时段记录不完整，暂时保留初航装扮。','Incomplete thread or time data for this year. Your first voyage look stays on.'),
  hint:t('试着让 Agent 先列出两种方案，再给它一个选方案的标准。','Ask for two approaches, then give your agent one criterion to choose by.')
 };

 // Four independent observations, not a questionnaire. Counts are local to
 // this year. No message, name, paid usage or unlock state is an input.
 const {sessions,toolRounds,maxRounds,tools}=log;
 const threads=num(sessions)+(sessions===1?' thread':' threads');
 const {team,find,build,run}=log.groups;
 const delegates=team>=3&&team*100>=tools*8;
 const outward=delegates||sessions*3>n;
 axes.push({
  letter:outward?'E':'I',other:outward?'I':'E',
  label:delegates?t('分工协作','Delegation'):outward?t('多线展开','Broad reach'):t('专注深挖','Deep focus'),
  proof:delegates?t('协作委派 '+num(team)+' 次，占 '+ratio(team,tools),num(team)+' delegation calls · '+ratio(team,tools)):
   t(num(n)+' 轮分布在 '+num(sessions)+' 个会话',num(n)+' rounds in '+threads)
 });

 // With no lead either way (including chat-only histories), use the longest
 // conversation as a short-vs-open-ended signal. Explicitly show that switch.
 const actions=build+run,tied=find===actions;
 const explore=tied?maxRounds>=4:find>actions;
 axes.push({
  letter:explore?'N':'S',other:explore?'S':'N',
  label:tied?(explore?t('延伸追问','Long threads'):t('短程问答','Short threads')):
    explore?t('检索探索','Research'):t('动手实践','Hands-on'),
  proof:tied?t('参考最长会话，共 '+num(maxRounds)+' 轮','Longest thread · '+num(maxRounds)+(maxRounds===1?' round':' rounds')):
    t('检索阅读 '+num(find)+' 次，改写执行 '+num(actions)+' 次','Reads '+num(find)+' · Edits or runs '+num(actions))
 });

 const assisted=toolRounds*2>=n;
 axes.push({
  letter:assisted?'T':'F',other:assisted?'F':'T',
  label:assisted?t('工具驱动','Tool-led'):t('对话推进','Chat-led'),
  proof:t(num(toolRounds)+' 轮有工具记录，占 '+ratio(toolRounds,n),
   num(toolRounds)+(toolRounds===1?' round':' rounds')+' with tools · '+ratio(toolRounds,n))
 });

 const {start,count}=busiestWindow(hours);
 const concentrated=count*5>=n*3;
 const end=start+6;
 const window=pad(start)+':00–'+pad(end>24?end-24:end)+':00';
 axes.push({
  letter:concentrated?'J':'P',other:concentrated?'P':'J',
  label:concentrated?t('时段集中','Focused hours'):t('时段灵活','Flexible hours'),
  proof:t('高峰 '+window+' 占 '+ratio(count,n),'Peak '+window+' · '+ratio(count,n))
 });

 const code=`${outward?'E':'I'}${explore?'N':'S'}${assisted?'T':'F'}${concentrated?'J':'P'}` as const;
 const proof=t('这一年，你在 '+num(sessions)+' 个会话里完成了 '+num(n)+' 轮对话，其中 '+num(toolRounds)+' 轮有成功的工具调用。',
   'You finished '+num(n)+' rounds in '+threads+' this year, '+num(toolRounds)+' with verified tool calls.');
 return {...common,...personaFor(code,en),axes,proof};
}
