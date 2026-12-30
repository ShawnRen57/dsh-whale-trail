import type {VoyageYear} from './voyage-year.ts';
import {dayLabel,groupNames,num,ratio} from './year-insights.ts';

export type Verse={lines:string[];wish:string};
export function tideStory(y:VoyageYear,en=false){
 const t=(cn:string,us:string)=>en?us:cn;
 const l=y.log!,d=l.depth,focus=d?.focus,gap=d?.returnVisit,b=d?.bookends;
 const n=y.dialogues,curious=l.groups.find,makers=d?.linked??0,crews=d?.delegated??0;
 const dates=(day:string)=>en?dayLabel(day):Number(day.slice(5,7))+' 月 '+Number(day.slice(8))+' 日';
 const first=l.firstRound??y.firstDay;
 const marks:{word:string;evidence:string;weight:number}[]=[];
 function note(cn:string,us:string,weight:number,proof:string){if(weight>0)marks.push({word:t(cn,us),weight,evidence:proof});}
 if(focus&&focus.days>1)note('回航','Return',8,t('有一段对话，你在 '+focus.days+' 个不同的日子里接着聊。','You worked in the same thread on '+focus.days+' days.'));
 if(crews)note('并肩','Together',5+crews/n,t(num(crews)+' 轮用过协作或委派类工具。','Delegation tools appeared in '+num(crews)+' rounds.'));
 if(makers)note('试做','Making',5+makers/n,t(num(makers)+' 轮里，既有写入修改，也有执行类调用。',num(makers)+' rounds combined editing and execution.'));
 if(l.maxRounds>=5)note('深潜','Depth',5+Math.min(l.maxRounds/20,1),t('最长的一段对话，走过了 '+num(l.maxRounds)+' 轮。','One thread held '+num(l.maxRounds)+' rounds.'));
 if(curious)note('求索','Research',4+curious/l.tools,t('检索与阅读占成功工具调用的 '+ratio(curious,l.tools)+'。','Research accounted for '+ratio(curious,l.tools)+' of successful calls.'));
 if(l.repeated)note('追问','Curiosity',3,t('有 '+num(l.repeated)+' 段对话，你没有停在第一问。','You went beyond the first exchange in '+num(l.repeated)+' threads.'));
 if(l.toolKinds>1)note('开拓','Discovery',2.5,t('你用过 '+num(l.toolKinds)+' 种工具。','You used '+num(l.toolKinds)+' different tools.'));
 if(y.bestStreak>=2)note('恒心','Rhythm',2,t('最长连续使用 '+y.bestStreak+' 天。','You came back '+y.bestStreak+' days in a row.'));
 if(n&&first)note('相逢','Meeting',1,t('从 '+dates(first)+' 开始，完成了 '+num(n)+' 轮对话。','From '+dates(first)+' onward, you completed '+num(n)+' rounds.'));
 if(!marks.length)note('微光','Glimmer',1,t('本年还没有可核对的完整对话。','No complete rounds on record yet.'));
 const keywords=marks.sort((a,b)=>b.weight-a.weight).slice(0,3);
 const comeback=gap&&gap.elapsed>=7;
 const title=comeback?t('你还记得那一页','The page you came back to'):
  focus&&focus.days>1?t('那些回来接着做的日子','The days you came back'):
  l.maxRounds>=5?t('一句追问之后','Beyond one question'):t('你把哪些事交给了 AI？','What did you ask AI to do?');
 const intro=comeback?t(dates(gap.from)+'，你在一段对话中留下了一轮问答。'+gap.elapsed+' 天后，'+dates(gap.to)+'，你又回到了同一段对话。','On '+dates(gap.from)+' you left a thread. '+gap.elapsed+' days later, on '+dates(gap.to)+', you picked it up again.'):
  focus&&focus.days>1?t('从 '+dates(focus.start)+' 到 '+dates(focus.end)+'，同一段对话里有 '+focus.rounds+' 轮往来，分布在 '+focus.days+' 个日子。','From '+dates(focus.start)+' to '+dates(focus.end)+', one thread spanned '+focus.days+' days and '+focus.rounds+' rounds.'):
  l.maxRounds>=2?t('往来最多的那个会话，有 '+num(l.maxRounds)+' 轮往来。','Your longest conversation had '+num(l.maxRounds)+' exchanges.'):
  t('等你回到同一段对话继续做，这里会记下它走了多远。','Come back to a thread and this page will trace how far it goes.');
 const action=crews?t('试一次让两位 Agent 各自给出判断，再让其中一位找出分歧背后的假设。','Ask two agents for independent answers, then have one uncover the assumptions behind their disagreement.'):
  makers?t('下次动手前，先写一句「怎样才算做好」。再请 Agent 带着验证结果回来。','Before the next edit, name one acceptance criterion. Ask the agent to bring back the evidence.'):
  curious?t('下次让 AI 找资料时，留一个问题给反方。哪一条证据会改变我的结论？','Ask your research partner for one piece of evidence that could change your conclusion.'):
  l.repeated?t('给常回去的对话留一张路标。请 AI 记下已做的决定和还没解决的一个问题。','Leave a bookmark in a favourite thread. Ask for the decisions so far and one open question.'):
  t('挑一段值得再聊的对话，告诉 AI 第一个回答里哪一点最值得追问。','Pick one thread worth another visit. Tell the agent which part of its answer deserves a closer look.');
 const verse:Verse=!n?{lines:[
  t('这一页还留着空白。','This page is still open.'),t('潮水把沙滩铺平，','The tide smooths the sand,'),
  t('等一枚小小的问号，','waiting for a small question'),t('弯成你的第一只船。','to curl into your first boat.')
 ],wish:t('愿下一年，有个好问题陪你出发。','May a good question set you on your way next year.')}:{lines:[
   first?t(dates(first)+'，一枚光标推开了海。','On '+dates(first)+', a cursor parted the sea.'):t('海面留着一行空白。','The sea holds an unwritten line.'),
   comeback?t('隔了 '+gap.elapsed+' 天，旧页上又亮起一盏灯。',gap.elapsed+' days later, a light on an old page.'):
    focus&&focus.days>1?t('有 '+focus.days+' 天，潮水认得同一扇窗。','On '+focus.days+' days the tide knew the same window.'):
    l.maxRounds>1?t('一条线，系住了 '+l.maxRounds+' 次问与答。','One thread held '+l.maxRounds+' small exchanges.'):t('一尾小鱼，停在问号的弯里。','A little fish rests in the curve of a question.'),
   crews?t('几叶帆，各自去量风的方向。','Small sails set out to measure the wind.'):
    makers?t('扳手搁下，水面仍有回声。','The tools fall quiet. Ripples linger.'):
    curious?t('纸页轻响，像细浪漫过书脊。','Pages rustle like waves along a spine.'):t('风把没说完的话，折成小船。','The wind folds unfinished words into boats.'),
   t('你在岸上，替明天留了灯。','On shore, you leave a light for tomorrow.')
  ],wish:comeback?t('愿明年再翻到旧页时，你还能认出当初让你回来的一点好奇。','May you still recognise the curiosity that called you back.'):
   crews?t('愿你把远路分给同行的帆，把选方向的时间留给自己。','May many sails share the crossing, leaving you time to choose the course.'):
   makers?t('愿明年的某个清晨，有人用上你今天反复试过的东西。','May someone find a use tomorrow for what you tried so many times today.'):
   t('愿你一直留着一个值得慢慢想的问题，也有不急着回答的自由。','May you keep a question worth sitting with, and the freedom to take your time.')};
 return {keywords,title,intro,action,verse,focus,gap,bookends:b};
}

// A closed numeric allow-list. Do not serialize arbitrary fields from the snapshot.
export function letterFacts(y:VoyageYear,en=false){
 const l=y.log!,d=l.depth,t=(cn:string,us:string)=>en?us:cn;
 const rows:[string,number][]=[
  [t('年份','Year'),y.year],[t('活跃天数','Days active'),y.days],[t('对话轮次','Rounds'),y.dialogues],
  [t('会话数','Threads'),l.sessions],[t('单会话最多轮次','Longest thread'),l.maxRounds],
  [t('同一会话最多活跃天数','Most days on one thread'),l.crossDays],
  [t('同会话最长回访间隔（天）','Longest return gap in days'),d?.returnVisit?.elapsed??0],
  [t('有工具的轮次','Rounds with tools'),l.toolRounds],
  ...(['find','build','run','team'] as const).map(k=>[groupNames[k][+en],l.groups[k]] as [string,number])
 ];
 return rows.map(([name,n],i)=>name+' · '+(i===0?String(n):num(n))).join('\n');
}
