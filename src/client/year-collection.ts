import type {Snapshot} from './BadgeDialog.tsx';
import {species} from './habitat.ts';
import {furnishings} from './shop-rules.ts';

const decorIds=new Set(furnishings.map(item=>item.id));
export interface YearCollection {
  fish:number;
  decor:number;
  yearFish?:number;
  yearDecor?:number;
}

/** Current collection totals include retained stock and migrated gifts. Only
 * show a year's gains when dated evidence covers the entire matching set. */
export function yearCollection(data:Snapshot,year:number):YearCollection {
  const fish=new Set(data.collection.unlockedDecor.filter(id=>species.has(id))).size;
  const decor=new Set(data.economy?.owned.filter(id=>decorIds.has(id))).size;
  const result:YearCollection={fish,decor};
  // The host already groups chapter rewards by completion in the profile timezone.
  if(data.years?.reduce((sum,y)=>sum+y.fish,0)===fish)
    result.yearFish=data.years.find(y=>y.year===year)?.fish??0;
  const counts=data.economy?.decorByYear??{};
  if(data.economy&&Object.values(counts).reduce((sum,n)=>sum+n,0)===decor)
    result.yearDecor=counts[year]??0;
  return result;
}
