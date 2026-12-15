// Read installed public client modules. Never start a profile, read a ledger or inspect tokens.
import {existsSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const bundle='/Applications/DeepSeek Harness.app/Contents';
const root=process.argv[2];
if (!root) {
 const binary=join(bundle,'MacOS','DeepSeek Harness');
 if(!existsSync(binary)) {
   console.error('Supply an unpacked @deepseek-ai directory: npm run check:host -- /path/to/@deepseek-ai');
   process.exitCode=2;
 }else{
   const child=spawnSync(binary,[fileURLToPath(import.meta.url),join(bundle,'Resources/app.asar/dsh/node_modules/@deepseek-ai')],{
     env:{...process.env,ELECTRON_RUN_AS_NODE:'1'},stdio:'inherit'
   });
   process.exitCode=child.status??2;
 }
} else {
 const contracts={
   'dsh-client-ui-conversation':['main.conversation','data-phase','data-composer-seat','data-composer-card'],
   'dsh-client-ui-layout':['shell.overlay'],
   'dsh-client-ui-settings-account':['settings.launcher'],
   'dsh-typert-protocol':[]
 };
 for(const [module,names] of Object.entries(contracts)){
   try{
     const dir=join(root,module);
     const {version}=JSON.parse(readFileSync(join(dir,'package.json'),'utf8'));
     const source=names.length?readFileSync(join(dir,'lib/client.js'),'utf8'):'';
     const missing=names.filter(name=>!source.includes(name));
     console.log(module,version,missing.length?'missing '+missing.join(', '):'OK',source.includes('data-signed-out')?'(account anchor)':'');
     if(missing.length)process.exitCode=1;
   }catch{
     console.error(module,'module could not be checked');
     process.exitCode=1;
   }
 }
 console.log('Static contract check only. Verify the menu, overlays, and input on a live new chat.');
}
