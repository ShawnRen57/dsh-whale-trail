import {frameItems} from "./frames.ts";
import {partnerItems} from './partner-catalog.ts';
/** One chronological stock ledger per profile. Cross-device merges share the same tank and elapsed time. */
import {randomUUID} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import {z} from 'zod';
import {COIN_HOUR, WELCOME_COINS, RATE_SCALE, fishCoinRate, legacyFishCoinRate, tankCoinRate, type EconomyView} from './economy.ts';
import {SHOP_ITEMS, legacyShopPrices, isInSeason, type ShopItem} from './shop-catalog.ts';
import type {LedgerView} from './engine.ts';

const id = z.string().min(1).max(128);
const ids = z.array(id).max(2048);
const actionSchema = z.discriminatedUnion('type', [
  z.strictObject({type:z.literal('stock'), fish:ids, edition:z.literal(3).optional()}),
  z.strictObject({type:z.literal('collect')}),
  z.strictObject({type:z.literal('buy'), item:id, edition:z.literal(3).optional(), paid:z.int().nonnegative().optional()}),
  z.strictObject({type:z.literal('equip'), item:id, equipped:z.boolean()}),
  z.strictObject({type:z.literal('legacy'), items:ids, equipped:ids}),
]);
type Action = z.infer<typeof actionSchema>;
const recordSchema = z.strictObject({id:z.uuid(), at:z.int().nonnegative(), order:z.int().min(0), action:actionSchema});
type Record = z.infer<typeof recordSchema>;
const entriesSchema = z.array(recordSchema).max(100000);
const oldEntries=entriesSchema.refine(records=>records.every(r=>!('edition' in r.action)));
export const oceanBackupSchema = z.discriminatedUnion('version', [
  z.strictObject({version:z.literal(1),entries:oldEntries}),
  z.strictObject({version:z.literal(2),entries:oldEntries,creditedThrough:z.int().nonnegative().optional()}),
  z.strictObject({version:z.literal(3),entries:entriesSchema,creditedThrough:z.int().nonnegative().optional(),legacyThrough:z.int().nonnegative()}),
]);
export type OceanBackup = z.infer<typeof oceanBackupSchema>;
const byId = new Map<string,ShopItem>([...SHOP_ITEMS,...partnerItems,...frameItems].map(item=>[item.id,item]));
const byTime = (a:Record,b:Record) => a.at-b.at || a.order-b.order || a.id.localeCompare(b.id);
const sorted = (items:Iterable<string>) => [...new Set(items)].sort();
const sameIds = (a:readonly string[],b:readonly string[]) => a.length===b.length && a.every((x,i)=>x===b[i]);
interface Wallet {
  units:bigint; at:number; order:number; rate:number; legacyRate:number; legacyThrough:number;
  fish:string[]; owned:Set<string>; display:Map<string,string>;
  decorByYear:EconomyView['decorByYear'];
}
const coin = BigInt(COIN_HOUR * RATE_SCALE);
function initial(legacyThrough:number):Wallet {
  return {units:BigInt(WELCOME_COINS)*coin,at:0,order:-1,rate:0,legacyRate:0,legacyThrough,
    fish:[],owned:new Set(),display:new Map(),decorByYear:{}};
}
function advance(w:Wallet,to:number) {
  if(to<=w.at)return;
  const oldMs=w.legacyRate>0?Math.max(0,Math.min(w.legacyThrough,to)-w.at):0;
  w.units+=BigInt(oldMs)*BigInt(w.legacyRate*RATE_SCALE)
         +BigInt(to-w.at-oldMs)*BigInt(w.rate*RATE_SCALE);
  w.at=to;
}
interface Entitlements {dates:readonly string[];fish:Map<string,number>; chapters:Map<string,number>; badges:Map<string,number>}
function entitlements(view:LedgerView):Entitlements {
  const chapters=new Map(view.collection.chapters.filter(c=>c.unlocked).map(c=>[c.id,c.completedAt!]));
  const fish=new Map(view.collection.chapters.filter(c=>c.unlocked).flatMap(c=>c.rewards.map(id=>[id,c.completedAt!] as const)));
  // A resident previously stocked under a valid old receipt keeps its home
  // when web-import corrections subsequently lower the corresponding chapter.
  for(const id of view.collection.unlockedDecor)if(!fish.has(id))fish.set(id,0);
  return {dates:view.activeDates,chapters,fish,badges:new Map(view.earned.map(b=>[b.id,b.achievedAt!]))};
}
function allowedAt(grants:Map<string,number>,id:string,at:number) {return (grants.get(id)??Infinity)<=at;}
function itemFor(id:string) {
  const item=byId.get(id);
  if(!item)throw new Error('海洋商店没有这件商品');
  return item;
}

