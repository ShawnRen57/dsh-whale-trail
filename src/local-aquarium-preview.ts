import {randomUUID} from 'node:crypto';
import {existsSync,readFileSync,renameSync,rmSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {CHAPTERS,preferencesSchema,storedAquariumSchema,type Preferences} from './collection.ts';

import {SHOP_ITEMS} from './shop-catalog.ts';

type Aquarium = Preferences['aquarium'];
const formerDecor = new Set(SHOP_ITEMS.filter(item=>item.legacyChapterId).map(item=>item.id));
// v1.1 contained these 61 swimmers and 17 decorations. Distinguish an intentionally
// curated legacy aquarium from the developer's old “place everything” selection.
const formerSwimmers = new Set((
  'c1-whale c1-clownfish c16-royalgramma c16-firegoby c16-banggai c16-mandarinfish '+
  'c10-goby c10-hermitcrab c10-shrimp c2-ray c2-tang c17-neongoby c17-longnosehawk c17-yasha c17-lawnmowerblenny '+
  'c11-butterflyfish c11-damselfish c11-cleanerwrasse c18-chromis c18-anthias c18-pajamacardinal c18-zebradart '+
  'c3-turtle c3-sardines c3-seahorse c19-flameangel c19-coralbeauty c19-sixline c19-orchiddottyback '+
  'c12-pufferfish c12-lionfish c12-moray c12-cuttlefish c4-dolphin c4-moonfish c4-jellyfish '+
  'c20-orangefilefish c20-raccoonbutterfly c20-boxfish c20-pipefish c13-gardeneel c13-eagleray '+
  'c5-humpback c5-manta c5-nautilus c14-barracuda c14-sunfish c14-sawfish c14-octopus c6-orca c6-lanternfish c6-squid '+
  'c7-spermwhale c7-hammerhead c7-flyingfish c8-bluewhale c8-whaleshark c8-oarfish c9-beluga c9-coelacanth c9-tuna'
).split(' '));

const allDecor = CHAPTERS.flatMap(chapter => chapter.rewards);
const decorIds = new Set(allDecor);

function checkSelection(aquarium:Aquarium):Aquarium {
  if (aquarium.selected.some(id => !decorIds.has(id))) throw new Error('unknown preview decor');
  return {...aquarium,selected:[...new Set(aquarium.selected)]};
}

/** The local marker is the only way to opt in. Neither file belongs to the ledger or its backup. */
export class LocalAquariumPreview {
  private readonly marker:string;
  private readonly settings:string;

  constructor(directory:string) {
    this.marker = join(directory,'aquarium-preview.enabled');
    this.settings = join(directory,'aquarium-preview.json');
  }

  read(defaults:Aquarium):Aquarium|undefined {
    if (!existsSync(this.marker)) return undefined;
    try {
      const raw=JSON.parse(readFileSync(this.settings,'utf8'));
      if(raw?.catalogVersion===2)return checkSelection(storedAquariumSchema.parse(raw.aquarium));
      const aquarium=storedAquariumSchema.parse(raw);
      const swimmers=aquarium.selected.filter(id=>!formerDecor.has(id));
      const oldFull=aquarium.selected.length===formerSwimmers.size+formerDecor.size &&
        [...formerSwimmers,...formerDecor].every(id=>aquarium.selected.includes(id));
      return checkSelection({...aquarium,selected:oldFull?[...allDecor]:swimmers});
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        console.warn('[whale-trail] Invalid local aquarium preview settings; using the full collection.');
      }
      return {...defaults,enabled:true,selected:[...allDecor]};
    }
  }

  save(value:unknown):void {
    if (!existsSync(this.marker)) throw new Error('local aquarium preview is disabled');
    const aquarium = checkSelection(preferencesSchema.shape.aquarium.parse(value));
    const temporary = this.settings + '.' + randomUUID() + '.tmp';
    try {
      writeFileSync(temporary,JSON.stringify({catalogVersion:2,aquarium}),{flag:'wx',mode:0o600});
      renameSync(temporary,this.settings);
    } finally {
      rmSync(temporary,{force:true});
    }
  }
}
