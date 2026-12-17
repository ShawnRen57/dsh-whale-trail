import type {ShopItem} from './shop-catalog.ts';
import type {DailyOptions} from './daily.ts';
import {PERSONA_CODES, personaFor, type PersonaCode} from './year-personas.ts';

export type PersonaOutfit=`mbti-${Lowercase<PersonaCode>}`;
export const personaOutfit=(code:PersonaCode)=>('mbti-'+code.toLowerCase()) as PersonaOutfit;
export const outfitPersona=(style:PersonaOutfit)=>style.slice(5).toUpperCase() as PersonaCode;
export const personaOutfits=PERSONA_CODES.map(personaOutfit);
const personaKeys:ReadonlySet<string>=new Set(personaOutfits);
export const isPersonaOutfit=(style:string):style is PersonaOutfit=>personaKeys.has(style);
export const outfitBadge=(style:PersonaOutfit)=>'mbti.'+style.slice(5);
export const PERSONA_PRICE=5200;
const personaGoods=Object.fromEntries(PERSONA_CODES.map(code=>[
 personaOutfit(code), [personaFor(code).name,personaFor(code,true).name,PERSONA_PRICE] as const,
])) as Record<PersonaOutfit,readonly [string,string,typeof PERSONA_PRICE]>;

/** Stable prices participate in the same transaction and backup checks as the ocean shop. */
export const goods = {
 coffee:['午后咖啡','Coffee break',2600],
 surf:['珊瑚海假期','Coral surf',6200],
 sakura:['花见浴衣','Sakura yukata',4800],
 collar:['铃铛项圈','Bell collar',480],
 bow:['丝绒领结','Velvet bow',760],
 hat:['水手帽','Sailor hat',1150],
 bed:['软绒猫窝','Cloud bed',1350],
 box:['小纸箱','Cardboard box',420],
 yarn:['毛线球','Yarn ball',650],
 wand:['逗猫棒','Feather wand',980],
 ...personaGoods,
} as const;
export type Good=keyof typeof goods;
export const partnerProduct=(key:Good)=>'partner-'+key;
export const partnerItems:ShopItem[]=(Object.keys(goods) as Good[]).map(key=>{
 const [name,enName,price]=goods[key];
 const item:ShopItem={id:partnerProduct(key),name,enName,price,category:'regular',slot:'partner',description:name,enDescription:enName};
 if(!isPersonaOutfit(key))return item;
 const prefix=outfitPersona(key)+' · ';
 return {...item,name:prefix+name,enName:prefix+enName,badgeId:outfitBadge(key)};
});
export function ownsKit(owned:readonly string[],x:Pick<DailyOptions,'collar'|'toy'>){
 return [x.collar,x.toy].every(id=>id==='none'||owned.includes(partnerProduct(id)));
}
