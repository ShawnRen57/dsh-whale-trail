/** Reuse the same die as the 2027 series and the exact portraits in the annual album. */
import sharp from 'sharp';
import {readFile} from 'node:fs/promises';
import {PERSONA_CODES,personaFor} from '../../src/year-personas.ts';
import {svg,face,paperDisc,artworkMask,escape} from './seal-frame.mjs';

const file='src/client/art/keepers.webp';
const catalog=JSON.parse(await readFile('assets/catalog.json','utf8')).filter(b=>b.family==='mbti');
const shades=[
 ['#3e326f','#8b6fc1','#dab8ff'],['#134c59','#328279','#8de4b4'],
 ['#17396a','#4274ab','#92dcff'],['#823d31','#cd773d','#ffd272']
];
if(catalog.length!==16)throw Error('Expected 16 keeper badges.');
const gallery=[];
let captions='';
for(const [i,code] of PERSONA_CODES.entries()){
 const row=i>>2,col=i%4,role=personaFor(code);
 const b=catalog.find(v=>v.id==='mbti.'+code.toLowerCase());
 if(b?.name!==role.name||b.value!==code)throw Error('Wrong stamp '+code);
 const [deep,mid,light]=shades[row];
 const stars=[[128,175,6],[158,130,11],[379,184,8],[362,145,4],[114,226,4],[395,249,6],[196,113,4],[146,264,9],[352,121,5],[330,308,7]];
 const field=svg(`<rect width="512" height="512" fill="${deep}"/>
    <circle cx="256" cy="273" r="144" fill="${mid}"/>
    <circle cx="256" cy="273" r="139" stroke="${light}" stroke-width="2" fill="none"/>
    <circle cx="256" cy="273" r="157" fill="none" stroke="${light}" stroke-width="5" stroke-dasharray="2 9"/>
    ${stars.map(([x,y,r])=>`<path fill="#ffecae" transform="translate(${x} ${y}) scale(${r*.1})" d="M0 -13L3 -3 11 0 3 3 0 13 -3 3 -11 0 -3 -3Z"/>`).join('')}
    ${[0,1,2,3].map(n=>`<path fill="${n%2?deep:light}" d="M44 ${288+n*19} q28 -32 56 0 t56 0 t56 0 t56 0 t56 0 t56 0 t56 0 t56 0 v150h-448Z"/>`).join('')}
    `);
 const portrait=sharp(file).extract({top:row*320,left:col*320,width:320,height:320});
 const small=await portrait.clone().resize(280).png().toBuffer();
 const character=await portrait.resize(780,780,{kernel:'lanczos3'}).png().toBuffer();
 const disc=await sharp(field).composite([{input:character,left:122,top:183},{input:artworkMask,blend:'dest-in'}]).png().toBuffer();
 const plate='assets/badges/'+b.asset;
 await sharp(paperDisc).composite([{input:disc},{input:face(b.label,code)}]).png().toFile(plate);
 await sharp(plate).resize(384).webp({quality:91,alphaQuality:100}).toFile('assets/web/'+b.id+'.webp');
 await sharp(plate).resize(256).png().toFile('assets/png-256/'+b.id+'.png');
 const x=70+col*455,y=197+row*390;
 gallery.push({input:small,left:x+33,top:y+5},{input:await sharp(plate).resize(164).png().toBuffer(),left:x+250,top:y+110});
 captions+=`<text x="${x+220}" y="${y+335}" font-size="32" fill="${light}" text-anchor="middle" font-weight="700">${code}　${escape(b.name)}</text>`;
}
const cover=Buffer.from(`<svg width="1960" height="1790" xmlns="http://www.w3.org/2000/svg"><rect width="1960" height="1790" fill="#0c1937"/><g font-family="PingFang SC, Noto Sans CJK SC, Arial Unicode MS, sans-serif">
 <text x="104" y="107" font-size="58" font-weight="700" fill="#ffedc8">鲸鱼娘图鉴　/　16 型开发者人格</text>
 <text x="1850" y="101" font-family="monospace" text-anchor="end" font-size="30" fill="#d8e4ff">WHALE TRAIL　✦　ANNUAL EDITION</text>
 <path stroke="#ffd787" stroke-width="2" d="M104 150H1850"/>${captions}
 </g></svg>`);
await sharp(cover).composite(gallery).webp({quality:93,smartSubsample:true}).toFile('docs/images/v40-personas.webp');
