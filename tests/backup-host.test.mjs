import assert from 'node:assert/strict';
import test from 'node:test';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {Context} from '@deepseek-ai/cordis';
import {WhaleTrail} from '../lib/index.js';

test('the host ties previews to the ledger revision, preserves pre-merge state and scopes the journal to its profile',async t=>{
 const root=mkdtempSync(join(tmpdir(),'whale-restore-'));
 function device(id){
  const svc=new WhaleTrail(new Context(),{dataRoot:join(root,id),profileId:'local',timezone:'Asia/Shanghai',scanHistory:false});
  t.after(()=>{svc.engine.close();rmSync(join(root,id),{recursive:true,force:true});});
  return request=>svc.request(request);
 }
 const a=device('a'),b=device('b'),profile='local';
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 await a({type:'snapshot'});
 const sync=(send,observations)=>send({type:'sync-journal',profile,observations});
 await sync(a,{home:null,'weather:snow':7});
 const {text}=await a({type:'backup'});
 const {data}=await b({type:'snapshot'});
 assert.deepEqual(data.backupInfo.journal,{});
 await assert.rejects(b({type:'sync-journal',profile:'guest',observations:{calf:2}}));
 await assert.rejects(b({type:'sync-journal',profile,observations:{unknown:42}}));
 const {preview}=await b({type:'inspect',text});
 assert.deepEqual(preview.addedObservations,['home','weather:snow']);
 await sync(b,{'life:held':8});
 await assert.rejects(b({type:'restore',text,stamp:preview.stamp}),/预览已过期/);
 const backups=async()=> (await b({type:'list-backups',profile})).entries;
 assert.deepEqual(await backups(),[]);
 const fresh=(await b({type:'inspect',text})).preview;
 const result=await b({type:'restore',text,stamp:fresh.stamp});
 assert.deepEqual(result.data.backupInfo.journal,{home:null,'weather:snow':7,'life:held':8});
 const [previous]=await backups();
 assert.equal(previous.kind,'before-merge');
 assert.equal(typeof previous.file,'undefined');
 const old=await b({type:'inspect-local',profile,id:previous.id});
 assert.deepEqual(Object.keys(old),['preview']);
 assert.equal(old.preview.observationsAfter.total,3);
 const reloaded=await b({type:'restore-local',profile,id:previous.id,stamp:old.preview.stamp});
 assert.deepEqual(reloaded.data.backupInfo.journal,result.data.backupInfo.journal);
 await assert.rejects(b({type:'inspect-local',profile:'guest',id:previous.id}));
 await assert.rejects(b({type:'inspect-local',profile,id:'../../file'}));
});
