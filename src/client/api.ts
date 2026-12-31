import {reefStamp} from '../reef.ts';
import type {PartnerStatus} from '../partner.ts';
import {CHAPTERS, type Preferences} from '../collection.ts';
import {createBackupApi} from './backup-api.ts';
import type {Request} from '../remote.ts';
import type {Api, Snapshot,InstrumentStatus} from './BadgeDialog.tsx';

const rewards = new Set(CHAPTERS.flatMap(chapter => chapter.rewards));
const known = (ids: readonly string[] = []) => ids.filter(id => rewards.has(id));
type Aquarium = Preferences['aquarium'];

function aquarium(value: Aquarium): Aquarium {
  return {...value, selected: known(value.selected),
    ...(value.settled && {settled:known(value.settled)}),
    ...(value.presets && {presets:value.presets.map(p=>({...p,selected:known(p.selected)}))})};
}

// During a hot update the running host can still return a catalogue from the previous version.
function currentSnapshot(snapshot: Snapshot): Snapshot {
  const {collection, preferences, previewAquarium} = snapshot;
  return {
    ...snapshot,
    ...(collection && {collection:{
      ...collection,
      chapters: (collection.chapters ?? []).map(chapter => ({...chapter, rewards: known(chapter.rewards)})),
      unlockedDecor: known(collection.unlockedDecor),
    }}),
    ...(preferences?.aquarium && {preferences:{aquarium:aquarium(preferences.aquarium)}}),
    ...(previewAquarium && {previewAquarium:aquarium(previewAquarium)}),
  };
}

type RpcResult = {ok:true; value:unknown} | {ok:false; error:Error};

export function createClientApi(call:(request:Request)=>Promise<RpcResult>, onSave:(data:Snapshot)=>void):Api {
  async function send(request: Request) {
    const result = await call(request);
    if (!result.ok) {
      console.error('[whale-trail] request failed', result.error.message);
      throw result.error;
    }
    return result.value;
  }
  let cached: Snapshot | undefined;
  let writes = Promise.resolve();
  function enqueue<T>(operation:()=>Promise<T>):Promise<T> {
    const result=writes.then(operation);
    writes=result.then(()=>{},()=>{});
    return result;
  }
  async function view(request: Request) {
    const data = currentSnapshot((await send(request) as {data:Snapshot}).data);
    cached=data;
    backup.syncObservations(data);
    if (request.type !== 'snapshot' && data.preferences) onSave(data);
    return data;
  }
  async function savePart(request: Request) {
    const update=await send(request) as InstrumentStatus & {preferences:Preferences;partner?:PartnerStatus};
    if(!cached||(update.dialogues!==undefined&&update.dialogues!==cached.metrics.dialogues)||
       (update.reefStamp&&update.reefStamp!==reefStamp(cached.reef?.look))) return view({type:'snapshot'});
    // A tank write never reports the current state of the separate desktop window.
    const {partner: _lastWindow,...tank}=cached;
    cached=currentSnapshot({...tank,...(update.partner&&{partner:update.partner}),preferences:update.preferences,economy:update.economy});
    onSave(cached);
    return cached;
  }
  const backup=createBackupApi(send,enqueue,view);
  return {
    partner: async (action,profile,options,focusMinutes) => await send({type:'partner',action,profile,...(options?{options}:{}),...(focusMinutes===undefined?{}:{focusMinutes})}) as PartnerStatus,
    reviewYear: (profile,year)=>enqueue(()=>view({type:'review-year',profile,year})),
    previewLetter: async (profile,year,english)=>await send({type:'year-letter',profile,year,english}) as import('../letter-model.ts').LetterPreview|null,
    composeLetter: async (profile,year,english,ticket)=>await send({type:'year-letter',profile,year,english,ticket}) as import('../year-tide.ts').Verse|null,
    yearSpend: async (profile,year)=>await send({type:'year-spend',profile,year}) as import('../year-spend.ts').YearSpend,
    badgeArt: async ids => (await send({type:'badge-art',ids}) as {art:Record<string,string>}).art,
    saveAquarium: (settings,equipped)=>enqueue(()=>savePart({type:'set-aquarium',aquarium:settings,...(equipped&&{equipped})})),
    aquariumStatus: async () => await send({type:'aquarium-status'}) as InstrumentStatus,
    buyItem: (itemId,equipped) => enqueue(()=>view({type:'buy-item',itemId,...(equipped && {equipped:true})})),
    equipItem: (itemId,equipped) => enqueue(()=>view({type:'equip-item',itemId,equipped})),
    snapshot: () => enqueue(()=>view({type:'snapshot'})),
    savePreferences: preferences => view({type:'preferences',preferences}),
    savePreviewAquarium: aquarium => view({type:'preview-aquarium',aquarium}),
    ...backup.api,
  };
}
