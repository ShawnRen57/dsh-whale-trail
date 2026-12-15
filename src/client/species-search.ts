import {DECOR} from '../aquarium.ts';
import {CHAPTERS} from '../collection.ts';
import {fieldGuide} from './field-guide.ts';

// Internal chapter IDs predate the visible itinerary. Keep translations keyed by ID.
const titles:Record<string,string>={
  c1:'First Shallows',c16:'A Flash of Colour',c10:'Tidepool Treasures',c2:'Coral Trail',
  c17:'Hidden in the Rocks',c11:'Rainbow Reef',c18:'Above the Coral',c3:'Tidal Gardens',
  c19:'Reef at Dusk',c12:'Crevice Visitors',c4:'Moonlit Passage',c20:'Curiosities of the Reef',
  c13:'White Sand Trails',c5:'Warm Currents',c14:'Shelf Edge',c6:'Deep Blue Echoes',
  c7:'Whale Fall',c15:'Twilight Depths',c8:'Open Ocean',c9:'Home Beneath the Stars',
};
export function chapterName(c:{id:string;name:string},english:boolean){
  return english?titles[c.id]??c.name:c.name;
}
const aliases:Record<string,string>={
  whale:'幼鲸 xiaolanjing lanjing',bluewhale:'大蓝鲸 lanjing',clownfish:'公子小丑 尼莫 xiaochouyu',
  orca:'虎鲸 逆戟鲸 killer whale hujing', beluga:'白鲸 baijing',jellyfish:'海月水母 shuimu',turtle:'绿海龟 haigui',
  dolphin:'haitun',manta:'魔鬼鱼 蝠鲼 manta ray',eagleray:'斑点鹰鳐 spotted eagle ray',
  whaleshark:'鲸鲨 豆腐鲨 jingsha',humpback:'座头鲸 大翅鲸 zuotoujing',
};
const norm=(s:string)=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f\s\p{P}]/gu,'');
const entries=new Map<string,string[]>();
for(const item of DECOR){
  const chapter=CHAPTERS.find(c=>c.id===item.chapterId);
  const labels=[[item.id,item.name,fieldGuide(item.id)?.[0],aliases[item.id.split('-')[1]]],[chapter?.name,titles[item.chapterId]]];
  entries.set(item.id,labels.map(group=>group.filter(Boolean).map(v=>norm(v!)).join('|')));
}
/** Every token must match. Accept Chinese and English in either locale. */
export function searchSpecies(input:string){
  const words=input.trim().split(/\s+/u).map(norm).filter(Boolean);
  return (id:string)=>!words.length||!!entries.get(id)?.some(section=>words.every(w=>section.includes(w)));
}
