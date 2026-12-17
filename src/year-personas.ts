// Stable order for the annual character atlas. Never depend on translated names.
export const PERSONA_CODES=[
 'INTJ','INTP','ENTJ','ENTP',
 'INFJ','INFP','ENFJ','ENFP',
 'ISTJ','ISFJ','ESTJ','ESFJ',
 'ISTP','ISFP','ESTP','ESFP'
] as const;
export type PersonaCode=typeof PERSONA_CODES[number];
type Pair=readonly [string,string];
const personas:Record<PersonaCode,{name:Pair;phrase:Pair;hint:Pair}>={
 INTJ:{
  name:['深海建筑师','Abyss Architect'],
  phrase:['你在海面之下，搭起整座城市。','You build cities beneath the waves.'],
  hint:['让 Agent 画出模块依赖，再圈出改动后影响最大的那一处。','Ask your agent to map dependencies and flag the change with the widest impact.']
 },
 INTP:{
  name:['星图学者','Star Mapper'],
  phrase:['两颗相隔很远的星，你偏能连成线。','You connect distant stars.'],
  hint:['挑一个最有把握的推论，让 Agent 找出能推翻它的最小反例。','Give your agent a favourite theory and ask for the smallest counterexample.']
 },
 ENTJ:{
  name:['舰队指挥官','Fleet Captain'],
  phrase:['你把大问题，分给几条航线。','One mission, many routes.'],
  hint:['让不同 Agent 独立取证，汇合时先看结论互相冲突的地方。','Send agents to gather evidence independently. Compare disagreements first.']
 },
 ENTP:{
  name:['奇想发明家','Tide Inventor'],
  phrase:['每个问号，都是一枚待试射的火箭。','Each question is a rocket on the pad.'],
  hint:['给 Agent 一个反常的限制，再用同一组样例比较新旧方案。','Give your agent an odd constraint, then compare both designs on the same examples.']
 },
 INFJ:{
  name:['灯塔引路人','Beacon Guide'],
  phrase:['你在一串追问里，点亮远处的岸。','Your questions light a distant shore.'],
  hint:['请 Agent 从两份资料里各找一条线索，写出它们共同指向的问题。','Ask your agent for a clue from each of two sources and the question they share.']
 },
 INFP:{
  name:['鲸歌诗人','Whale Poet'],
  phrase:['一声鲸歌，在你手里有了下文。','You answer the whale’s song.'],
  hint:['让 Agent 保留你最喜欢的一句话，围绕它写出两种截然不同的开头。','Keep one favourite line. Ask your agent to write two very different openings around it.']
 },
 ENFJ:{
  name:['潮汐领航员','Tide Pilot'],
  phrase:['你能让不同的船，看见同一座灯塔。','Many ships, one beacon.'],
  hint:['请 Agent 分别用开发者和用户的口吻描述目标，再提炼出一条共同的验收标准。','Ask your agent to state the goal as a user and as a developer, then agree on one test.']
 },
 ENFP:{
  name:['珊瑚探险家','Reef Explorer'],
  phrase:['拐过这片珊瑚，又是一片新海。','A new sea around every reef.'],
  hint:['从两个会话各带走一个好点子，让 Agent 设计一次能同时验证它们的小实验。','Pick an idea from each of two chats. Have your agent test both in a single experiment.']
 },
 ISTJ:{
  name:['航海记录官','Log Keeper'],
  phrase:['每一道浪，都能在日志里找到坐标。','Every wave has a place in your log.'],
  hint:['让 Agent 在收工时留下变更清单、复现步骤和一条尚未验证的假设。','End the day with a change list, steps to reproduce and one untested assumption.']
 },
 ISFJ:{
  name:['珍珠守护者','Pearl Keeper'],
  phrase:['你把散落的细节，串成一条珍珠链。','You thread small details into pearls.'],
  hint:['下次改动前，先和 Agent 约定三件需要保持原样的事，完成后逐项核对。','Agree on three things to preserve with your agent. Check them after the change.']
 },
 ESTJ:{
  name:['港湾总督','Harbour Master'],
  phrase:['潮水一到，每艘船都有自己的泊位。','Every ship has a berth at high tide.'],
  hint:['给每个并行任务指定一份产物和一个验收样例，最后让 Agent 检查交接处。','Set a deliverable and a test for each task, then ask your agent to check the handoffs.']
 },
 ESFJ:{
  name:['海湾招待官','Bay Host'],
  phrase:['你把陌生的码头，变成了熟悉的家。','You make a new port feel like home.'],
  hint:['请 Agent 把这次跑通的流程写成一份新人能照着完成的三步指南。','Ask your agent to turn a working process into three steps a newcomer can follow.']
 },
 ISTP:{
  name:['潜航技师','Dive Mechanic'],
  phrase:['听一听引擎，你就想拆开来看看。','A humming engine invites a closer look.'],
  hint:['让 Agent 把故障缩成一个能重现的小样例，修好后再用它复测。','Ask your agent for a minimal failing case. Run it again after the fix.']
 },
 ISFP:{
  name:['浪花画师','Wave Painter'],
  phrase:['再调一笔，浪花就有了自己的光。','One more stroke and the waves glow.'],
  hint:['让 Agent 每次只改一个细节，把前后两版并排看，再决定留下哪一版。','Ask your agent to change one detail at a time. Compare each version side by side.']
 },
 ESTP:{
  name:['急流舵手','Rapid Rider'],
  phrase:['你一转舵，浪头就成了跳板。','You turn a wave into a springboard.'],
  hint:['动手前让 Agent 写下撤回改动的办法，再用一个小样例试水。','Have your agent write a rollback plan, then test the waters with a small example.']
 },
 ESFP:{
  name:['海星乐手','Starfish Bard'],
  phrase:['新话题一响，你就能接上节拍。','You catch the beat of each new idea.'],
  hint:['请 Agent 把成果排成一段 30 秒演示，第一幕就展示最有趣的变化。','Ask your agent to script a 30-second demo that opens with the most interesting change.']
 }
};
export function personaFor(code:PersonaCode,en=false){
 const p=personas[code],i=en?1:0;
 return {code,name:p.name[i],phrase:p.phrase[i],hint:p.hint[i]};
}
export function personaNote(en=false){
 return en?'A playful MBTI-inspired reading of this year’s agent activity. No personality assessment.':
  '借用 MBTI 字母趣味解读年度协作习惯，仅供娱乐，不作性格测评。';
}
