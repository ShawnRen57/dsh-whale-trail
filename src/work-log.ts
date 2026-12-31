import {createHash,randomUUID} from 'node:crypto';
import type {PortSignal} from './port.ts';

export type Outcome='done'|'error'|'blocked'|'max-tokens';
export interface Result {key:string;at:number;result:Outcome;seq:number}
export interface RequestToOpen {at:number;direct?:string;intent?:'approval'|'working';since?:number}
export interface WorkSnapshot {
  epoch:string;done:number;failed:number;waiting:number;
  results:Result[];
  request?:RequestToOpen;
}

// A short-lived join key for the host's exact turn outcome and the renderer’s
// *own* session list. No titles, transcript, persistent IDs or tool data in the
// snapshot. The salt and join keys are never passed to the desktop helper.
export function createWorkLog(){
  let epoch=randomUUID(),done=0,failed=0;
  const results:Result[]=[];
  let request:RequestToOpen|undefined;
  const key=(id:string)=>createHash('sha256').update(epoch+'\n'+id).digest('hex');
  function record(id:string,result:Outcome,at:number){
    if(result==='done')done++;else failed++;
    results.unshift({key:key(id),result,at,seq:done+failed});
    if(results.length>40)results.pop();
  }
  function snapshot(waiting:number,now=Date.now()):WorkSnapshot{
    if(request&&(now<request.at||now-request.at>12_000))request=undefined;
    for(let i=results.length-1;i>=0;i--)if(results[i].at>now||now-results[i].at>12*3600000)results.splice(i,1);
    return {epoch,done,failed,waiting,results:results.slice(),...(request&&{request})};
  }
  return {
    record,snapshot,
    handoff(signal:PortSignal,unique?:string,now=Date.now()){
      request={at:now,...(unique&&(signal.state==='approval'||signal.state==='working')?{direct:key(unique),intent:signal.state,since:signal.since}:{})};
    },
    take(){request=undefined;},
    clear(){epoch=randomUUID();done=failed=0;results.length=0;request=undefined;}
  };
}
