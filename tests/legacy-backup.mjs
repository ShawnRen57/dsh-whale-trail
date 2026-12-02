import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const asset=file=>JSON.parse(readFileSync(new URL('../assets/'+file,import.meta.url),'utf8'));
const {version,timezone,dates,names}=asset('calendar-2026.json');
export const calendar2026={version,timezone,dates,names};
const v4=asset('legacy-catalog-v4.json');
const ids=new Set(v4.map(b=>b.id));
const v4Hash=createHash('sha256').update(JSON.stringify(v4.map(({id,family,threshold})=>({id,family,threshold})))).digest('hex');

export function asV4(data,schema=4){
 Object.assign(data,{schema,rulesVersion:4,calendar:calendar2026,artworkCatalogHash:v4Hash});
 data.awards=data.awards.filter(a=>ids.has(a.id));
 return data;
}
