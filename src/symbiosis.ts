/** Public combinations. Only the animals and scenery actually on display count. */
export interface Encounter {
  id:string;
  name:string;
  description:string;
  enName:string;
  enDescription:string;
  fish:string[];
  equipped:string[];
  revisit?:boolean;
}

function pair(id:string,fish:string[],item:string,name:string,description:string,enName:string,enDescription:string):Encounter {
  return {id,fish,equipped:item?[item]:[],name,description,enName,enDescription};
}
export const SYMBIOSIS:readonly Encounter[]=[
  pair('home',['c1-clownfish'],'c2-anemone','小丑鱼回家','小丑鱼试探着绕过海葵，藏进触手，再悄悄探出头。','Home in the tentacles','A clownfish circles an anemone, hides and peeks back out.'),
  pair('cleaning',['c11-cleanerwrasse','c12-moray'],'','礁缝小诊所','海鳝探出头，裂唇鱼沿着它的嘴角来回清理。','Reef clinic','A cleaner wrasse tends the corner of a moray’s mouth.'),
  {...pair('return',['c1-whale'],'','三日回游','获得「三日续航」后，小蓝鲸沿着三点微光游回。','Third-day return','After earning the three-day revisit badge, the calf returns along three glints.'),revisit:true},
  pair('calf',['c1-whale','c8-bluewhale'],'','并肩换气','小蓝鲸追上蓝鲸，贴着它的肩膀一起浮向水面。','Side by side','The calf catches up with the blue whale and rises by its shoulder.'),
  pair('silver',['c3-sardines','c8-whaleshark'],'','银流分岔','鲸鲨穿过银色沙丁鱼群，两股银流绕过它，在身后重新合拢。','Parting silver','Sardines split around a whale shark, then close ranks behind it.'),
  pair('moon',['c4-jellyfish'],'water-moon','月下呼吸','月光水母顺着水流升起，每次收伞都留下一圈蓝光。','Moonlit pulse','The moon jelly rises, leaving a ring of blue light with each pulse.'),
  pair('sentinel',['c10-goby','c10-shrimp'],'','沙地双哨','虾虎鱼在虾的身侧停稳，忽然跃起，又落回沙面。','Sand watch','A watchman goby pauses by a shrimp and hops back onto the sand.'),
  pair('kelp',['c3-seahorse'],'c1-kelp','借一片叶','海马挨着海带停驻，跟随叶尖左右摇摆。','A leaf to hold','A seahorse sways in time with the tip of a kelp blade.'),
  pair('shell',['c10-hermitcrab'],'c1-shell','珍珠访客','寄居蟹沿着沙纹爬向贝壳，在珍珠旁短暂停留。','Pearl visitor','A hermit crab pauses by the pearl before heading back across the sand.'),
  pair('wing',['c3-turtle'],'c6-seafan','紫扇借风','海龟朝海扇滑翔，在扇缘缓缓抬起前鳍转身。','A turn by the fan','A turtle glides to a violet sea fan, then banks away.'),
  pair('escort',['c14-pilotfish','c7-oceanicwhitetip'],'','领航搭档','舟鰤从下方赶上白鳍鲨，跟随它转弯。','Open sea escort','A pilotfish matches the turn of an oceanic whitetip.'),
  pair('jar',['c14-octopus'],'c13-amphora','陶罐探险','章鱼顺着海床挪到陶罐旁，短暂藏身后再次现身。','Hide and seek','The octopus slips behind a sunken jar and peeks out again.'),
  pair('garden',['c11-butterflyfish'],'c2-coral','珊瑚点心','蝶鱼停在枝梢间，轻轻点啄两下再游开。','Coral picnic','A butterflyfish dips twice to browse the tips of staghorn coral.'),
  pair('mast',['c18-chromis'],'c7-shipwreck','桅杆捉迷藏','青绿雀鲷分批绕过沉船，在折断的桅杆上方集合。','Around the mast','Blue-green chromis regroup over the broken mast of the wreck.'),
  pair('arches',['c2-ray'],'basalt-arch','穿过鲸门','鳐鱼贴着岩壁俯冲，从石拱后方穿行而过。','Through the arch','A ray dives along the rock face and glides behind the basalt arch.'),
  pair('chime',['c6-lanternfish','c4-flashlightfish'],'','暗号对答','两条小鱼靠近，暖黄与冰蓝的微光在水中交替闪烁。','Trading signals','A lanternfish and flashlight fish exchange alternating amber and blue flashes.'),
  pair('flying',['c7-flyingfish','c4-dolphin'],'','逐浪飞行','飞鱼追上海豚的浪尖，掠过水面后逐条落下。','Riding the wake','Flying fish skim a dolphin’s wake and descend one after another.'),
  pair('silk',['c8-rayschool','c13-eagleray'],'','金翼列队','金鳐在斑点鹰鳐身后展开两翼，排成斜斜的雁阵。','Golden formation','Golden rays fan into a chevron behind a spotted eagle ray.'),
  pair('shimmer',['c9-baitball','c9-marlin'],'','蓝枪破阵','蓝枪鱼从外侧切入，银潮鱼群散开成环，再收拢成团。','Breaking the vortex','A blue marlin cuts through a silver baitball that expands into a ring.'),
  pair('spring',['c5-nautilus'],'c8-vent','热泉浮梯','鹦鹉螺顺着热泉上方的气泡缓缓上升，再滑回深处。','A lift from the vent','A nautilus spirals up in the bubbles above a thermal vent.'),
];
export function getEncounters(selected:readonly string[],equipped:readonly string[]=[],revisit=false):Encounter[] {
  const fish=new Set(selected),items=new Set(equipped);
  return SYMBIOSIS.filter(rule=>(!rule.revisit || revisit) && rule.fish.every(id=>fish.has(id)) && rule.equipped.every(id=>items.has(id)));
}
