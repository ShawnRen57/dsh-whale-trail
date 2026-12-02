import {useSyncExternalStore} from 'react';

export type AquariumView = 'pixel' | 'spatial' | 'illustration';
const key = 'whale-trail.local-aquarium-view.v1';
const eventName = 'whale-trail:aquarium-view';
let sessionChoice: AquariumView = 'pixel';

export function storedView(value: string | null): AquariumView {
  if (value === 'illustration') return value;
  // Earlier installs stored the 3D study as "study".
  return value === 'study' || value === 'spatial' ? 'spatial' : 'pixel';
}
function read(): AquariumView {
  try { return storedView(window.localStorage.getItem(key)); }
  catch { return sessionChoice; }
}
function subscribe(notify: () => void) {
  window.addEventListener(eventName, notify);
  window.addEventListener('storage', notify);
  return () => {
    window.removeEventListener(eventName, notify);
    window.removeEventListener('storage', notify);
  };
}
export function selectStudy(view: AquariumView) {
  sessionChoice = view;
  try { window.localStorage.setItem(key, view); } catch { /* Session-only preview. */ }
  window.dispatchEvent(new window.Event(eventName));
}
export function useStudyChoice() {
  return useSyncExternalStore(subscribe, read, (): AquariumView => 'pixel');
}
