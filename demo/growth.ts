import type {ReefLook} from '../src/reef.ts';

// Synthetic looks only. A single seed keeps the two later frames aligned.
// Never import a host ledger, session history or guest's local preferences.
const seed=831;
export const growth=[
  {key:'new',look:undefined,
   label:['初见','First visit'],story:['初见，点「生长」继续','First visit. Tap Grow.']},
  {key:'rooted',look:{seed,flora:'ribbon',coral:2,garden:2,fleet:0,whale:0,glow:0,returning:0},
   label:['扎根','Taking root'],story:['隔天接着聊，珊瑚生根','Revisit a chat to grow coral.']},
  {key:'bloom',look:{seed,flora:'ribbon',coral:5,garden:5,fleet:4,whale:4,glow:4,returning:3},
   label:['繁盛','In bloom'],story:['子 Agent 结伴，鱼群游来','Subagents form a shoal.']}
] satisfies {key:string;look:ReefLook|undefined;label:[string,string];story:[string,string]}[];
