import {COIN_HOUR, WELCOME_COINS, projectedBalance, type EconomyView} from '../economy.ts';
import {SHOP_ITEMS, type ShopItem} from '../shop-catalog.ts';

const inventory = new Map(SHOP_ITEMS.map(g => [g.id, g]));

/** Keep the shelf stable while a new coin arrives. First purchases come before premium scenery. */
export function regularOrder(a: ShopItem, b: ShopItem) {
  const group = (g: ShopItem) => g.price <= WELCOME_COINS ? 0 : g.slot === 'waters' ? 1 : 2;
  return group(a) - group(b) || a.price - b.price;
}

export function tryPlacement(equipped: readonly string[], item: ShopItem) {
  const old = equipped.find(id => inventory.get(id)?.slot === item.slot);
  const rest = equipped.filter(id => inventory.get(id)?.slot !== item.slot);
  return {
    replacing: old && old !== item.id ? inventory.get(old) : undefined,
    trial: old === item.id ? rest : [...rest, item.id],
  };
}

/** Annual goods have a sale window. Festival goods only require their dated badge. */
export function offerFor(g: ShopItem, wallet: EconomyView, badgeIds: ReadonlySet<string>, today: string, now: number, inSeason:boolean) {
  const placed = wallet.equipped.includes(g.id), owned = wallet.owned.includes(g.id);
  const missing = Math.max(0, g.price - projectedBalance(wallet, now));
  const state = owned ? placed ? 'placed' : 'owned'
    : g.startsOn && today < g.startsOn ? 'upcoming'
    : !inSeason ? 'ended'
    : g.badgeId && !badgeIds.has(g.badgeId) ? 'badge'
    : missing ? 'saving' : 'ready';
  const delay = !missing || wallet.coinsPerHour <= 0 || !Number.isFinite(wallet.remainder)
    ? null
    : Math.ceil(((g.price - wallet.balance) * COIN_HOUR - wallet.remainder) / wallet.coinsPerHour)
      - Math.max(0, now - wallet.asOf);
  return {state, placed, owned, missing, delay, ...tryPlacement(wallet.equipped, g)};
}

export function shortDelay(delay: number, english: boolean) {
  const m = Math.max(1, Math.ceil(delay / 60_000));
  const h = Math.ceil(m / 60);
  if (m < 60) return m + (english ? ' min' : ' 分钟');
  if (m < 1440) return english ? Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'')
    : Math.floor(m/60)+' 小时'+(m%60?' '+m%60+' 分':'');
  return english ? Math.floor(h/24)+'d'+(h%24?' '+h%24+'h':'')
    : Math.floor(h/24)+' 天'+(h%24?' '+h%24+' 小时':'');
}
