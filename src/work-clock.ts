/** Local wall-clock shifts. The estimate spreads the annual salary across that calendar year's paid hours. */
export interface WorkSchedule {
  start: string;
  end: string;
  weekdays: number[];
  annual: number;
  hidePay?: boolean;
  breakStart?: string;
  breakEnd?: string;
  extraWork: string[];
  extraRest: string[];
}
const dayMinutes = 1440;
/** Civil days after today through December 31. Local DST changes do not affect the count. */
export function daysLeftInYear(now:Date):number {
  const year=now.getFullYear();
  return (Date.UTC(year,11,31)-Date.UTC(year,now.getMonth(),now.getDate()))/86_400_000;
}
const clock = /^([01]\d|2[0-3]):[0-5]\d$/;
const minutes = (s:string) => Number(s.slice(0,2))*60 + Number(s.slice(3));
const after = (point:number,start:number) => point < start ? point+dayMinutes : point;
function validDate(value:unknown):value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y,m,d]=value.split('-').map(Number);
  const date=new Date(y,m-1,d,12);
  return date.getFullYear()===y && date.getMonth()+1===m && date.getDate()===d;
}
export function validSchedule(x:unknown):x is WorkSchedule {
  if (!x || typeof x !== 'object') return false;
  const v=x as WorkSchedule;
  if (!clock.test(v.start) || !clock.test(v.end) || v.start===v.end || !Number.isFinite(v.annual) || v.annual<0 || (v.hidePay!==undefined && typeof v.hidePay!=='boolean') || v.annual>1e10) return false;
  if (!Array.isArray(v.weekdays) || !v.weekdays.length || v.weekdays.length>7 || new Set(v.weekdays).size!==v.weekdays.length ||
      !v.weekdays.every(n=>Number.isInteger(n) && n>=0 && n<=6)) return false;
  if (![v.extraWork,v.extraRest].every(a=>Array.isArray(a) && a.length<=1000 && a.every(validDate)) ||
      v.extraRest.some(d=>v.extraWork.includes(d))) return false;
  if (!v.breakStart && !v.breakEnd) return true;
  if (!v.breakStart || !v.breakEnd || !clock.test(v.breakStart) || !clock.test(v.breakEnd)) return false;
  const start=minutes(v.start), end=after(minutes(v.end),start);
  const pause=after(minutes(v.breakStart),start), resume=after(minutes(v.breakEnd),start);
  return start<pause && pause<resume && resume<end;
}
const dateKey=(d:Date)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
type Span = [number,number];
export function compileWorkYear(s:WorkSchedule,year:number) {
  if (!validSchedule(s)) throw Error('Invalid work schedule');
  const work=new Set(s.extraWork),rest=new Set(s.extraRest);
  const spans:Span[]=[], shifts:Span[]=[];
  const begin=new Date(year,0,1).getTime(), end=new Date(year+1,0,1).getTime();
  const startMinute=minutes(s.start), endMinute=after(minutes(s.end),startMinute);
  let annualMs=0;
  // Include yesterday's overnight shift in the first hours of January.
  for(let day=new Date(year-1,11,31,12);day.getTime()<end;day.setDate(day.getDate()+1)) {
    const key=dateKey(day);
    if (!work.has(key) && (rest.has(key) || !s.weekdays.includes(day.getDay()))) continue;
    const at=(m:number)=>new Date(day.getFullYear(),day.getMonth(),day.getDate(),0,m).getTime();
    const opening=at(startMinute), closing=at(endMinute);
    shifts.push([opening,closing]);
    const pieces:Span[]=s.breakStart && s.breakEnd ? [[opening,at(after(minutes(s.breakStart),startMinute))],[at(after(minutes(s.breakEnd),startMinute)),closing]] : [[opening,closing]];
    for (const [from,to] of pieces) {
      const a=Math.max(begin,from),b=Math.min(end,to);
      if(b>a){annualMs+=b-a;spans.push([a,b]);}
    }
  }
  return {year,annualMs,spans,shifts,salary:s.annual};
}
function firstEndingAfter(spans:Span[],time:number) {
  let lo=0,hi=spans.length;
  while(lo<hi){const mid=(lo+hi)>>>1;if(spans[mid]![1]<=time)lo=mid+1;else hi=mid;}
  return lo;
}
export function readWorkClock(plan:ReturnType<typeof compileWorkYear>,now:Date) {
  const t=now.getTime(), midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();
  const tomorrow=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1).getTime();
  const shift=plan.shifts[firstEndingAfter(plan.shifts,t)];
  const active=!!shift && shift[0]<=t;
  const workedToday=plan.shifts.some(([a,b])=>b>midnight && a<tomorrow);
  let earnedMs=0,todayMs=0;
  for (const [a,b] of plan.spans) {
    if(a>t) break;
    const end=Math.min(t,b);earnedMs+=end-a;todayMs+=Math.max(0,end-Math.max(a,midnight));
  }
  const rate=plan.annualMs ? plan.salary/plan.annualMs : 0;
  const state=active?'working':shift && shift[0]<tomorrow?'before':workedToday?'finished':'rest';
  return {today:todayMs*rate,year:earnedMs*rate,state,remaining:shift && (state==='working' || state==='before') ? Math.max(0,Math.ceil((shift[1]-t)/1000)) : undefined};
}
export function timeLeft(seconds:number) {
  const h=Math.floor(seconds/3600),m=Math.floor(seconds/60)%60,s=seconds%60;
  return [h,m,s].map(v=>String(v).padStart(2,'0')).join(':');
}
