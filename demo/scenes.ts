const coral=['c1-kelp','sand-ripple-rock','c2-coral','c2-anemone','c6-seafan','c4-lighthouse','c3-starfish','little-anchor','c1-shell'];
const shoal=['c1-clownfish','c1-whale','c3-turtle','c8-bluewhale','c3-sardines','c4-jellyfish','c2-tang','c11-butterflyfish','c16-royalgramma','c3-seahorse','c10-shrimp','c10-goby','c18-chromis','c18-anthias','c19-flameangel','c5-manta','c13-eagleray','c16-mandarinfish'];
export const scenes=[
 {key:'sunlit',name:['晴潮浅湾','Sunlit bay'],fish:shoal,props:coral},
 {key:'moon',name:['月下水母林','Jellyfish grove'],fish:['c4-jellyfish','c5-manta','c3-sardines','c1-whale','c5-nautilus','c16-royalgramma','c6-lanternfish','c18-anthias','c1-clownfish','c2-tang'],props:['c6-seafan','c1-kelp','c1-shell','c2-coral']},
 {key:'ice',name:['冰川回游','Glacial passage'],fish:['c1-whale','c9-beluga','c3-sardines','c6-orca','c4-dolphin','c13-eagleray','c18-chromis'],props:['sand-ripple-rock']},
 {key:'harbour',name:['失落海港','Lost harbour'],fish:['c3-turtle','c11-cleanerwrasse','c12-moray','c10-shrimp','c10-goby','c5-humpback','c11-butterflyfish','c1-clownfish','c16-mandarinfish','c19-flameangel','c18-anthias','c3-sardines'],props:['little-anchor','c4-lighthouse','c1-kelp','c2-anemone','c2-coral','sand-ripple-rock']}
];
export const times=['day','night','dawn','dusk'] as const;
export type Light=typeof times[number];
