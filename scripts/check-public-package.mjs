// A local companion build can contain a machine-specific desktop manifest.
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
if (existsSync('lib/desktop-manifest.json')) {
  throw new Error('Use a clean checkout without the local desktop manifest for npm releases.');
}

// A portable source archive and the host that pins it must always ship together.
const runtime=readFileSync('lib/index.js','utf8');
const source=readFileSync('lib/companion-source.json');
const html=JSON.parse(source.toString())['index.html'];
for(const part of [source,html]){
  if(!runtime.includes(createHash('sha256').update(part).digest('hex')))
    throw Error('Companion source does not match the host. Run npm run build.');
}
