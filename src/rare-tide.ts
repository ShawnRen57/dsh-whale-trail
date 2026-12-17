/** Unlocks are always subordinate to the living collection. Neither event
 * playback nor a saved appearance preference can add a resident. */
import type {ReturnVoyage} from './return-voyage.ts';
export const rareTide=[
  ['c1-whale','初星幼鲸','Little navigator','首次成功使用工具','First successful tool','shell'],
  ['c1-clownfish','珊瑚花园','Reef in bloom','见证「小丑鱼回家」','See Home in the tentacles','home'],
  ['c3-turtle','翡翠浮岛','Jade islet','见证「紫扇借风」','See A turn by the fan','wing'],
  ['c3-seahorse','海藻花冠','Kelp diadem','见证「借一片叶」','See A leaf to hold','kelp'],
  ['c4-dolphin','星浪海豚','Star skipper','见证「逐浪飞行」','See Riding the wake','flying'],
  ['c4-jellyfish','月光水母群','Moon choir','见证「月下呼吸」','See Moonlit pulse','moon'],
  ['c5-manta','星空蝠鲼','Constellation ray','见证流星雨','Witness a meteor shower','weather:meteor'],
  ['c6-orca','破冰领航','Icebreaker','在同一会话累计完成对话 30 天','Revisit a session on 30 distinct days','migration'],
  ['c8-bluewhale','星海蓝鲸','Celestial giant','累计使用 210 天','210 active days',210],
  ['c8-whaleshark','银河鲸鲨','Nebula drifter','累计使用 330 天','330 active days',330],
  ['c9-beluga','极光白鲸','Polar light','见证紫色极光与月光鲸群','Witness aurora and moonlit whales','aurora+whales'],
  ['c9-galaxybetta','琉璃长尾斗鱼','Glassfire veil','集齐 20 章海洋生物','Complete all 20 chapters','all']
] as const;
export const horizons=[
 [210,'巨鲸迁徙季','Great migration','远洋鲸群洄游，解锁星海蓝鲸形态','A passing pod and a new blue whale form'],
 [240,'深海浮光','Bioluminescence','海流唤醒一片发光的浮游生物','The currents wake a luminous bloom'],
 [270,'远洋领航员','Wayfinder','在伙伴衣橱穿上罗盘披风与领航帽','A compass cape and cap in the wardrobe'],
 [300,'沉城余晖','Sunken arcade','远处的海床上浮现古城拱廊','A lost archway on the horizon'],
 [330,'银河鲸鲨','Nebula drifter','在特殊形态中点亮银河鲸鲨','Unlock the whale shark form'],
 [365,'星海归航','Home by starlight','周年星图点亮回游航线','Trace your first year among the stars'],
 [500,'永夜星海','Deep midnight','让深海染上墨蓝星云','A midnight sky beneath the waves'],
 [730,'双月交汇','Twin moons','两轮月亮为第二个航年交汇','A double moon for year two']
] as const;
export function canTransform(rule:typeof rareTide[number],route:ReturnVoyage,
    fish:ReadonlySet<string>,journal:ReadonlyMap<string,unknown>,complete:boolean){
 if(!fish.has(rule[0]))return false;
 const condition=rule[5];
 if(typeof condition==='number')return route.days>=condition;
 if(condition==='all')return complete;
 if(condition==='aurora+whales')return journal.has('weather:aurora')&&journal.has('weather:whales');
 if(condition==='shell'||condition==='migration')return route.events.some(e=>e.id===condition);
 return journal.has(condition);
}
export function themeDay(day:number){return [210,240,300,365,500,730].includes(day);}
