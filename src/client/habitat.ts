import {CHAPTERS, settledFish, type AquariumPreset, type Preferences} from '../collection.ts';

import {activeLayout,sameLayout} from '../placements.ts';

export type Settings = Preferences['aquarium'];
export type SaveHabitat = (p:Preferences, equipped?:string[])=>Promise<void>;
export const allSpecies = CHAPTERS.flatMap(c=>c.rewards);
export const species = new Set(allSpecies);

export function settle(tank:Settings, ids:readonly string[]):Settings {
  return {...tank,settled:[...new Set([...settledFish(tank),...ids])]};
}

/** A first display also settles a fish. Hiding it, even on a legacy profile, preserves income. */
export function showFish(tank:Settings, next:readonly string[]):Settings {
  const selected=[...new Set(next)];
  const first=selected.length>0 && !tank.selected.length && !tank.visibilityChosen;
  const old=settledFish(tank);
  // Keep existing profiles on the compact format until the two lists diverge.
  const keepExplicit=tank.settled!==undefined || old.some(id=>!selected.includes(id));
  return {...(keepExplicit?settle(tank,selected):tank), selected, ...(first&&{enabled:true})};
}

export function changeTank(tank:Settings, patch:Partial<Settings>):Settings {
  const hidden=!tank.enabled && tank.selected.length>0 && !tank.visibilityChosen;
  return {...tank,...(hidden&&{visibilityChosen:true}),...patch};
}

export function saveScene(tank:Settings, equipped:readonly string[], name:string, id:string, weather?:AquariumPreset['weather']):AquariumPreset {
  const {selected,density,speed,reducedMotion,timeOfDay}=tank;
  return {id,name:name.trim(),selected:[...selected],density,speed,reducedMotion,timeOfDay:timeOfDay??'auto',equipped:[...equipped],...(weather&&{weather}),...(tank.layout?.length&&{layout:activeLayout(tank.layout,equipped)})};
}

export function loadScene(tank:Settings, scene:AquariumPreset):Settings {
  const {selected,density,speed,reducedMotion,timeOfDay}=scene;
  // The master switch is global, never part of a saved composition.
  return {...settle(tank,selected),layout:scene.layout,selected:[...selected],density,speed,reducedMotion,timeOfDay:timeOfDay??'auto'};
}

const sameSet=(a:readonly string[],b:readonly string[])=>a.length===b.length&&a.every(id=>b.includes(id));
export function sceneMatches(tank:Settings,equipped:readonly string[],scene:AquariumPreset,weather?:AquariumPreset['weather']){
  return tank.density===scene.density&&tank.speed===scene.speed&&tank.reducedMotion===scene.reducedMotion
    &&(tank.timeOfDay??'auto')===(scene.timeOfDay??'auto')
    &&(!scene.weather||!weather||scene.weather===weather)
    &&sameLayout(tank.layout,scene.layout,equipped)
    &&sameSet(tank.selected,scene.selected)&&sameSet(equipped,scene.equipped);
}
