/** Explicit, offline preparation for the local macOS helper. The renderer cannot supply
 * source, paths, tools or flags. A release pins both the source bundle and the WKWebView page. */
import {execFile,execFileSync,spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync,lstatSync,readFileSync} from 'node:fs';
import {chmod,mkdir,mkdtemp,readFile,rename,rm,writeFile} from 'node:fs/promises';
import {homedir,release} from 'node:os';
import {basename,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {promisify} from 'node:util';

declare const __WHALE_SOURCE_DIGEST__:string;
declare const __WHALE_STAGE_DIGEST__:string;
type Issue='platform'|'package'|'build'|'integrity'|'tools';
export class PreparationError extends Error {
  issue:Issue;
  constructor(issue:Issue){super(issue);this.issue=issue;}
}
const checksum=(data:string|Buffer)=>createHash('sha256').update(data).digest('hex');
const valid=(digest:unknown):digest is string=>typeof digest==='string'&&/^[a-f0-9]{64}$/.test(digest);
const name='WhaleTrailCompanion',id='com.whaletrail.companion';
const xcrun='/usr/bin/xcrun',codesign='/usr/bin/codesign';
const run=promisify(execFile);
const swift=['WindowModel.swift','Companion.swift','main.swift'];
const info=`<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Whale Trail</string>
<key>CFBundleIdentifier</key><string>${id}</string>
<key>CFBundleExecutable</key><string>${name}</string>
<key>LSUIElement</key><true/>
<key>LSMinimumSystemVersion</key><string>12.0</string>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>`;

function privatePath(path:string,directory=false) {
  const s=lstatSync(path);
  if(s.uid!==process.getuid?.()||(s.mode&0o022)!==0||s.isSymbolicLink()||
     (directory?!s.isDirectory():!s.isFile()))throw new PreparationError('integrity');
}

const defaults={
  home:homedir(),lib:fileURLToPath(new URL('../lib/',import.meta.url)),
  digest:typeof __WHALE_SOURCE_DIGEST__==='string'?__WHALE_SOURCE_DIGEST__:'',
  page:typeof __WHALE_STAGE_DIGEST__==='string'?__WHALE_STAGE_DIGEST__:'',
  supported:process.platform==='darwin'&&Number(release().split('.')[0])>=21&&['arm64','x64'].includes(process.arch)
};

export function macBridge({home,lib,digest,page,supported}=defaults) {
  const env={HOME:home,PATH:'/usr/bin:/bin',LANG:'en_US.UTF-8'};
  const base=join(home,'.dsh-whale-trail'),root=join(base,'companion');
  const source=join(lib,'companion-source.json'),manual=join(lib,'desktop-manifest.json');
  const receipt=join(root,'local-'+process.arch+'-'+digest+'.json');
  let issue:Issue|undefined;
  function checkPlatform(){
    if(!supported)throw new PreparationError('platform');
    if(!valid(digest)||!valid(page)||!existsSync(source))throw new PreparationError('package');
  }
  function lookup(verify:boolean){
    checkPlatform();
    const local=existsSync(receipt);
    if(!local&&!existsSync(manual))return;
    const path=local?receipt:manual;
    privatePath(path);
    const stamp=JSON.parse(readFileSync(path,'utf8'));
    // A manual development build of an older checkout must not shadow a new source bundle.
    if(!local&&stamp.source!==digest)return;
    if(!valid(stamp.native)||stamp.page!==page||stamp.source!==digest)throw new PreparationError('integrity');
    if(local&&!/^prepared-[a-zA-Z0-9]{6}$/.test(stamp.folder))throw new PreparationError('integrity');
    const folder=join(root,local?stamp.folder:stamp.native.slice(0,16)+'-'+page.slice(0,16));
    for(const parent of [base,root,folder])privatePath(parent,true);
    const binary=join(folder,name);
    for(const [path,sum] of [[binary,stamp.native],[join(folder,'index.html'),page]]){
      privatePath(path);
      if(verify&&checksum(readFileSync(path))!==sum)throw new PreparationError('integrity');
    }
    if(verify)execFileSync(codesign,['--verify','--strict','--all-architectures',binary],
      {cwd:home,env,timeout:5000,stdio:'ignore',shell:false});
    return binary;
  }

  async function prepare(signal:AbortSignal){
    checkPlatform();
    let stage='',folder='',installed=false;
    let phase:Issue='package';
    try{
      const archive=await readFile(source);
      if(checksum(archive)!==digest)throw new PreparationError('package');
      const files=JSON.parse(archive.toString());
      if(checksum(files['index.html'])!==page)throw new PreparationError('package');
      phase='tools';
      const options={signal,env,cwd:home,timeout:12000,shell:false} as const;
      // Only an explicit preparation runs these probes. Check selection first, so
      // ordinary aquarium use never opens the system developer tools installer.
      await run('/usr/bin/xcode-select',['-p'],options);
      await run(xcrun,['--find','swiftc'],options);
      const sdk=(await run(xcrun,['--sdk','macosx','--show-sdk-path'],options)).stdout.trim();
      if(!sdk.startsWith('/'))throw new PreparationError('tools');
      phase='integrity';
      for(const parent of [base,root]){
        await mkdir(parent,{recursive:true,mode:0o700});
        privatePath(parent,true);
      }
      phase='build';
      stage=await mkdtemp(join(root,'.building-'));
      for(const file of swift)await writeFile(join(stage,file),files[file],{mode:0o600,flag:'wx'});
      await writeFile(join(stage,'EmbeddedInfo.xml'),info,{mode:0o600,flag:'wx'});
      folder=await mkdtemp(join(root,'prepared-'));
      const binary=join(folder,name);
      const target=(process.arch==='arm64'?'arm64':'x86_64')+'-apple-macos12.0';
      await run(xcrun,['swiftc','-swift-version','5','-sdk',sdk,'-module-name',name,
        '-target',target,'-Osize','-whole-module-optimization','-module-cache-path',join(stage,'modules'),
        ...swift,...['-sectcreate','__TEXT','__info_plist','EmbeddedInfo.xml'].flatMap(arg=>['-Xlinker',arg]),'-o',binary],
        {...options,cwd:stage,timeout:180000});
      // Sign in place so the compiler's temporary files cannot be mistaken for bundle resources.
      await writeFile(join(folder,'index.html'),files['index.html'],{mode:0o600,flag:'wx'});
      await run(codesign,['--force','--sign','-','--identifier',id,'--timestamp=none',binary],options);
      await chmod(binary,0o700);
      phase='integrity';
      await run(codesign,['--verify','--strict',binary],options);
      const native=checksum(await readFile(binary));
      const stamp={native,source:digest,page,folder:basename(folder)};
      await writeFile(join(stage,'receipt.json'),JSON.stringify(stamp),{mode:0o600,flag:'wx'});
      signal.throwIfAborted();
      // Publish only complete builds. An interrupted repair never replaces a working receipt.
      await rename(join(stage,'receipt.json'),receipt);
      installed=true;issue=undefined;
    }catch(error){
      if(signal.aborted)throw new PreparationError(phase);
      issue=error instanceof PreparationError?error.issue:phase;
      throw new PreparationError(issue);
    }finally{
      if(stage)await rm(stage,{recursive:true,force:true}).catch(()=>{});
      if(folder&&!installed)await rm(folder,{recursive:true,force:true}).catch(()=>{});
    }
  }

  return {
    available(){
      if(issue==='integrity')return false;
      try{return !!lookup(false);}
      catch(error){issue=error instanceof PreparationError?error.issue:'integrity';return false;}
    },
    setup(){return issue??'ready' as const;},
    prepare,
    launch(){
      let binary;
      try{binary=lookup(true);}
      catch(error){issue=error instanceof PreparationError?error.issue:'integrity';throw new PreparationError(issue);}
      if(!binary)throw new PreparationError('build');
      return spawn(binary,[],{env,cwd:home,stdio:'pipe',shell:false});
    }
  };
}
