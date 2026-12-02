// Short URLs keep the embedded offline atlases out of the CSS inheritance tree.
// The module owns these shared images for the lifetime of the renderer.
const urls = new Map<string, string>();
export function artUrl(source: string): string {
  if(typeof source!=='string')return '';
  if (!source.startsWith('data:') || typeof globalThis.URL?.createObjectURL !== 'function' || typeof atob !== 'function' || typeof Blob !== 'function') return source;
  const cached = urls.get(source);
  if (cached) return cached;
  const comma = source.indexOf(',');
  const header = source.slice(5,comma);
  if (!header.endsWith(';base64')) return source;
  const binary = atob(source.slice(comma + 1));
  const bytes = new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], {type:header.slice(0,-7)}));
  urls.set(source,url);
  return url;
}
