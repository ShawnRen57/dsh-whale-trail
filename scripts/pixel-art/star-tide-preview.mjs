/** Render the public 2027 store plate from the registered, in-game cutouts. */
import sharp from 'sharp';
import {SHOP_ITEMS} from '../../src/shop-catalog.ts';
import {tiles} from '../../src/pixel/art/shop/index.ts';

const stamp = 2027;
const festivals = SHOP_ITEMS.filter(g=>g.badgeId?.endsWith('.'+stamp));
const annual = SHOP_ITEMS.filter(g=>g.startsOn==='2027-01-01');
const captions = ['春节','情人节','端午','世界海洋日','七夕','中元','中秋','万圣节前夜','圣诞节'];
const width=1536, height=1110, left=48, top=193, cellW=352, cellH=278, gap=11;
const pictures=[];
const font = "font-family='PingFang SC, Noto Sans CJK SC, sans-serif'";
const text=(x,y,value,size,color,bold=false)=>`<text x="${x}" y="${y}" ${font} font-size="${size}" font-weight="${bold?620:400}" fill="${color}">${value}</text>`;
let background=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
 <rect width="100%" height="100%" fill="#152f3f"/>`;
background+=text(left,53,'鲸迹     /     海洋商店',20,'#9cd6c9',true);
background+=text(left,122,'2027   星潮航海志',55,'#f8eed8',true);
background+=text(left,158,'节日款凭当届徽章与金币兑换。年份款在 2027 年内发售。',21,'#bfcdc7');
// An eight-point compass rose anchors the corner of the printed collection plate.
background+='<g transform="translate(1420 90)" fill="none" stroke="#6a9492"><circle r="56"/><circle r="45" stroke-dasharray="2 9"/><path d="M-69 0H69 M0-69V69"/><path d="M0-48L7-7 48 0 7 7 0 48-7 7-48 0-7-7Z" fill="#a4c8b7"/><path d="M0-48L0 0 7-7ZM48 0L0 0 7 7ZM0 48L0 0-7 7ZM-48 0L0 0-7-7Z" fill="#d5ae66" stroke="none"/></g>';
for(let row=0;row<3;row++){
  for(let col=0;col<4;col++){
    const slot=row*3+col;
    const keepsake=col===3?annual[row]:festivals[slot];
    const x=left+col*(cellW+gap), y=top+row*(cellH+gap);
    const paper=col===3?'#e4ecde':'#f6f0dc', line=col===3?'#77958b':'#b1ac91';
    background+=`<path fill="${paper}" d="M${x+7} ${y}h${cellW-14}v3h4v4h3v${cellH-14}h-3v4h-4v3H${x+7}v-3h-4v-4h-3V${y+7}h3v-4h4z"/>`;
    background+=`<line x1="${x+18}" y1="${y+202}" x2="${x+cellW-18}" y2="${y+202}" stroke="${line}" stroke-dasharray="2 4"/>`;
    const shortName=keepsake.name.replace(' · '+stamp,'');
    background+=text(x+19,y+236,shortName,25,'#173c45',true);
    const condition=col===3?'年份限定':captions[slot]+'徽章';
    background+=text(x+20,y+263,condition+'   ·   '+keepsake.price.toLocaleString('en-US')+' 金币',17,'#52665f');
    const [,sx,sy,sw,sh]=tiles[keepsake.id];
    const source=await sharp('src/pixel/art/shop/items.webp').extract({left:sx,top:sy,width:sw,height:sh})
      .resize({width:252,height:174,fit:'inside',kernel:'nearest'}).png().toBuffer({resolveWithObject:true});
    pictures.push({input:source.data,left:Math.round(x+(cellW-source.info.width)/2),top:Math.round(y+12+(175-source.info.height)/2)});
  }
}
background+=text(left,1080,'WHALE TRAIL   /   STAR-TIDE ATLAS',16,'#aac8bd',true)+'</svg>';
await sharp(Buffer.from(background)).composite(pictures).webp({quality:94,alphaQuality:100,effort:5}).toFile('docs/images/ocean-shop-2027.webp');
