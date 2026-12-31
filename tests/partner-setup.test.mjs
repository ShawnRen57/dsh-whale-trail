import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {mkdir,mkdtemp,rm,writeFile,symlink,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {PassThrough} from 'node:stream';
import {EventEmitter} from 'node:events';
import {transformSync} from 'esbuild';
import {desktopSource} from '../scripts/desktop-source.mjs';
import {macBridge} from '../src/partner-setup.ts';
import {initialPartner,wardrobe} from '../src/partner.ts';
import {requestSchema} from '../src/remote.ts';

const url=new URL('../src/partner-host.ts',import.meta.url);
const hook=registerHooks({load(id,context,next){
 if(id!==url.href)return next(id,context);
 const {code}=transformSync(readFileSync(url,'utf8'),{loader:'ts',target:'node24',format:'esm'});
 return {format:'module',shortCircuit:true,source:code};
}});
const {PartnerHost}=await import(url);
hook.deregister();
const settings={...initialPartner,english:false,reduced:false,sky:'off',seasonal:false,lighting:'day',offworkAt:[]};
const digest=data=>createHash('sha256').update(data).digest('hex');

async function context(t){
 const home=await mkdtemp(join(tmpdir(),'wt-setup-'));
 t.after(()=>rm(home,{recursive:true,force:true}));
 const lib=join(home,'lib');
 await mkdir(lib);
 const input=join(lib,'companion-source.json');
 await writeFile(input,'test source');
 const cfg={lib,home,page:digest('page'),digest:digest('test source'),supported:true};
 return {input,cfg};
}

test('portable companion kit contains only fixed source names and the offline, self-contained stage',async()=>{
 const kit=await desktopSource();
 const files=JSON.parse(kit.source);
 assert.deepEqual(Object.keys(files),['index.html','WindowModel.swift','Companion.swift','main.swift']);
 assert.equal(digest(kit.source),kit.digest);
 assert.equal(digest(files['index.html']),kit.page);
 assert.ok(kit.html.includes('whaleReceive'));
 assert.doesNotMatch(kit.html,/<script[^>]+src\s*=|\/\*STAGE\*\//i);
 for(const file of ['WindowModel.swift','Companion.swift','main.swift']){
   assert.equal(files[file],readFileSync(new URL('../desktop/macos/'+file,import.meta.url),'utf8'));
 }
});

test('no compiler or network at startup, unsupported hosts and incomplete packages stay in the aquarium',async t=>{
 const {cfg,input}=await context(t);
 const other=macBridge({...cfg,supported:false});
 assert.equal(other.available(),false);
 assert.equal(other.setup(),'platform');
 await assert.rejects(other.prepare(new AbortController().signal),{issue:'platform'});
 const bridge=macBridge(cfg);
 assert.equal(bridge.available(),false);
 assert.equal(bridge.setup(),'ready');
 await writeFile(input,'changed');
 await assert.rejects(bridge.prepare(new AbortController().signal),{issue:'package'});
 assert.equal(bridge.setup(),'package');
 await rm(input);
 assert.equal(bridge.available(),false);
 assert.deepEqual(await readdir(cfg.home),['lib']);
});

test('cache ignores older manual builds, rejects symlinks and verifies both files before launch',{skip:process.platform==='win32'},async t=>{
 const {cfg}=await context(t);
 const bridge=macBridge(cfg);
 await writeFile(join(cfg.lib,'desktop-manifest.json'),JSON.stringify({native:digest('old'),page:cfg.page}));
 assert.equal(bridge.available(),false);
 assert.equal(bridge.setup(),'ready');
 const root=join(cfg.home,'.dsh-whale-trail','companion');
 const folder='prepared-MD9qUa',dir=join(root,folder);
 await mkdir(dir,{recursive:true,mode:0o700});
 const manual={folder,native:digest('test'),source:cfg.digest,page:cfg.page};
 await writeFile(join(root,'local-'+process.arch+'-'+cfg.digest+'.json'),JSON.stringify(manual),{mode:0o600});
 const binary=join(dir,'WhaleTrailCompanion'),page=join(dir,'index.html');
 await writeFile(binary,'test',{mode:0o600});
 await writeFile(page,'tampered',{mode:0o600});
 assert.equal(bridge.available(),true);
 assert.throws(()=>bridge.launch(),{issue:'integrity'});
 assert.equal(bridge.available(),false);
 assert.equal(bridge.setup(),'integrity');
 await writeFile(page,'page');
 await writeFile(binary,'changed');
 assert.throws(()=>macBridge(cfg).launch(),{issue:'integrity'});
 await rm(binary);await symlink(page,binary);
 const linked=macBridge(cfg);
 assert.equal(linked.available(),false);
 assert.equal(linked.setup(),'integrity');
});

test('only explicit preparation can compile, repeated taps are coalesced, cancellation prevents late launch',async t=>{
 const request={type:'partner',profile:'local',action:'prepare',options:settings};
 assert.ok(requestSchema.safeParse(request).success);
 for(const patch of [{path:'other'},{source:'other'},{env:{}},{options:{...settings,script:'other'}}])
  assert.equal(requestSchema.safeParse({...request,...patch}).success,false);
 const attempts=[],children=[];
 let ready=false,issue='ready';
 const host=new PartnerHost('local','UTC',()=>wardrobe([]),{
  available:()=>ready,setup:()=>issue,
  prepare:signal=>new Promise((resolve,reject)=>attempts.push({signal,resolve,reject})),
  launch(){
    const child=Object.assign(new EventEmitter(),{stdin:new PassThrough(),stdout:new PassThrough(),stderr:new PassThrough()});
    children.push(child);return child;
  }
 });
 t.after(()=>{host.stop();for(const child of children)child.emit('exit');});
 assert.equal(host.status().setup,'ready');
 host.request('configure',settings);
 assert.equal(attempts.length,0);
 assert.throws(()=>host.request('prepare'),/Missing/);
 assert.equal(host.request('prepare',settings).setup,'building');
 assert.equal(host.request('prepare',settings).state,'starting');
 assert.equal(attempts.length,1);
 host.request('back');
 assert.equal(attempts[0].signal.aborted,true);
 attempts[0].resolve();await Promise.resolve();
 assert.equal(host.status().state,'home');assert.equal(children.length,0);
 host.request('prepare',settings);
 issue='tools';attempts[1].reject(Error('private build log'));await Promise.resolve();
 assert.equal(host.status().state,'failed');
 assert.equal(host.status().setup,'tools');
 assert.doesNotMatch(JSON.stringify(host.status()),/private build log/);
 host.request('prepare',settings);
 ready=true;attempts[2].resolve();await Promise.resolve();
 assert.equal(children.length,1);assert.equal(host.status().setup,undefined);
 children[0].stdout.write('{"type":"ready"}\n');
 assert.equal(host.status().state,'desktop');
 host.request('back');
 host.request('prepare',settings);
 assert.equal(attempts.length,3);assert.equal(children.length,2);
});
