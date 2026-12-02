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
const ink = '#102d49', paper = '#fff4dc', bronze = '#aa7b42';
const escape = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const svg = content => Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1024" height="1024" viewBox="0 0 512 512">'+content+'</svg>');
const paperDisc = svg(`<circle cx="256" cy="256" r="250" stroke="${ink}" stroke-width="4" fill="${paper}"/>`);
const artworkMask = svg('<circle cx="256" cy="248" r="171" fill="white"/>');

function compass(x,y) {
  return `<g transform="translate(${x},${y})"><path fill="${ink}" d="M0 -13 3.7 -3.7 13 0 3.7 3.7 0 13 -3.7 3.7 -13 0 -3.7 -3.7Z"/><path fill="${bronze}" d="M0 -8 1.8 -1.8 7 0 1.8 1.8 0 8 -1.8 1.8 -7 0 -1.8 -1.8Z"/></g>`;
}
// Place each printed letter on a tangent. Some SVG rasterizers silently omit
// textPath. The optical letter spacing is in ems, then mapped onto the arc.
const advances = {
  A:.51,B:.55,C:.55,D:.55,E:.42,F:.40,G:.55,H:.56,I:.29,J:.33,K:.54,L:.38,M:.72,
  N:.54,O:.55,P:.50,Q:.55,R:.54,S:.52,T:.46,U:.55,V:.52,W:.81,X:.48,Y:.47,Z:.40,' ':.28,'-':.29,
};
function curvedLetters(label,top) {
  const size=top?50:label.length>16?38:43, stretch=top?1.16:1.12;
  const radius=top?184:226, opticalRadius=top?204:210;
  const widths=Array.from(label,c=>(advances[c]??.55)*size*stretch+(top?2.7:1.9));
  let edge=-widths.reduce((a,b)=>a+b,0)/2;
  return Array.from(label,(ch,i)=>{
    const offset=(edge+widths[i]/2)/opticalRadius;
    edge+=widths[i];
    const angle=top?offset-Math.PI/2:Math.PI/2-offset;
    const x=256+radius*Math.cos(angle),y=256+radius*Math.sin(angle);
    const rotate=angle*180/Math.PI+(top?90:-90);
    return `<text transform="translate(${x} ${y}) rotate(${rotate}) scale(${stretch} 1)" font-size="${size}">${escape(ch)}</text>`;
  }).join('');
}
function face(label) {
  const ringFont = 'Impact, Avenir Next Condensed, Arial Narrow, sans-serif';
  return svg(`  <g fill="none">
    <circle cx="256" cy="256" r="239" stroke="${ink}" stroke-width="8"/>
    <circle cx="256" cy="256" r="233" stroke="${bronze}" stroke-width="1.4"/>
    <circle cx="256" cy="248" r="171.5" stroke="${ink}" stroke-width="5"/>
    <circle cx="256" cy="248" r="176" stroke="${bronze}" stroke-width="1.3"/>
  </g>
  <g fill="${ink}" font-family="${ringFont}" text-anchor="middle">
    ${curvedLetters('DSH WHALE TRAIL',true)}
    ${curvedLetters(label,false)}
  </g>
  ${compass(54,339)}${compass(458,339)}
  <rect x="178" y="365" width="156" height="49" rx="18" stroke="${ink}" stroke-width="5" fill="${paper}"/>
  <path d="M191 380Q192 373 203 373M309 406Q322 406 322 400" fill="none" stroke="${bronze}" stroke-width="1.7"/>
  <text transform="translate(256 405) scale(1.18 1)" text-anchor="middle" fill="${ink}" font-size="46" font-family="${ringFont}" letter-spacing="1.4">2027</text>`);
}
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
