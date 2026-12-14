/** Pure product data is shared by the local ledger and the scene. No browser assets enter the host. */
export type ShopCategory = 'regular' | 'festival' | 'yearly';
export interface ShopItem {
  id: string;
  name: string;
  enName: string;
  description: string;
  enDescription: string;
  price: number;
  slot: string;
  category: ShopCategory;
  badgeId?: string;
  startsOn?: string;
  endsOn?: string;
  legacyChapterId?: string;
}
type Details = Pick<ShopItem,'id'|'name'|'enName'|'description'|'enDescription'|'price'|'slot'>;
type Entry = [string,string,string,number,string,string,string];
const make = ([id,name,enName,price,slot,description,enDescription]:Entry):Details =>
  ({id,name,enName,price,slot,description,enDescription});

const heritage: Entry[] = [
 ['c1-kelp','摇曳海带','Swaying kelp',45,'west-grass','浅湾左岸的一簇翡翠色海带。','A ribbon of emerald kelp on the west bank.'],
 ['c1-shell','珍珠贝','Pearl shell',60,'west-sand','奶白贝壳安卧在西侧浅沙上。','An ivory shell nestled in the western sand.'],
 ['c2-coral','鹿角珊瑚','Staghorn coral',340,'west-coral','枝梢染着浅粉的前景珊瑚。','Warm pink branches for the near reef.'],
 ['c2-anemone','海葵花园','Anemone garden',260,'anemone-bed','黄绿色触手在前排沙台展开。','A tawny crown of tentacles on the near shelf.'],
 ['c3-starfish','海星','Tidepool star',125,'star-bed','暖橙海星伏在细沙上。','A warm orange star on the tidepool floor.'],
 ['c4-lighthouse','海岸灯塔','Coastal lighthouse',1650,'west-tower','一束小小的航标守在远岸。','A tiny navigational light on the far bank.'],
 ['c5-reef','珊瑚礁','Crooked reef',750,'west-shelf','层叠的石座托着一丛分枝。','A stepped coral islet on the midwater shelf.'],
 ['c6-seafan','紫色海扇','Violet sea fan',940,'east-fan','东侧礁坡上展开的紫色细网。','A delicate violet lattice on the eastern slope.'],
 ['c7-shipwreck','沉船遗迹','Shipwreck',2850,'east-wreck','折断的桅杆勾出沉船轮廓。','A broken mast rising from a distant hull.'],
 ['c8-vent','深海热泉','Hydrothermal vent',3750,'vent-bed','黑色矿柱沿深水断层生长。','Dark mineral chimneys along a deepwater fault.'],
 ['c9-observatory','海底观测站','Sea observatory',5100,'central-station','巡航观测员留下的小小圆顶。','A research dome overlooking the sandy channel.'],
 ['c10-cowrie','宝螺','Cowrie',80,'cowrie-bed','斑纹宝螺散落在浅沙边。','A small patterned cowrie at the sand line.'],
 ['c11-giantclam','砗磲','Giant clam',480,'clam-bed','一抹靛蓝沿着厚重的贝缘展开。','A cobalt mantle nested in scalloped ivory.'],
 ['c13-sanddollar','沙钱','Sand dollar',100,'sanddollar-bed','浅沙上的五瓣小小星纹。','A five-petalled mark nestled in the shallows.'],
 ['c13-amphora','沉陶双耳罐','Sunken amphora',275,'east-pot','赭红色陶罐静卧在礁石旁。','A terracotta trade jar at the edge of the reef.'],
 ['c15-tubeworm','热泉管虫','Vent tubeworms',650,'worm-bed','殷红的羽冠从白色管壳探出。','Red plumes emerge from pale carbonate tubes.'],
 ['c15-blackcoral','黑珊瑚','Black coral',1100,'east-coral','幽暗的分枝在逆光中显出轮廓。','An intricate dark silhouette at the reef edge.'],
];
const regular: Entry[] = [
 ['water-sunlit','晴潮石阶','Sunstep lagoon',720,'waters','阳光擦过古老石阶，映亮碧绿水道。','Filtered sunlight washes over a turquoise ruined quay.'],
 ['water-moon','月下藤湾','Wisteria moonbay',3200,'waters','藤花落进月蓝色的远湾。','Wisteria and distant shrine gates beneath a blue moon.'],
 ['water-ice','浮冰峡湾','Glacial sound',4900,'waters','冰盖下的长光束落在银色海床。','Ribbons of light reach the silver fjord floor.'],
 ['water-harbour','金色沉港','Amber harbour',6800,'waters','落日照进古港的拱廊深处。','Late light reaches the arcades of a sunken port.'],
 ['basalt-arch','玄武岩鲸门','Basalt arch',1250,'east-arch','鱼群可以从斜倚的蓝黑石拱前后游过。','A weathered basalt arch rises from the eastern bank.'],
 ['sandstone-stairs','琥珀阶礁','Honeycomb terrace',470,'west-shelf','暖砂岩上的台地一层层朝水面升高。','Amber stone terraces climb toward the light.'],
 ['violet-geode','堇晶石簇','Violet geode',650,'west-crystal','表面透亮的紫水晶生长在礁床上。','Amethyst points catch light from the surface.'],
 ['ruined-columns','潮汐廊柱','Tidal colonnade',1900,'east-arch','两根残柱守着已被潮水淹没的廊道。','Two weathered marble columns mark an old passage.'],
 ['table-coral','晚樱桌珊瑚','Blossom tables',740,'west-coral','重叠的粉色珊瑚盘在浅水中舒展。','Overlapping pink coral tables unfold in the shallows.'],
 ['driftwood','白露沉木','Pearlwood root',210,'west-grass','漂白木纹间长着翠绿新叶。','Fresh green growth on an old bleached root.'],
 ['vase-sponges','青瓷瓶海绵','Celadon sponges',235,'east-fan','青瓷色瓶口高低错落。','Blue-green vase sponges of uneven heights.'],
 ['pearl-throne','流光珠座','Iridescent pearl',1480,'clam-bed','贝唇间映着一颗金色珍珠。','A gold pearl in a glassy teal shell.'],
 ['diving-helm','旧潜水盔','Copper diving helm',520,'east-pot','黄铜面窗上留下旧航行的痕迹。','A brass diver’s faceplate from an old expedition.'],
 ['mini-sub','黄雀潜航艇','Canary submersible',2650,'central-station','圆形蓝舷窗照亮了一艇微型花园。','A miniature garden inside a yellow research sub.'],
 ['astrolabe','黄铜星盘','Brass astrolabe',1920,'west-tower','绿锈和金色刻度交映的观星仪。','An orbital instrument with patinated brass rings.'],
 ['pearl-chest','潮汐珠匣','Tidekeeper chest',1670,'east-cache','半开的宝匣漏出珍珠的白光。','A partially open sea chest brimming with pearls.'],
 ['sea-dome','穹顶温室','Glass conservatory',5700,'central-station','弧形玻璃围住微型花圃，黄铜管向两边伸展。','A brass-framed conservatory with coral under glass.'],
 ['blue-torii','青瓦潮门','Blue-tile tide gate',3160,'east-arch','朱漆门柱在远礁投下阴影。','Vermilion pillars and a tiled roof against the distant reef.'],
 ['sea-lily','黄昏海百合','Dusk feather meadow',390,'east-fan','细密的金色羽枝层层展开。','Fine amber feathers on the bank.'],
 ['tube-sponge','紫管花园','Violet tube garden',320,'worm-bed','深紫管口在近岸形成一道低篱。','A low thicket of violet tubes.'],
 ['rose-boulder','玫瑰脑纹石','Rose maze coral',805,'west-crystal','暖粉色的曲纹沿圆礁盘绕。','Rosy labyrinths wind around a dome of coral.'],
 ['coral-lace','霜白蕾丝礁','Ivory lace coral',690,'east-coral','细白枝从礁上伸出，疏密如蕾丝。','A finely branching lattice of pale coral.'],
 ['obsidian-spires','黑潮尖峰','Obsidian spires',1690,'east-arch','细长石脊切开远处的青色水光。','Dark angular spires break a distant shaft of light.'],
 ['sand-ripple-rock','潮纹鞍石','Current-carved saddle',185,'west-shelf','层层潮纹留在浅金色岩脊上。','Water-worn folds in a low ridge of gold stone.'],
 ['stair-ruin','碎浪阶梯','Broken arcade',2160,'east-wreck','覆有水草的小石阶通向半截拱廊。','A sunken staircase leading to a mossy arcade.'],
 ['fan-sculpture','白瓷鲸尾','Porcelain flukes',1300,'central-station','白釉鲸尾立在靛青搪瓷底座上。','Porcelain flukes on a blue enamel plinth.'],
 ['little-anchor','青锈小锚','Patina anchor',50,'east-cache','旧船锚留在缸底的白沙上。','An iron anchor resting on chalky sand.'],
 ['coral-bonsai','潮红礁盆','Reef bonsai',1050,'west-coral','细红珊瑚在浅盘中舒开横枝。','Vermilion branches in a low ceramic dish.'],
];
const festivals: Entry[] = [
 ['spring-lamp','迎春绣灯','Spring lantern',980,'festival-west','绣花灯罩与红穗照亮了回家的路。','An embroidered red lantern with silk tassels.'],
 ['moon-rabbit','玉兔望潮','Moon rabbit',2200,'festival-east','金色月盘旁，一只小兔坐看潮生。','A white rabbit beside a golden harvest moon.'],
 ['dragon-boat','竞渡青龙舟','Jade dragon boat',1750,'east-wreck','碧绿龙首和成排木桨停泊在远湾。','A jade dragon prow and rows of scarlet paddles.'],
 ['blossom-bridge','七夕花门','Magpie blossom arch',1900,'east-arch','粉色花枝勾在两侧石拱之间。','Pink blossoms meet over a narrow rocky arch.'],
 ['pumpkin-beacon','南瓜夜航灯','Pumpkin beacon',1650,'festival-west','暖灯藏在戴尖帽的南瓜小屋里。','A festival beacon beneath a crooked witch hat.'],
 ['kelp-tree','星顶海杉','Star-topped sea fir',2450,'festival-east','海藻树上挂着珊瑚色的小球。','A kelp fir decorated with coral beads and a star.'],
 ['heart-letter','心海瓶书','Sweetheart letter',950,'east-cache','紫色心形玻璃瓶封存着海上的来信。','A sealed letter in violet heart-shaped glass.'],
 ['ocean-globe','守蓝海仪','Ocean atlas globe',2700,'trophy','蓝白微缩海洋被环绕在黄铜支架中。','An ocean-blue globe held in a maritime brass ring.'],
 ['lotus-lamp','莲火河灯','Lotus waterlight',1200,'sanddollar-bed','青花盏里盛着一朵暖色灯莲。','A luminous lotus in a blue porcelain basin.'],
];
const festivalBadges=['spring','mid-autumn','dragon-boat','qixi','halloween','christmas','valentine','oceans-day','ghost-festival'];
// The 2027 Star-Tide Atlas pairs each holiday keepsake with that vintage's badge.
const starTideFestivals: [string, Entry][] = [
 ['spring', ['coral-lion-2027','珊瑚醒狮','Coral lion dancer',1480,'festival-west','朱砂珊瑚雕成醒狮，额前的珍珠映着金色卷眉。','A cinnabar coral lion gazes out beneath gilded brows and a pearl.']],
 ['valentine', ['seahorse-duet-2027','双栖瓷海马','Porcelain seahorse duet',1120,'east-cache','一粉一白的瓷海马在紫贝座上相依，颈间留出一颗心。','A rose and an ivory seahorse form a heart above a violet shell.']],
 ['dragon-boat', ['jade-dragon-drum-2027','青龙听潮鼓','Jade dragon tide drum',1840,'east-wreck','翠鳞绕过朱红鼓身，一对鼓槌静候涨潮。','A jade dragon coils around a scarlet drum beside a pair of beaters.']],
 ['oceans-day', ['blue-survey-buoy-2027','守蓝测海浮标','Bluewater survey buoy',2650,'central-station','青蓝色测海舱浮在奶白救生圈上，黄铜天线朝向水面。','A teal survey chamber and brass antenna ride an ivory float ring.']],
 ['qixi', ['milky-way-loom-2027','织星潮机','Starlight loom',2100,'west-shelf','金梭穿过靛青经线，一条织到半途的银河垂落到礁台。','A golden shuttle draws a river of starlight through indigo warp.']],
 ['ghost-festival', ['paper-boat-lantern-2027','渡星纸灯舟','Paper lantern skiff',1350,'east-pot','翡翠色纸舟托着杏黄灯火，船头折出莲瓣。','A folded jade paper skiff cradles a warm votive lantern.']],
 ['mid-autumn', ['crescent-pavilion-2027','月牙听潮亭','Crescent tide pavilion',2850,'east-arch','金色月牙从青瓦亭后升起，石阶止于浅沙。','A gilded crescent rises behind a jade-roofed pavilion.']],
 ['halloween', ['hermit-jack-2027','寄居蟹的南瓜屋','Hermit jack-o’-lantern',1720,'clam-bed','橘红小蟹背着亮灯的南瓜壳，悄悄探出一对螯。','A russet hermit peeks from a glowing pumpkin shell.']],
 ['christmas', ['snow-whale-globe-2027','雪鲸水晶球','Snow-whale globe',2480,'festival-east','玻璃球中飘着雪，一只系红围巾的小鲸守在松树旁。','A red-scarfed whale and a tiny fir share a snowy glass globe.']],
];
const annual: Entry[] = [
 ['whale-cup-2026','启航鲸杯 · 2026','First voyage cup · 2026',3900,'trophy','赤金跃鲸纪念鲸迹的启航年。','A gold-trimmed whale marks the inaugural season.'],
 ['starmap-2026','年轮星图 · 2026','First star chart · 2026',9600,'west-crystal','第一年航图被镶入黑曜岩中。','The first annual voyage chart set in obsidian.'],
 ['orrery-2027','环星仪 · 2027','Tidal orrery · 2027',6800,'trophy','铜绿与琥珀色的小行星沿三重黄铜轨道排列。','Tiny patinated planets trace three brass orbits around a model sun.'],
 ['voyager-sextant-2027','望星六分仪 · 2027','Voyager’s sextant · 2027',4200,'west-coral','打开蓝绒导航匣，琥珀刻度和钴蓝小镜正指向星位。','An engraved brass sextant rests in an open navy velvet case.'],
 ['horn-beacon-2027','星角灯塔 · 2027','Hornlight beacon · 2027',9400,'west-tower','琥珀灯室高过靛青塔身，盘角形铜饰收住最后一束星光。','A horned brass finial crowns the amber lamp of an indigo tower.'],
];
export const SHOP_ITEMS: readonly ShopItem[] = [
  ...heritage.map(row=>({...make(row),category:'regular' as const,legacyChapterId:row[0].split('-')[0]})),
  ...regular.map(row=>({...make(row),category:'regular' as const})),
  ...festivals.map((row,i)=>({...make(row),category:'festival' as const,badgeId:'festival.'+festivalBadges[i]+'.2026'})),
  ...annual.map(row=>{const year=row[0].slice(-4);return {...make(row),category:'yearly' as const,startsOn:year+'-01-01',endsOn:year+'-12-31'};}),
  ...starTideFestivals.map(([festival,row])=>({...make(row),category:'festival' as const,badgeId:'festival.'+festival+'.2027'})),
];

