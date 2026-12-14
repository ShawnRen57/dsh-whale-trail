import type {BadgeView} from './engine.ts';
import type {CollectionView} from './collection.ts';

export interface VoyageYear {
 year:number;
 days:number;
 dialogues:number;
 tokens:number;
 bestStreak:number;
 badges:number;
 badgeIds:string[];
 chapters:number;
 fish:number;
 firstDay?:string;
 lastDay?:string;
 monthly:number[];
}

/** The recap borrows existing proof times. No sessions, content, names, or work settings cross this boundary. */
export function voyageYears(
 today:string,
 date:(t:number)=>string,
 days:readonly string[],
 facts:readonly {time:number;feature:{usage?:number}}[],
 rounds:readonly {time:number}[],
 earned:readonly BadgeView[],
 collection:CollectionView,
):VoyageYear[] {
 const years=new Map<number,VoyageYear>();
 function of(day:string):VoyageYear {
  const year=Number(day.slice(0,4));
  let data=years.get(year);
  if(!data){
   data={year,days:0,dialogues:0,tokens:0,bestStreak:0,badges:0,badgeIds:[],chapters:0,fish:0,monthly:Array(12).fill(0)};
   years.set(year,data);
  }
  return data;
 }
 of(today);
 let last=-Infinity,streak=0;
 for(const day of days){
  const item=of(day);
  const index=Date.parse(day+'T00:00:00Z')/86400000;
  streak=item.days && index===last+1 ? streak+1 : 1;
  item.bestStreak=Math.max(streak,item.bestStreak);
  last=index;
  item.days++;
  item.monthly[Number(day.slice(5,7))-1]++;
  item.firstDay??=day;
  item.lastDay=day;
 }
 // Input dates determine active days. A dialogue belongs to its completion year.
 for(const round of rounds)of(date(round.time)).dialogues++;
 for(const fact of facts)if(fact.feature.usage)of(date(fact.time)).tokens+=fact.feature.usage;
 for(const badge of [...earned].reverse()){
  const item=of(date(badge.achievedAt!));
  item.badges++;
  item.badgeIds.push(badge.id);
 }
 for(const chapter of collection.chapters)if(chapter.unlocked && chapter.completedAt!==undefined){
  const item=of(date(chapter.completedAt));
  item.chapters++;
  item.fish+=chapter.rewards.length;
 }
 return [...years.values()].sort((a,b)=>b.year-a.year);
}