export class OceanLedger {
  private readonly db:DatabaseSync;
  private readonly date:(at:number)=>string;
  private readonly now:()=>number;
  private cachedView?: {view:LedgerView; head:string; wallet:Wallet};
  constructor(db:DatabaseSync,date:(at:number)=>string,now:()=>number) {
    this.db=db; this.date=date; this.now=now;
    db.exec('CREATE TABLE IF NOT EXISTS ocean_events(id TEXT PRIMARY KEY, record TEXT NOT NULL)');
  }
  private entries():Record[] {
    return this.db.prepare('SELECT record FROM ocean_events').all().map(row=>JSON.parse(String(row.record)) as Record).sort(byTime);
  }
  private put(entry:Record) {
    const value=JSON.stringify(recordSchema.parse(entry));
    const old=this.db.prepare('SELECT record FROM ocean_events WHERE id=?').get(entry.id);
    if(old && old.record!==value && JSON.stringify(recordSchema.parse(JSON.parse(String(old.record))))!==value)throw new Error('同一笔海洋交易在两份存档中不一致');
    if(!old)this.cachedView=undefined;
    if(!old)this.db.prepare('INSERT INTO ocean_events VALUES (?,?)').run(entry.id,value);
  }
  private authorizePurchase(item:ShopItem,at:number,grants:Entitlements) {
    if(item.startsOn || item.endsOn) {
      const day=this.date(at);
      if(!isInSeason(item,day,grants.dates))
        throw new Error('当前不在这件商品的发售日期内');
    }
    if(item.badgeId && !allowedAt(grants.badges,item.badgeId,at))throw new Error('需要先获得这件商品对应的限定徽章');
  }
  private apply(w:Wallet,entry:Record) {
    const {at,order,action}=entry;
    advance(w,at); w.order=order;
    if(action.type==='stock') {
      w.fish=sorted(action.fish.filter(id=>fishCoinRate(id)>0));
      w.rate=tankCoinRate(w.fish);
      w.legacyRate=action.edition===3?0:w.fish.reduce((sum,id)=>sum+legacyFishCoinRate(id),0);
      return;
    }
    // v1 moved already-produced coins between two pockets. Their sum never changed.
    if(action.type==='collect')return;
    if(action.type==='legacy') {
      for(const id of action.items) {
        const item=itemFor(id);
        if(item.legacyChapterId){
          // A migrated chapter gift predates this receipt. Do not date it to the upgrade.
          w.decorByYear=undefined;
          w.owned.add(id);
        }
      }
      for(const id of action.equipped) {
        const item=itemFor(id);
        if(w.owned.has(id) && item.legacyChapterId)w.display.set(item.slot,id);
      }
      return;
    }
    const item=itemFor(action.item);
    if(action.type==='buy') {
      if(w.owned.has(item.id))return;
      const price=action.paid??(action.edition===3?item.price:legacyShopPrices[item.id]);
      const cost=BigInt(price)*coin;
      if(w.units<cost)throw new Error('金币不足，鱼缸持续产币后即可购买');
      w.units-=cost; w.owned.add(item.id);
      if(w.decorByYear && item.slot!=='partner'){
        const year=at>0?this.date(at).slice(0,4):'';
        if(/^\d{4}$/.test(year))w.decorByYear[year]=(w.decorByYear[year]??0)+1;
        else w.decorByYear=undefined;
      }
    } else {
      if(item.slot==='partner')throw new Error('伙伴用品不能作为水族馆陈设');
      if(!w.owned.has(item.id))throw new Error('请先购买这件装饰');
      if(action.equipped)w.display.set(item.slot,item.id);
      else if(w.display.get(item.slot)===item.id)w.display.delete(item.slot);
    }
  }
  private load():Wallet {
    const w=initial(this.legacyThrough());
    for(const entry of this.entries())this.apply(w,entry);
    return w;
  }
  private legacyThrough():number {
    return Number(this.db.prepare("SELECT value FROM config WHERE key='oceanLegacyThrough'").get()?.value??0);
  }
  private setLegacyThrough(at:number) {
    this.db.prepare("INSERT OR REPLACE INTO config (key,value) VALUES ('oceanLegacyThrough',?)").run(String(at));
    this.cachedView=undefined;
  }
  /** Old stock earns at its original rate up to this profile's first upgrade.
   * A new stock entry always uses current rates, regardless of any imported legacy checkpoint. */
  adoptRates() {
    if(this.db.prepare("SELECT 1 FROM config WHERE key='oceanLegacyThrough'").get())return;
    const rows=this.entries();
    const at=rows.length?Math.max(Math.floor(this.now()),this.creditedThrough(),rows.at(-1)?.at??0):0;
    this.setLegacyThrough(at);
    if(at>this.creditedThrough())this.rememberCredit(at);
  }
  // A single clock checkpoint keeps an acknowledged credit spendable after clock rollback.
  // Its timestamp is merged by maximum; it cannot add income to the stock timeline.
  private creditedThrough():number {
    return Number(this.db.prepare("SELECT value FROM config WHERE key='oceanCreditedThrough'").get()?.value ?? 0);
  }
  private rememberCredit(at:number) {
    this.db.prepare("INSERT OR REPLACE INTO config (key,value) VALUES ('oceanCreditedThrough',?)").run(String(at));
  }
  private project(w:Wallet):EconomyView {
    const checkpoint=this.creditedThrough();
    advance(w,checkpoint);
    const prior=w.units/coin;
    const asOf=Math.max(w.at,Math.floor(this.now()));
    advance(w,asOf);
    if(w.units/coin>prior) this.rememberCredit(asOf);
    const remainder=Number(w.units%coin)/RATE_SCALE;
    return {balance:Number(w.units/coin),remainder,coinsPerHour:w.rate,asOf,
      nextCoinAt:w.rate?asOf+Math.ceil((COIN_HOUR-remainder)/w.rate):null,
      owned:sorted(w.owned),equipped:sorted(w.display.values()),
      ...(w.decorByYear&&Object.keys(w.decorByYear).length?{decorByYear:{...w.decorByYear}}:{})};
  }
  private add(w:Wallet,action:Action) {
    const at=Math.max(this.creditedThrough(),w.at,Math.floor(this.now()));
    const entry={id:randomUUID(),at,order:at===w.at?w.order+1:0,action};
    this.apply(w,entry); this.put(entry);
  }
  view(view:LedgerView):EconomyView {
    const head=String(this.db.prepare('SELECT id FROM ocean_events ORDER BY rowid DESC LIMIT 1').get()?.id??'');
    if(this.cachedView?.view!==view || this.cachedView.head!==head)
      this.cachedView={view,head,wallet:this.load()};
    // Project only the credit clock; UI reads never journal an entry or start another production period.
    return this.project({...this.cachedView.wallet});
  }
  execute(action:Exclude<Action,{type:'collect'}>,view:LedgerView) {
    const grants=entitlements(view), w=this.load();
    if(action.type==='stock') {
      if(action.fish.some(id=>!grants.fish.has(id)))throw new Error('只能放入真实解锁的海洋生物');
      action={...action,fish:sorted(action.fish),edition:3};
      if(sameIds(w.fish,action.fish))return;
    }
    if(action.type==='buy') {
      if(w.owned.has(action.item))return;
      const item=itemFor(action.item);
      // Sale windows follow the profile's present civil day even if the OS clock went backwards.
      const lastCredit=Math.max(w.at,this.creditedThrough());
      if((item.startsOn||item.endsOn) && lastCredit>this.now() && this.date(lastCredit)!==this.date(this.now()))
        throw new Error('设备时钟早于上次海洋交易，请校准时间后购买限定装饰');
      this.authorizePurchase(item,this.now(),grants);
      action={...action,paid:item.price,edition:3};
    }
    if(action.type==='equip' && w.owned.has(action.item) && (w.display.get(itemFor(action.item).slot)===action.item)===action.equipped)return;
    this.add(w,action);
  }
  /** Retain previously admitted residents only. No new rewards from corrected sessions. */
  historicalResidents():string[] {
    const rows=this.db.prepare(`SELECT DISTINCT fish.value AS id FROM ocean_events, json_each(record,'$.action.fish') AS fish
      WHERE json_extract(record,'$.action.type')='stock' ORDER BY fish.value`).all();
    return rows.map(row=>String(row.id)).filter(id=>fishCoinRate(id)>0);
  }
  /** Called inside the same transaction as fish preferences, so a bad preset changes nothing. */
  applyLayout(ids:readonly string[]) {
    const w=this.load();
    const bySlot=new Map<string,string>();
    for(const id of ids) {
      const item=itemFor(id);
      if(item.slot==='partner')throw new Error('伙伴用品不能作为水族馆陈设');
      if(!w.owned.has(id))throw new Error('布景包含未购买的装饰，未修改当前水族馆');
      if(bySlot.has(item.slot))throw new Error('同一位置只能放一件装饰');
      bySlot.set(item.slot,id);
    }
    for(const [slot,id] of w.display)if(!bySlot.has(slot))this.add(w,{type:'equip',item:id,equipped:false});
    for(const [slot,id] of bySlot)if(w.display.get(slot)!==id)this.add(w,{type:'equip',item:id,equipped:true});
  }
  /** Only chapters that were earned by the migration date supply grandfathered decor. */
  grandfather(view:LedgerView,cutoff:number,selected:readonly string[],eligible?:ReadonlySet<string>) {
    const grants=entitlements(view),w=this.load();
    const items=SHOP_ITEMS.filter(item=>item.legacyChapterId && (!eligible || eligible.has(item.legacyChapterId)) && allowedAt(grants.chapters,item.legacyChapterId,cutoff) && !w.owned.has(item.id)).map(item=>item.id);
    if(items.length)this.add(w,{type:'legacy',items,equipped:selected.filter(id=>items.includes(id))});
  }
  export():OceanBackup {
    const creditedThrough=this.creditedThrough();
    return {version:3,legacyThrough:this.legacyThrough(),entries:this.entries(),...(creditedThrough ? {creditedThrough} : {})};
  }
  import(data:OceanBackup,view:LedgerView) {
    const grants=entitlements(view);
    if(data.version!==1 && data.creditedThrough && data.creditedThrough>this.creditedThrough()) {
      if(data.creditedThrough>this.now()+300000)throw new Error('海洋商店存档时钟超前，请核对设备时间');
      this.rememberCredit(data.creditedThrough);
    }
    let legacyThrough=data.version===3?data.legacyThrough:0;
    if(data.version<3 && data.entries.length){
      // A first restoration of a retired wallet also includes offline time to the upgrade.
      // Later re-imports accept only a newer old-client transaction/checkpoint as evidence.
      const latest=data.entries.reduce((at,r)=>Math.max(at,r.at),0);
      const proof=Math.max(latest,data.version===2?data.creditedThrough??0:0);
      legacyThrough=this.legacyThrough()===0?Math.max(Math.floor(this.now()),proof):proof;
    }
    if(legacyThrough>this.legacyThrough()){
      if(legacyThrough>this.now()+300000)throw new Error('海洋商店存档时钟超前，请核对设备时间');
      this.setLegacyThrough(legacyThrough);
      if(legacyThrough>this.creditedThrough())this.rememberCredit(legacyThrough);
    }
    for(const entry of data.entries) {
      const known=this.db.prepare('SELECT 1 FROM ocean_events WHERE id=?').get(entry.id);
      if(!known) {
        if(entry.at>this.now()+300000)throw new Error('海洋商店存档时钟超前，请核对设备时间');
        const a=entry.action;
        // Revalidate newly admitted events against the merged evidence. Once accepted,
        // their price and ownership remain durable even across OS clock rollbacks.
        if(a.type==='stock' && a.fish.some(id=>!allowedAt(grants.fish,id,entry.at)))continue;
        if(a.type==='legacy' && [...a.items,...a.equipped].some(id=>{
          const chapter=itemFor(id).legacyChapterId;
          return !chapter || !allowedAt(grants.chapters,chapter,entry.at);
        }))continue;
        if(a.type==='buy') {
          if(data.version===3 && a.edition!==3 && entry.at>data.legacyThrough)throw new Error('历史商品收据晚于旧版商店的结算时间');
          const item=itemFor(a.item);
          this.authorizePurchase(item,entry.at,grants);
          const listed=a.edition===3?item.price:legacyShopPrices[item.id];
          if(listed===undefined || (a.paid!==undefined && a.paid!==listed))throw new Error('备份的商品价格与版本目录不一致');
        }
      }
      this.put(entry);
    }
    // Replay the merged timeline before commit: overlapping offline time cannot be minted twice.
    // Divergent purchases that spent the same coins are rejected atomically instead of losing either wallet.
    try {this.load();}
    catch(error) {
      if(error instanceof Error && error.message.includes('金币不足'))
        throw new Error('两台设备分别消费了同一份余额，金币不足以合并这些购买记录。两份原存档都可继续使用。');
      throw error;
    }
  }
}
