// Only the public Pages build uses these cropped atlases. New visits reload
// the viewer, so this choice can be made once before the fish sheets initialise.
import {parseVisit} from '../src/visit.ts';

function requested(){
  if(!location.hash.startsWith('#sea='))return new Set<string>();
  try {
    const {scene}=parseVisit(location.hash);
    return new Set([...scene.selected,...scene.equipped]);
  } catch {
    // The viewer handles invalid links without displaying a different aquarium.
    return new Set<string>();
  }
}
const selected=requested();
export function needsFullSheet(omitted:string[]){
  return omitted.some(id=>selected.has(id));
}
