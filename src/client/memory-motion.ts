import {reactCompanion,sendCompanion,type CompanionState} from '../panorama/companion.ts';
import {visitKeeper} from '../panorama/kitten.ts';
/** Replays use the live pet state machine. Keep all poses registered to the same floor. */
export function cueMemory(s:CompanionState,id:string,reduced:boolean){
  const cat=s.kitten;
  if(!cat)return;
  s.x=s.targetX=s.width*.60;
  cat.x=s.x/s.width-.48*s.height/s.width;
  s.nextIdle=s.clock+12000;
  switch(id){
    case 'life:held':case 'winter-solstice':
      if(reduced){cat.phase='held';cat.elapsed=1400;cat.lift=.477;}
      else visitKeeper(cat);
      break;
    case 'life:play':cat.playAt=cat.age+320;cat.nextVisit=cat.age+8000;break;
    case 'life:follow':
      if(!reduced)sendCompanion(s,s.width*.23,'walk');
      break;
    case 'life:react':reactCompanion(s);break;
  }
}
export function lifeObservation(s:CompanionState){
  const phase=s.kitten?.phase;
  if(phase==='play'||phase==='held'||phase==='follow')return 'life:'+phase;
}
