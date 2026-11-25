import {randomUUID} from 'node:crypto';
import {existsSync,readFileSync,renameSync,rmSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {CHAPTERS,preferencesSchema,type Preferences} from './collection.ts';

type Aquarium = Preferences['aquarium'];
const allDecor = CHAPTERS.flatMap(chapter => chapter.rewards);
const decorIds = new Set(allDecor);

function readAquarium(value:unknown):Aquarium {
  const aquarium = preferencesSchema.shape.aquarium.parse(value);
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
      return readAquarium(JSON.parse(readFileSync(this.settings,'utf8')));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
        console.warn('[whale-trail] Invalid local aquarium preview settings; using the full collection.');
      }
      return {...defaults,enabled:true,selected:[...allDecor]};
    }
  }

  save(value:unknown):void {
    if (!existsSync(this.marker)) throw new Error('local aquarium preview is disabled');
    const aquarium = readAquarium(value);
    const temporary = this.settings + '.' + randomUUID() + '.tmp';
    try {
      writeFileSync(temporary,JSON.stringify(aquarium),{flag:'wx',mode:0o600});
      renameSync(temporary,this.settings);
    } finally {
      rmSync(temporary,{force:true});
    }
  }
}