// Kept for replay of receipts from the two original wallet formats, including receipts without paid.
export const legacyShopPrices: Readonly<Record<string,number>> = {
  'c1-kelp':18, 'c1-shell':24, 'c2-coral':68, 'c2-anemone':55,
  'c3-starfish':35, 'c4-lighthouse':180, 'c5-reef':120, 'c6-seafan':120,
  'c7-shipwreck':320, 'c8-vent':380, 'c9-observatory':480, 'c10-cowrie':28,
  'c11-giantclam':90, 'c13-sanddollar':32, 'c13-amphora':65, 'c15-tubeworm':105,
  'c15-blackcoral':130, 'water-sunlit':36, 'water-moon':360, 'water-ice':420,
  'water-harbour':520, 'basalt-arch':95, 'sandstone-stairs':70, 'violet-geode':78,
  'ruined-columns':145, 'table-coral':105, 'driftwood':36, 'vase-sponges':42,
  'pearl-throne':125, 'diving-helm':95, 'mini-sub':260, 'astrolabe':210,
  'pearl-chest':180, 'sea-dome':560, 'blue-torii':340, 'sea-lily':68,
  'tube-sponge':48, 'rose-boulder':115, 'coral-lace':98, 'obsidian-spires':185,
  'sand-ripple-rock':29, 'stair-ruin':220, 'fan-sculpture':150, 'little-anchor':22,
  'coral-bonsai':125, 'spring-lamp':180, 'moon-rabbit':245, 'dragon-boat':210,
  'blossom-bridge':225, 'pumpkin-beacon':185, 'kelp-tree':235, 'heart-letter':155,
  'ocean-globe':245, 'lotus-lamp':160, 'whale-cup-2026':280, 'starmap-2026':600,
  'orrery-2027':420,
};

/** A year edition remains on sale to people who used Harness in that civil year. */
export function isInSeason(item:ShopItem,day:string,activeDates:readonly string[]):boolean {
  if(item.startsOn && day<item.startsOn)return false;
  if(!item.endsOn || day<=item.endsOn)return true;
  return item.category==='yearly' && activeDates.some(date=>date.slice(0,4)===item.endsOn!.slice(0,4));
}
