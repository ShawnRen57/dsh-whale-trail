/** A private bookmark, separate from tank placement, backup, currency and shares. */
export interface FishFriend {
  id:string;
  nickname:string;
  since:string;
  baseline:number;
}
export const friendLimit=3;
export const nameLimit=16;
export const friendKey=(profile:string)=>'whale-trail.fish-friends.v1.'+encodeURIComponent(profile);
export type DialogueDays=Readonly<Record<string,number>>;

const validCount=(n:unknown): n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0;
function validDate(day:string) {
  if(typeof day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(day))return false;
  const date=new Date(day+'T00:00:00Z');
  return Number.isFinite(date.valueOf())&&date.toISOString().startsWith(day);
}
export function nickname(input:string):string|undefined {
  const value=input.normalize('NFC').trim();
  if(Array.from(value).length>nameLimit||/[\p{Cc}\p{Cs}\u202a-\u202e\u2066-\u2069]/u.test(value))return;
  return value;
}

export function readFriends(raw:string,allowed:ReadonlySet<string>):FishFriend[] {
  const items:FishFriend[]=[];
  if(!raw||raw.length>4096)return items;
  try{
    const list=JSON.parse(raw);
    if(!Array.isArray(list))return items;
    for(const row of list){
      if(!row||!allowed.has(row.id)||items.some(f=>f.id===row.id))continue;
      const {id,since,baseline}=row;
      const name=typeof row.nickname==='string'?nickname(row.nickname):undefined;
      if(name===undefined||!validDate(since)||!validCount(baseline))continue;
      items.push({id,nickname:name,since,baseline});
      if(items.length===friendLimit)break;
    }
  }catch{/* Ignore a damaged local entry. */}
  return items;
}

export function befriend(list:FishFriend[],allowed:ReadonlySet<string>,id:string,input:string,today:string,days:DialogueDays) {
  const name=nickname(input);
  if(!allowed.has(id)||name===undefined||!validDate(today))return;
  if(list.some(f=>f.id===id))return list.map(f=>f.id===id?{...f,nickname:name}:f);
  const baseline=days[today]??0;
  if(list.length>=friendLimit||!validCount(baseline))return;
  return [...list,{id,nickname:name,since:today,baseline}];
}

// The day the friendship began only counts new completions after the saved tally.
// Earlier conversations may arrive via history sync, so never subtract lifetime totals.
export const stages=[0,3,7,30] as const;
export function friendship(friend:FishFriend,through:string,days:DialogueDays) {
  let rounds=0,active=0,first='',peak='',most=0;
  for(const [day,n] of Object.entries(days)){
    if(day<friend.since||day>through||!validCount(n)||!validDate(day))continue;
    const count=day===friend.since?n-friend.baseline:n;
    if(count<=0)continue;
    if(!first||day<first)first=day;
    if(count>most||(count===most&&day<peak)){peak=day;most=count;}
    rounds+=count;
    active++;
  }
  const age=Math.max(0,(Date.parse(through)-Date.parse(friend.since))/86400000+1);
  const level=stages.findLastIndex(min=>active>=min);
  return {rounds,active,first,peak,most,age,level};
}
