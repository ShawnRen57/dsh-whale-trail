/** Share in-flight reads across a preview and the tank. Bound the encoded cache independently
 * of resident pixels. Embedded URLs are still valid for tests and the offline companion. */
type ReadSheet=(digest:string)=>Promise<unknown>;
export function spriteCache(read:ReadSheet,limit=10*1024*1024){
  let bytes=0,running=0,closed=false;
  const cached=new Map<string,string>(),pending=new Map<string,Promise<string>>();
  const queue:(()=>void)[]=[];
  async function fetch(digest:string){
    if(running>=3)await new Promise<void>(resolve=>queue.push(resolve));
    running++;
    try{
      if(closed)throw Error('Gallery closed');
      const data=await read(digest) as {digest?:string;webp?:string};
      if(closed||data?.digest!==digest||typeof data.webp!=='string'||!data.webp.startsWith('UklGR')||data.webp.length>4194304)
        throw Error('Invalid image response');
      const uri='data:image/webp;base64,'+data.webp;
      if(uri.length<=limit){
        while(bytes+uri.length>limit && cached.size){
          const [key,value]=cached.entries().next().value!;
          cached.delete(key);bytes-=value.length;
        }
        cached.set(digest,uri);bytes+=uri.length;
      }
      return uri;
    }finally{running--;queue.shift()?.();pending.delete(digest);}
  }
  return {
    resolve(digest:string){
      const found=cached.get(digest);
      if(found){cached.delete(digest);cached.set(digest,found);return Promise.resolve(found);}
      const old=pending.get(digest);
      if(old)return old;
      const job=Promise.resolve().then(()=>fetch(digest));
      pending.set(digest,job);return job;
    },
    close(){closed=true;cached.clear();bytes=0;}
  };
}
let service:ReturnType<typeof spriteCache>|undefined;
export function bindSpriteReader(read:ReadSheet){
  const current=spriteCache(read);
  service=current;
  return ()=>{current.close();if(service===current)service=undefined;};
}
export function spriteSource(src:string){
  if(!src.startsWith('whale-sheet:'))return src;
  if(!service)throw Error('Sprite bridge unavailable');
  return service.resolve(src.slice('whale-sheet:'.length));
}
