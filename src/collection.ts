/** Display preferences never provide evidence for chapters or badges. */
import {z} from 'zod';
import {placements,weatherMode,type Layout} from './placements.ts';
import {additionalRewards} from './marine-fish.ts';
const timeOfDay = z.enum(['auto','dawn','day','dusk','night']);
export type TimeOfDay = z.infer<typeof timeOfDay>;
export interface AquariumPreset {
  id:string; name:string; selected:string[]; equipped:string[];
  density:number; speed:number; reducedMotion:boolean; timeOfDay?:TimeOfDay; layout?:Layout; weather?:z.infer<typeof weatherMode>;
}
export interface Preferences {
  aquarium:{
    enabled:boolean; visibilityChosen?:boolean; selected:string[]; settled?:string[];
    density:number; speed:number; color:string; reducedMotion:boolean;
    timeOfDay?:TimeOfDay; presets?:AquariumPreset[]; layout?:Layout;
  };
}
/** Before v3.1, display and income used one list. Never infer ownership from presets. */
export function settledFish(aquarium:Preferences['aquarium']):string[] {
  return aquarium.settled ?? aquarium.selected;
}
export interface ChapterView {id:string;name:string;days:number;dialogues:number;rewards:string[];unlocked:boolean;completedAt?:number;progress:{days:number;dialogues:number};}
export interface CollectionView {chapters:ChapterView[];unlockedDecor:string[];}
// Stable chapter IDs are stored in existing layouts. Reading order follows the voyage, not the ID.
function chapter(id: string, name: string, days: number, dialogues: number, species: string[]) {
  return {id, name, days, dialogues, rewards: [...species, ...additionalRewards(id)].map(kind => id + '-' + kind)};
}
export const CHAPTERS = [
  chapter('c1', '初见浅湾', 1, 1, ['whale','clownfish']),
  chapter('c16', '彩鳍初遇', 1, 3, ['royalgramma','firegoby','banggai','mandarinfish']),
  chapter('c10', '拾贝潮池', 2, 4, ['goby','hermitcrab','shrimp']),
  chapter('c2', '珊瑚小径', 3, 10, ['ray','tang']),
  chapter('c17', '岩缝访客', 4, 12, ['neongoby','longnosehawk','yasha','lawnmowerblenny']),
  chapter('c11', '彩鳍礁坪', 5, 15, ['butterflyfish','damselfish','cleanerwrasse']),
  chapter('c18', '珊瑚上方', 6, 18, ['chromis','anthias','pajamacardinal','zebradart']),
  chapter('c3', '潮汐花园', 7, 20, ['turtle','sardines','seahorse']),
  chapter('c19', '暮色巡礁', 9, 30, ['flameangel','coralbeauty','sixline','orchiddottyback']),
  chapter('c12', '礁隙来客', 10, 35, ['pufferfish','lionfish','moray','cuttlefish']),
  chapter('c4', '月光航道', 14, 50, ['dolphin','moonfish','jellyfish']),
  chapter('c20', '礁岸奇形', 18, 60, ['orangefilefish','raccoonbutterfly','boxfish','pipefish']),
  chapter('c13', '白沙潜径', 22, 75, ['gardeneel','eagleray']),
  chapter('c5', '暖流远航', 30, 100, ['humpback','manta','nautilus']),
  chapter('c14', '大陆架边缘', 45, 150, ['barracuda','sunfish','sawfish','octopus']),
  chapter('c6', '深蓝回声', 60, 200, ['orca','lanternfish','squid']),
  chapter('c7', '鲸落秘境', 100, 500, ['spermwhale','hammerhead','flyingfish']),
  chapter('c15', '微光深渊', 140, 750, []),
  chapter('c8', '无垠大洋', 180, 1000, ['bluewhale','whaleshark','oarfish']),
  chapter('c9', '星海归航', 365, 1000, ['beluga','coelacanth','tuna']),
];
export const COLLECTION_SIZE = CHAPTERS.reduce((total, c) => total + c.rewards.length, 0);
const speciesIds = z.array(z.string().max(100)).max(COLLECTION_SIZE);
const composition = {
  selected:speciesIds, density:z.number().int().min(1).max(100), speed:z.number().min(0.1).max(3),
  reducedMotion:z.boolean(), timeOfDay:timeOfDay.optional(),layout:placements.optional(),
};
const presetSchema = z.strictObject({
  ...composition, weather:weatherMode.optional(), id:z.string().min(1).max(80), name:z.string().trim().min(1).max(32),
  equipped:z.array(z.string().min(1).max(100)).max(100)
});
export const preferencesSchema=z.strictObject({aquarium:z.strictObject({
  ...composition, enabled:z.boolean(), visibilityChosen:z.boolean().optional(),
  color:z.string().regex(/^#[0-9a-fA-F]{6}$/), settled:speciesIds.optional(),
  presets:z.array(presetSchema).max(5).refine(items=>new Set(items.map(p=>p.id)).size===items.length).optional()
})});
// v1.1 local layouts and backups could contain the two discontinued deep-sea exhibits.
const retiredDecor = new Set(['c15-anglerfish', 'c15-vampiresquid']);
export const storedAquariumSchema = preferencesSchema.shape.aquarium.extend({
 selected: z.array(z.string().max(100)).max(COLLECTION_SIZE + retiredDecor.size)
   .transform(ids => ids.filter(id => !retiredDecor.has(id))),
});
export const storedPreferencesSchema = preferencesSchema.extend({
 aquarium: storedAquariumSchema,
 // Version 1 persisted a signature and a badge selection alongside the tank.
 card: z.strictObject({badgeIds:z.array(z.string().max(100)).max(5),signature:z.string().max(120)}).optional(),
}).transform(({aquarium})=>({aquarium}));
export const defaultPreferences=():Preferences=>({aquarium:{enabled:false,selected:[],density:24,speed:1,color:'#67c7d8',reducedMotion:false}});
/** Import is forgiving about unavailable choices; direct editing rejects them. */
export function validatePreferences(input:unknown,unlocked:readonly string[],strict:boolean):Preferences {
 const {aquarium}=(strict ? preferencesSchema : storedPreferencesSchema).parse(input);
 const allowed=new Set(unlocked);
 const filter=(ids:string[])=>{
   if(strict && ids.some(id=>!allowed.has(id))) throw new Error('locked decor: choose unlocked rewards');
   return [...new Set(ids)].filter(id=>allowed.has(id));
 };
 const selected=filter(aquarium.selected);
 if(aquarium.settled) aquarium.settled=filter([...aquarium.settled,...selected]);
 if(aquarium.presets) aquarium.presets=aquarium.presets.map(p=>({...p,selected:filter(p.selected)}));
 return {aquarium:{...aquarium,selected}};
}
export function collectionView(dayProofTimes:readonly number[],roundTimes:readonly number[]):CollectionView {
 const chapters=CHAPTERS.map(c=>{const unlocked=dayProofTimes.length>=c.days&&roundTimes.length>=c.dialogues;return {...c,rewards:[...c.rewards],unlocked,...unlocked?{completedAt:Math.max(dayProofTimes[c.days-1]!,roundTimes[c.dialogues-1]!)}:{},progress:{days:Math.min(dayProofTimes.length,c.days),dialogues:Math.min(roundTimes.length,c.dialogues)}};});
 return {chapters,unlockedDecor:chapters.filter(c=>c.unlocked).flatMap(c=>c.rewards)};
}
