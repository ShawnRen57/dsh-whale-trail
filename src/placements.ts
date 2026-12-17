/** Drafts describe visible props only. Ownership and slots stay in the ocean ledger. */
import {z} from 'zod';
import {SHOP_ITEMS} from './shop-catalog.ts';

const ids=new Set(SHOP_ITEMS.filter(item=>item.slot!=='waters').map(item=>item.id));
export const weatherMode=z.enum(['auto','clear','overcast','rain','snow','aurora','meteor','plankton','bloom','whales','off']);
export const placements=z.array(z.strictObject({
  id:z.string().max(80).refine(id=>ids.has(id)),
  x:z.number().min(0).max(1),foot:z.number().min(.25).max(1),
  layer:z.enum(['far','mid','near']),scale:z.number().min(.65).max(1.55),flip:z.boolean(),
})).max(ids.size).refine(entries=>new Set(entries.map(e=>e.id)).size===entries.length);
export type Layout=z.infer<typeof placements>;
export type Placement=Layout[number];
export function activeLayout(layout:Layout|undefined,equipped:readonly string[]) {
  return (layout??[]).filter(item=>equipped.includes(item.id)).sort((a,b)=>a.id.localeCompare(b.id));
}
export function sameLayout(a:Layout|undefined,b:Layout|undefined,equipped:readonly string[]){
  const right=activeLayout(b,equipped), left=activeLayout(a,equipped);
  return left.length===right.length && left.every(({id,x,foot,layer,scale,flip},i)=>{
    const r=right[i];
    return id===r.id&&x===r.x&&foot===r.foot&&layer===r.layer&&scale===r.scale&&flip===r.flip;
  });
}
