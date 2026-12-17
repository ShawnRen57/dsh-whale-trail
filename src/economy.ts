import {CHAPTERS} from './collection.ts';

export interface EconomyView {
  balance: number;
  /** Fraction of the next coin, measured in coin-milliseconds per hour. */
  remainder: number;
  coinsPerHour: number;
  owned: string[];
  equipped: string[];
  /** First purchases of tank decor by local year, only when the history is complete. */
  decorByYear?: Record<string,number>;
  asOf: number;
  nextCoinAt: number | null;
}

export const WELCOME_COINS = 60;
export const COIN_HOUR = 3_600_000;

/** Estimate the live display between authoritative reads; the host checks every purchase. */
export function projectedBalance(view:EconomyView, now=Date.now()):number {
  if (!Number.isFinite(view.remainder)) return view.balance; // An older host requires a restart.
  const elapsed = Math.max(0, Math.floor(now) - view.asOf);
  return view.balance + Math.floor((view.remainder + elapsed * view.coinsPerHour) / COIN_HOUR);
}
// Rates belong to the stable chapter ID; reordering the album must not reprice past production.
const chapterRates: Record<string,number> = {
  c1:6, c16:8, c10:10, c2:12, c17:14, c11:16, c18:18, c3:20, c19:22, c12:24,
  c4:28, c20:31, c13:34, c5:38, c14:42, c6:46, c7:50, c15:56, c8:62, c9:70,
};
const historicalRates = new Map(CHAPTERS.flatMap(chapter => chapter.rewards.map(id => {
  let variety=0;
  for (const letter of id) variety=(variety*31+letter.charCodeAt(0))%5;
  return [id,chapterRates[chapter.id]+variety] as const;
})));
export const legacyFishCoinRate = (id:string) => historicalRates.get(id) ?? 0;

// Order in CHAPTERS can change; earning power belongs to the original chapter ID.
const earningPower: Record<string,number> = {
  c1:1, c16:1, c10:1, c2:1, c17:1,
  c11:2, c18:2, c3:2, c19:2, c12:2, c4:2,
  c20:3, c13:3, c5:3, c14:3, c6:3, c7:3,
  c15:4, c8:4, c9:4,
};
const rates = new Map(CHAPTERS.flatMap(chapter =>
  chapter.rewards.map(id => [id,earningPower[chapter.id]] as const)));
export const fishCoinRate = (id:string) => rates.get(id) ?? 0;
export const RATE_SCALE = 32;

/** Sort by individual production, so rearranging or adding a fish never takes income away. */
export function tankCoinRate(ids:readonly string[]):number {
  const powers = Array.from(new Set(ids),fishCoinRate).filter(x=>x>0).sort((a,b)=>b-a);
  const ticks = powers.reduce((sum,power,i)=>sum + power*(i<8?32:i<24?8:i<56?4:1),0);
  return ticks/RATE_SCALE;
}
export function rateText(rate:number,english=false):string {
  return rate.toLocaleString(english?'en-US':'zh-CN',{maximumFractionDigits:5});
}
