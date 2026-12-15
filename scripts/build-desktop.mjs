/** Build the optional local macOS helper. Does not install, launch or download anything. */
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {chmod, mkdir, mkdtemp, rename, rm, writeFile} from 'node:fs/promises';
import {resolve, join} from 'node:path';
import {fileURLToPath} from 'node:url';

if (process.platform !== 'darwin') {
  console.log('Whale Trail desktop helper needs macOS, skipping.');
} else {
  const run = promisify(execFile);
  const root = fileURLToPath(new URL('../',import.meta.url));
  const source = join(root,'desktop','macos');
  const output = resolve(process.env.WHALE_DESKTOP_OUT || join(root,'lib','desktop'));
  const identifier = 'com.whaletrail.companion';
  await mkdir(output,{recursive:true});
  const temp = await mkdtemp(join(output,'.build-'));
  try {
    const sdk = (await run('/usr/bin/xcrun',['--show-sdk-path'])).stdout.trim();
    const info = join(temp,'EmbeddedInfo.xml');
    await writeFile(info,`<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Whale Trail</string>
<key>CFBundleIdentifier</key><string>${identifier}</string>
<key>CFBundleExecutable</key><string>WhaleTrailCompanion</string>
<key>LSUIElement</key><true/>
<key>LSMinimumSystemVersion</key><string>12.0</string>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>`);
    const compile = async (params)=>{
      const {stderr} = await run('/usr/bin/xcrun',['swiftc','-swift-version','5','-sdk',sdk,
        '-module-name','WhaleTrailCompanion','WindowModel.swift',...params],{cwd:source});
      if(stderr) console.warn(stderr.trim());
    };
    if (process.argv.includes('--test')) {
      const tests = join(temp,'verify');
      await compile(['Verify.swift','-o',tests]);
      console.log((await run(tests,[])).stdout.trim());
    }
    const slices = [];
    for(const arch of ['arm64','x86_64']) {
      const file = join(temp,arch);
      await compile(['-target',arch+'-apple-macos12.0','-Osize','-whole-module-optimization',
        'Companion.swift','main.swift',...['-sectcreate','__TEXT','__info_plist',info].flatMap(arg=>['-Xlinker',arg]),'-o',file]);
      slices.push(file);
    }
    const name = 'WhaleTrailCompanion';
    const binary = join(temp,name);
    await run('/usr/bin/xcrun',['lipo','-create',...slices,'-output',binary]);
    await run('/usr/bin/codesign',['--force','--sign','-','--identifier',identifier,'--timestamp=none',binary]);
    await run('/usr/bin/codesign',['--verify','--strict','--all-architectures',binary]);
    await chmod(binary,0o755);
    await rename(binary,join(output,name));
    console.log(name+' · macOS 12+ · arm64 / x86_64 · local ad hoc signature');
  } finally {
    await rm(temp,{recursive:true,force:true});
  }
}
