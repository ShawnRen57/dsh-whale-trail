import type {ShopItem} from './shop-catalog.ts';
import type {DailyOptions} from './daily.ts';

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
} as const;
export type Good=keyof typeof goods;
export const partnerProduct=(key:Good)=>'partner-'+key;
export const partnerItems:ShopItem[]=(Object.keys(goods) as Good[]).map(key=>{
 const [name,enName,price]=goods[key];
 return {id:partnerProduct(key),name,enName,price,category:'regular',slot:'partner',description:name,enDescription:enName};
});
export function ownsKit(owned:readonly string[],x:Pick<DailyOptions,'collar'|'toy'>){
 return [x.collar,x.toy].every(id=>id==='none'||owned.includes(partnerProduct(id)));
}
