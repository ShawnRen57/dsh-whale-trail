/** Assemble the four original illustration plates into the 2027 seasonal seals.
 * Run from the repository root: node scripts/festival-art/build-2027.mjs
 */
import {mkdir,readFile} from 'node:fs/promises';
import sharp from 'sharp';

const plates = [
  ['new-year','laba','valentine','new-year-eve','spring','lantern'],
  ['womens-day','qingming','earth-day','book-day','labour-day','childrens-day'],
  ['oceans-day','dragon-boat','qixi','ghost-festival','mid-autumn','national-day-cn'],
  ['double-ninth','programmer-day','halloween','thanksgiving','winter-solstice','christmas'],
];
const catalog = JSON.parse(await readFile('assets/catalog.json','utf8'));
const badges = catalog.filter(b => b.family === 'festival' && b.threshold === 2027);
const calendar = JSON.parse(await readFile('assets/calendar-2027.json','utf8'));
import {ink,bronze,escape,face,paperDisc,artworkMask} from './seal-frame.mjs';
async function seal(plate,cell,badge) {
  // Each illustrated disc is centred within its 512-square plate cell. Bleed the
  // composition under the dark rim, so the source paper cannot form pale seams.
  const crop = {left:cell%3*512+23,top:Math.floor(cell/3)*512+23,width:466,height:466};
  const image=await sharp(plate).extract(crop).resize(684,684).png().toBuffer();
  const vignette=await sharp({create:{width:1024,height:1024,channels:4,background:'#0000'}})
    .composite([{input:image,left:170,top:154},{input:artworkMask,blend:'dest-in'}]).png().toBuffer();
  const original='assets/badges/'+badge.id+'.png';
  await sharp(paperDisc).composite([{input:vignette},{input:face(badge.label)}]).png().toFile(original);
  await sharp(original).resize(384,384).webp({quality:88,alphaQuality:100}).toFile('assets/web/'+badge.id+'.webp');
  await sharp(original).resize(256,256).png().toFile('assets/png-256/'+badge.id+'.png');
}

async function reviewSheet() {
  const columns=6,width=2400,height=1990, margin=72, cell=(width-margin*2)/columns;
  const ordered=Object.entries(calendar.dates).sort(([,a],[,b])=>a.localeCompare(b));
  let type=`<g fill="${ink}" font-family="PingFang SC, Noto Sans CJK SC, Arial Unicode MS, sans-serif">
    <text x="86" y="113" font-size="68" font-weight="bold" letter-spacing="5">星潮航海志</text>
    <text x="86" y="173" font-size="30">鲸迹 · 2027 节日限定徽章</text>
    <text x="2315" y="151" fill="${bronze}" font-family="Georgia,serif" font-size="72" text-anchor="end">2027</text>
    <path d="M86 200H2314" stroke="${bronze}" stroke-width="2"/>`;
  const overlays=[];
  for(const [index,[key,date]] of ordered.entries()) {
    const badge=badges.find(b=>b.id==='festival.'+key+'.2027');
    const cx=Math.round(margin+cell*(index%columns+.5)),top=224+Math.floor(index/columns)*440;
    const title=badge.name.replace(/\s*·\s*2027$/,'');
    overlays.push({input:await sharp('assets/badges/'+badge.id+'.png').resize(326,326).png().toBuffer(),left:cx-163,top});
    type+=`<text x="${cx}" y="${top+362}" font-size="29" font-weight="bold" text-anchor="middle">${escape(title)}</text>
      <text x="${cx}" y="${top+400}" fill="#516573" font-size="22" text-anchor="middle">${date.substring(5).replace('-',' / ')}　${escape(calendar.names[key].split(/[（(]/)[0])}</text>`;
  }
  const layout=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#f9f4e9"/>${type}</g></svg>`);
  await sharp(layout).composite(overlays).webp({quality:91,smartSubsample:true}).toFile('docs/images/festivals-2027.webp');
}
if(badges.length!==24 || Object.keys(calendar.dates).length!==24) throw Error('Expected the complete 24-seal calendar.');
for(const dir of ['assets/badges','assets/web','assets/png-256','docs/images'])await mkdir(dir,{recursive:true});
for(const [p,keys] of plates.entries()) {
  const input=new URL('./2027/plate-'+(p+1)+'.webp',import.meta.url);
  const bytes=await readFile(input);
  for(const [cell,key] of keys.entries()){
    const badge=badges.find(b=>b.id==='festival.'+key+'.2027');
    if(!badge) throw Error('Missing catalog seal: '+key);
    await seal(bytes,cell,badge);
  }
}
await reviewSheet();
console.log('Exported 24 original 2027 seals, 48 runtime derivatives and the chronological proof sheet.');
