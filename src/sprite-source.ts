import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

/** Content addresses only. These are public motion sheets, never badge assets. */
export async function loadSprite(digest:string) {
  if(!/^[a-f0-9]{64}$/.test(digest))throw Error('Bad sprite key');
  const data=await readFile(new URL('./sprites/'+digest+'.webp',import.meta.url));
  if(data.length>3*1024*1024 || data.toString('ascii',8,12)!=='WEBP'||
    createHash('sha256').update(data).digest('hex')!==digest) throw Error('Invalid sprite');
  return {digest,webp:data.toString('base64')};
}
