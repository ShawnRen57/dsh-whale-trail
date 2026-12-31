import {useRenderSettings} from './render-settings.ts';
import {createFrameClock} from '../pixel/frame-clock.ts';
import {ReefFrame} from './ReefFrame.tsx';
import {useReef} from './reef-store.ts';
import type {ReefLook} from '../reef.ts';
import {useMeeting} from './meeting.ts';
import {singleTarget,navigate} from './work-summary.ts';
import {approvalCount,positionSignal,liveTasks,showTasks,useLivePort} from './PortSignal.tsx';
import {portLabel} from '../port.ts';
import {setDaily,cueDaily} from '../panorama/companion.ts';
import {createPortal} from 'react-dom';
import {spriteSource} from './sheets.ts';
import {artUrl} from './art-url.ts';
import {useEffect, useRef} from 'react';
import type {AquariumMode, AquariumPreferences} from '../aquarium.ts';
import {createOcean, advanceOcean, attractFish} from '../panorama/model.ts';
import {createCompanion, advanceCompanion, sendCompanion, reactCompanion, type CompanionState} from '../panorama/companion.ts';
import {mapSceneClick} from '../panorama/interaction.ts';
import {createScenePainter, type SceneImages} from '../panorama/renderer.ts';
import {MARINE_ATLASES, PET_ATLASES, HABITAT_ART} from './panorama-art.ts';
import lagoonPoster from '../vivarium/lagoon.webp';
import {waterPoster} from '../pixel/shop-setting.ts';
import {isPersonaOutfit} from '../partner-catalog.ts';
import {pixelCompanionPainter, pixelCompanionSheet, pixelKittenSheet, pixelPersonaSheet} from '../pixel/companion-art.ts';
import type {AquariumPlayback as Vivarium} from '../pixel/scene.ts';
import {usePartner} from './partner-store.ts';
import {accessory} from '../partner.ts';
import {wallClock} from './seasons.ts';
import type {AquariumView} from './study-choice.ts';
import {Companion} from './Companion.tsx';
import {attachComposerWater} from './composer-water.ts';
import type {SurfaceRegion} from './platform.tsx';

import {useSeaSettings,useSeason} from './sea-settings.ts';
import {seasonPainter} from './season-painter.ts';
import {cueMemory,lifeObservation} from './memory-motion.ts';
import {rememberObservation} from './encounters.ts';
import type {WeatherKind,WeatherMode} from '../pixel/weather.ts';
import type {FestivalKind} from '../pixel/festivals.ts';

import {startViewing} from './year-watch.ts';
import {useVoyageLook} from './voyage-store.ts';
export interface AquariumProps {
  growth?:ReefLook|null;
  profile?:string;
  timezone?:string;
  memory?:string;
  weather?:WeatherMode;
  festival?:FestivalKind|'none';
  festivalPreview?:boolean;
  pure?:boolean;
  frozen?:boolean;
  preferences: AquariumPreferences;
  revisit?: boolean;
  replay?: string;
  onEncounter?: (id:string)=>void;
  mode: AquariumMode;
  className?: string;
  equipped?: readonly string[];
  study?: boolean;
  variant?: AquariumView;
  region?: SurfaceRegion;
  backgroundHost?: HTMLElement;
}

/** Keep movement on the compositor. The sprite's geometry only changes on action or resize. */
function companionPainter(button: HTMLButtonElement) {
  const visual = button.firstElementChild as HTMLElement;
  let lastAction = '', lastHeight = -1, lastFrame = -1, lastTransform = '';
  return (s: CompanionState) => {
    const a = PET_ATLASES[s.action]!;
    const size = s.height / PET_ATLASES.idle!.bounds[3]!;
    const [bx, by, bw, bh] = a.bounds as [number, number, number, number];
    if (lastAction !== s.action || lastHeight !== s.height) {
      button.style.width = size * bw + 'px';
      button.style.height = size * bh + 'px';
      visual.style.width = visual.style.height = size + 'px';
      visual.style.left = -size * bx + 'px';
      visual.style.top = -size * by + 'px';
      if (lastAction !== s.action) {
        visual.style.backgroundImage = 'url("' + a.src + '")';
        button.dataset.action = s.action;
      }
      lastAction = s.action;
      lastHeight = s.height;
    }
    if (lastFrame !== s.frame) {
      visual.style.backgroundPosition = (s.frame % 3 * 50) + '% ' + (Math.floor(s.frame / 3) * 100) + '%';
      button.dataset.frame = String(s.frame);
      lastFrame = s.frame;
    }
    const flip = s.action === 'walk' || s.action === 'run' ? s.facing : 1;
    const footOffset = flip === 1 ? a.anchor[0]! - bx : bx + bw - a.anchor[0]!;
    const x = s.x - size * footOffset;
    const y = s.footY - size * (a.anchor[1]! - by);
    const transform = 'translate3d(' + x + 'px,' + y + 'px,0) scaleX(' + flip + ')';
    if (transform !== lastTransform) {
      button.style.transform = transform;
      lastTransform = transform;
    }
  };
}

export function Aquarium({growth,profile,timezone,memory,weather:override,festival:feature,festivalPreview,pure:bare,frozen,preferences, revisit, replay, onEncounter, mode, className, region, backgroundHost, study = false, variant = study ? 'spatial' : 'illustration', equipped = []}: AquariumProps) {
  const look=useVoyageLook(profile);
  const lookRef=useRef(look);lookRef.current=look;
  const [local]=useSeaSettings(profile);
  const [rate]=useRenderSettings(profile);
  const pacing=useRef(rate);pacing.current=rate;
  const recording=variant==='pixel'&&!memory&&!replay&&!!onEncounter;
  const partner=usePartner(profile);
  const {coat,collar,toy}=partner.prefs;
  const meeting=useMeeting();
  const reef=useReef(profile);
  const life=useRef<{look?:ReefLook;friends?:ReadonlyMap<string,number>}>({});
  life.current=!profile||memory||replay||meeting?{}:growth===undefined?reef:{look:growth??undefined};
  const port=partner.prefs.port&&!meeting;
  const days=partner.status?.days??0;
  const settings=useRef({coat,collar,toy,days});
  settings.current={coat,collar,toy,days};
  const event=partner.status?.event;
  const style=useRef(partner.prefs.outfit);
  style.current=partner.prefs.outfit;
  const season=useSeason(timezone,recording&&local.seasonal&&!feature);
  const [type,id]=memory?.split(':')??[];
  const weather:WeatherMode=type==='weather'?id as WeatherKind:override??(recording?local.weather:'off');
  const festival=type==='festival'?id as FestivalKind:feature==='none'?undefined:feature??season;
  const pure=variant==='pixel'&&!memory&&!replay&&(partner.active||(bare??(recording&&local.pure)));
  // Only the live gallery carries work signals. The full-screen viewer used
  // to export wallpapers, collection previews and replays are always clean.
  const linked=port&&recording&&!pure;
  const live=useLivePort(partner.status?.port,linked);
  const signal=linked?live.state:'idle';
  const task=linked&&signal!=='idle'?live:undefined;
  const taskRef=useRef(task);taskRef.current=task;
  const target=useRef<HTMLButtonElement>(null);
  const destination=task&&singleTarget(liveTasks(),task);
  const english=!(document.documentElement.lang||navigator.language).startsWith('zh');
  const status=task&&portLabel(task,english,approvalCount(task,partner.status?.work?.waiting))+
    (destination?(english?' · Open conversation':' · 打开对应会话'):(english?' · Review tasks':' · 查看任务'));
  const mural=useRef<HTMLCanvasElement>(null);
  const pause=useRef(frozen);
  pause.current=frozen;
  const sync=useRef<()=>void>();
  const liveTank=useRef(preferences);
  liveTank.current=preferences;
  useEffect(()=>{sync.current?.();},[frozen,partner.prefs.outfit,rate.fps,rate.lowPower,look,reef,growth,meeting,preferences.layout]);
  const sample = variant !== 'illustration';
  const backdrop = variant === 'pixel' ? waterPoster(equipped) : sample ? lagoonPoster : HABITAT_ART;
  const observe=useRef(onEncounter);
  observe.current=onEncounter;
  const canvas = useRef<HTMLCanvasElement>(null);
  const poster = useRef<HTMLImageElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const heldFrame = useRef<HTMLCanvasElement>();
  const pet = useRef<HTMLButtonElement>(null);
  const petState = useRef<CompanionState>();

  const lastEvent=useRef(0);
  const latestEvent=useRef(event);
  latestEvent.current=meeting?undefined:event;
  useEffect(()=>{
    const s=petState.current;
    if(s?.daily&&!pure&&recording)setDaily(s,settings.current);
    if(meeting){
      // Consume queued reactions silently. Leaving a meeting must not replay a private event.
      if(event)lastEvent.current=Math.max(lastEvent.current,event.at);
      if(s?.daily&&['badge','fish','signal'].includes(s.daily.motion??'')){
        cueDaily(s,undefined);
      }
      sync.current?.();
      return;
    }
    if(!s?.daily||pure||!recording)return;
    if(signal==='approval'&&s.daily.motion!=='signal')cueDaily(s,'signal');
    else if(signal!=='approval'&&s.daily.motion==='signal')cueDaily(s,undefined);
    else if(signal!=='approval'&&event&&event.at>lastEvent.current&&Date.now()-event.at<20000){
      lastEvent.current=event.at;cueDaily(s,event.kind);
    }
    sync.current?.();
  },[coat,collar,toy,days,event?.at,signal,task?.count,task?.since,pure,recording,meeting]);
  const latestRegion = useRef(region);
  latestRegion.current = region;

  useEffect(() => {
    const element = canvas.current, button = pet.current;
    if (!element || !button || !preferences.enabled || mode === 'composer') return;
    const doc = element.ownerDocument, view = doc.defaultView;
    let leftAt=0;
    function returnVisit(){
      if(doc.hidden){leftAt=Date.now();return;}
      const s=petState.current;
      if(leftAt&&Date.now()-leftAt>45000&&s?.daily&&recording&&!pure&&taskRef.current?.state!=='approval'){
        if(s.daily.days>=7)cueDaily(s,'welcome');else reactCompanion(s);
      }
      leftAt=0;
    }
    if (!view || typeof view.requestAnimationFrame !== 'function') return;
    doc.addEventListener('visibilitychange',returnVisit);

    let ocean = sample ? undefined : createOcean(preferences.selected, preferences.density);
    const images: SceneImages = {marine: new Map()};
    let painter: ReturnType<typeof createScenePainter>, vivarium: Vivarium | undefined;
    const pane = glass.current;
    if (poster.current && sample) {
      // React owns the poster; it stays visible until the first completed draw.
      if (variant === 'spatial') poster.current.dataset.vivariumDeep = '';
    }
    let tankCanvas: HTMLCanvasElement | undefined;
    let startFrame = 0;

    const pets = new Map<string, HTMLImageElement>();
    let requestedPersona=false;
    function personaImage(){
      // Users without an equipped annual look pay no additional atlas decode cost.
      if(!requestedPersona&&isPersonaOutfit(style.current)){
        requestedPersona=true;
        void load(pixelPersonaSheet).then(img=>{
          if(disposed)return;
          pets.set('persona',img);
          if(petState.current&&loaded&&!paused())updatePet(petState.current);
        }).catch(()=>{if(!disposed)console.warn('[whale-trail] keeper outfit unavailable');});
      }
      return pets.get('persona');
    }
    const paint=variant==='pixel'?pixelCompanionPainter(button,()=>pets.get('pixel'),()=>pets.get('kitten'),personaImage):companionPainter(button);
    function updatePet(s:CompanionState){
      paint(s,outfit(),tankCanvas?.dataset.tankLight,taskRef.current,reduced());
      if(target.current&&taskRef.current)positionSignal(target.current,button!,taskRef.current,s.height);
    }
    const festive=festival&&mural.current?seasonPainter(mural.current,festival,timezone,!!memory||!!festivalPreview):undefined;
    const festivalId=festival&&recording&&!feature?'festival:'+festival+':'+wallClock(timezone).getFullYear():undefined;
    const outfit=()=>accessory(style.current,tankCanvas?.dataset.tankWeather,festival);
    const observed=new Set<string>();
    function note(value?:string){
      if(!recording||!value||observed.has(value))return;
      observed.add(value);rememberObservation(value,profile);
    }
    let shownSeconds=0, triggered=false, nextGaze=1.5;
    const media = view.matchMedia?.('(prefers-reduced-motion: reduce)');
    let systemReduced = media?.matches ?? false;
    const reduced = () => preferences.reducedMotion || systemReduced;
    let disposed = false, loaded = false, occluded = false, outsideView = false;
    let width = 0, height = 0, raf = 0, collapsed=false, suspended=false;
    const clock=createFrameClock(preferences.selected.length);
    clock.set(pacing.current);
    let displayRatio = 0;
    const paused = () => disposed || doc.hidden || suspended || collapsed || occluded || outsideView || width < 2 || height < 2;

    const viewer=recording&&mode==='full'&&profile&&timezone ? startViewing(doc,profile,timezone,{
      ...preferences,get layout(){return liveTank.current.layout;},get presets(){return liveTank.current.presets;},
    },equipped,weather,()=>loaded&&!paused()&&!pause.current) : undefined;
    function render() {
      if (!loaded || paused()) return;
      if(element!.dataset.renderFps!==String(clock.fps))element!.dataset.renderFps=String(clock.fps);
      const detail=clock.economical?'light':'full';
      if(element!.dataset.renderDetail!==detail)element!.dataset.renderDetail=detail;
      if (vivarium && tankCanvas && pane) {
        vivarium.draw();
        if(tankCanvas.style.visibility==='hidden'){
          tankCanvas.style.visibility='visible';
          pane.hidden=false;
          heldFrame.current?.remove();heldFrame.current=undefined;
        }
      } else if(ocean) painter?.draw(width, height, ocean, reduced());
      if(festive){festive(width,height,shownSeconds,reduced());note(festivalId);}
      if (petState.current&&!pure) {
        updatePet(petState.current);
        if(pets.has('kitten'))note(lifeObservation(petState.current));
      }
    }
    function tick(now: number) {
      raf = 0;
      if (paused() || reduced() || pause.current) return;
      const elapsed=clock.step(now);
      if(elapsed===undefined){raf=view!.requestAnimationFrame(tick);return;}
      const started=view!.performance.now();
      shownSeconds+=elapsed*.001;
      if (vivarium) vivarium.advance(elapsed * .001 * preferences.speed, elapsed * .001);
      else if(ocean) advanceOcean(ocean, elapsed * preferences.speed);
      if (petState.current&&!pure){
        const s=petState.current;
        if(s.daily&&taskRef.current?.state==='approval'&&s.daily.motion!=='signal')cueDaily(s,'signal');
        // Let a meteor shower draw her attention without interrupting an existing
        // interaction, Agent signal or a saved memory being replayed.
        if(s.daily&&tankCanvas?.dataset.tankWeather==='meteor'&&shownSeconds>=nextGaze&&
            !s.daily.motion&&s.action==='idle'&&!festival&&taskRef.current?.state!=='approval'){
          cueDaily(s,'watch');nextGaze=shownSeconds+93;
        }
        advanceCompanion(s, elapsed, width, height);
      }
      render();
      clock.sample(now,view!.performance.now()-started);
      raf = view!.requestAnimationFrame(tick);
    }
    function stop() {
      if (raf) view!.cancelAnimationFrame(raf);
      raf = 0;
      clock.reset();
    }
    function syncPlayback() {
      viewer?.update();
      stop();
      clock.set(pacing.current);
      if(paused()||pause.current)vivarium?.suspend?.();
      if (!loaded || paused()) return;
      render();
      if (!reduced()&&!pause.current) raf = view!.requestAnimationFrame(tick);
    }
    sync.current=syncPlayback;
    function resize() {
      const rect = element!.getBoundingClientRect();
      // A minimized or transitioning host can report a temporary 1px surface.
      if (rect.width <= 1 || rect.height <= 1) {
        if(!collapsed){collapsed=true;syncPlayback();}
        return;
      }
      const reappeared=collapsed;
      collapsed=false;
      const firstSize = width === 0;
      const w = Math.max(1, Math.min(4096, rect.width));
      const h = Math.max(1, Math.min(2160, rect.height));
      const ratio = view!.devicePixelRatio || 1;
      const dpr = Math.min(1.25, ratio);
      const pixelsW = Math.round(w * dpr), pixelsH = Math.round(h * dpr);
      if (width === w && height === h && displayRatio === ratio && element!.width === pixelsW && element!.height === pixelsH) {
        if(reappeared)syncPlayback();
        return;
      }
      displayRatio = ratio;
      width = w;
      height = h;
      if (element!.width !== pixelsW) element!.width = pixelsW;
      if (element!.height !== pixelsH) element!.height = pixelsH;
      if (vivarium) vivarium.resize(width, height);
      if (!replay&&!pure) {
        if(!petState.current) petState.current=createCompanion(width,height,91,variant==='pixel');
        else advanceCompanion(petState.current,0,width,height,reduced());
        if((recording||weather==='meteor'||festival==='winter-solstice')&&!petState.current.daily){
          const s=petState.current;
          setDaily(s,settings.current);
          const recent=latestEvent.current;
          if(taskRef.current?.state==='approval')cueDaily(s,'signal');
          else if(recent&&recent.at>lastEvent.current&&Date.now()-recent.at<20000){
            lastEvent.current=recent.at;cueDaily(s,recent.kind);
          }
        }
        if(!triggered&&(type==='life'||festival==='winter-solstice')){
          if(festival==='winter-solstice'&&!reduced()&&petState.current.daily&&taskRef.current?.state!=='approval')
            cueDaily(petState.current,'snuggle');
          else if(taskRef.current?.state!=='approval')cueMemory(petState.current,type==='life'?memory!:festival!,reduced());
          triggered=true;
        }
      }
      if ((firstSize||reappeared) && loaded) syncPlayback();
      else render();
    }
    const onMotion = (event: MediaQueryListEvent) => {
      systemReduced = event.matches;
      if (petState.current && reduced()) {
        advanceCompanion(petState.current,0,width,height,true);
        petState.current.action = 'idle';
        petState.current.actionMs = 0;
        petState.current.frame = 0;
      }
      syncPlayback();
    };
    // The collection dialog is portaled directly into body. Freeze the scene behind its preview.
    const syncOcclusion = () => {
      const outer=element?.closest('.wt-overlay');
      const layers=doc.querySelectorAll('.wt-overlay');
      const covered=!!layers.length&&layers[layers.length-1]!==outer;
      if (covered !== occluded) {
        occluded = covered;
        syncPlayback();
      }
    };
    const detachComposer = mode === 'full' && variant === 'pixel' && backgroundHost
      ? attachComposerWater(backgroundHost, () => loaded && !!vivarium?.typingBubble && !paused() && !pause.current && !reduced(), (x,y) => {
          const rect = latestRegion.current ?? element.getBoundingClientRect();
          vivarium?.typingBubble?.((x-rect.left)/rect.width,(y-rect.top)/rect.height*(pure ? .928 : 1));
        })
      : undefined;
    const modalObserver = (mode === 'full'||!!element.closest?.('.wt-overlay')) && view.MutationObserver ? new view.MutationObserver(syncOcclusion) : undefined;
    if (modalObserver) {
      modalObserver.observe(doc.body, {childList: true});
      syncOcclusion();
    }
    const inView = view.IntersectionObserver ? new view.IntersectionObserver(([entry]) => {
      if (entry && outsideView === entry.isIntersecting) {
        outsideView = !entry.isIntersecting;
        syncPlayback();
      }
    }) : undefined;
    inView?.observe(element);

    let down: {x: number; y: number; id: number} | undefined;
    const point = (event: PointerEvent) => {
      if (!loaded || paused() || reduced() || pause.current) return;
      const rect = latestRegion.current ?? element.getBoundingClientRect();
      return mapSceneClick(event.target, event.clientX, event.clientY, rect, mode === 'preview' ? element.closest('.wt-aquarium-stage') : null);
    };
    const pointerDown = (e: PointerEvent) => {
      down = e.button === 0 && e.isPrimary !== false && point(e) ? {x: e.clientX, y: e.clientY, id: e.pointerId} : undefined;
    };
    const pointerUp = (e: PointerEvent) => {
      const prev = down;
      down = undefined;
      if (!prev || prev.id !== e.pointerId || Math.hypot(e.clientX - prev.x, e.clientY - prev.y) > 6) return;
      const p = point(e);
      if (!p) return;
      if (vivarium) vivarium.feed(p.x, p.y*(pure && latestRegion.current ? .928 : 1));
      else if(ocean) attractFish(ocean, p.x, p.y);
      if (petState.current&&!pure) sendCompanion(petState.current, p.x * width);
    };
    const cancel = () => { down = undefined; };
    const observer = view.ResizeObserver ? new view.ResizeObserver(resize) : undefined;
    observer?.observe(element);
    // Moving between monitors can change DPR while every CSS dimension stays the same.
    let screenDensity: MediaQueryList | undefined;
    function watchScreenDensity() {
      screenDensity?.removeEventListener?.('change', watchScreenDensity);
      screenDensity = view!.matchMedia?.('(resolution: ' + (view!.devicePixelRatio || 1) + 'dppx)');
      screenDensity?.addEventListener?.('change', watchScreenDensity);
      resize();
    }
    if (variant === 'pixel') watchScreenDensity();
    view.addEventListener('resize', resize);
    const freeze=()=>{suspended=true;syncPlayback();};
    const resume=()=>{suspended=false;resize();syncPlayback();};
    doc.addEventListener('visibilitychange', syncPlayback);
    doc.addEventListener('freeze',freeze);
    doc.addEventListener('resume',resume);
    view.addEventListener('pagehide',freeze);
    view.addEventListener('pageshow',resume);
    media?.addEventListener?.('change', onMotion);
    doc.addEventListener('pointerdown', pointerDown, true);
    doc.addEventListener('pointerup', pointerUp, true);
    doc.addEventListener('pointercancel', cancel, true);
    resize();

    const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new view.Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(Error('aquarium image unavailable'));
      const uri=spriteSource(src);
      if(typeof uri==='string')img.src=artUrl(uri);
      else void uri.then(value=>{if(disposed)reject(Error('Scene closed'));else img.src=value;},reject);
    });
    // Keep a reference to the decoded companion sheets while the scene is mounted.
    const companionSheets = variant === 'pixel' ? {pixel:{src:pixelCompanionSheet},kitten:{src:pixelKittenSheet}} : PET_ATLASES;
    const petAssets = Promise.all((replay||pure?[]:Object.entries(companionSheets)).map(async ([id, a]) => {
      const img = await load(a.src);
      if (!disposed) {
        pets.set(id, img);
        if (variant === 'pixel' && petState.current && loaded && !paused()) updatePet(petState.current);
      }
    })).catch(error => { if (!disposed) console.warn('[whale-trail] companion unavailable', error); });
    async function startIllustration() {
      if (disposed || painter) return;
      ocean ??= createOcean(preferences.selected,preferences.density);
      painter = createScenePainter(element!, {marine: MARINE_ATLASES, habitat: HABITAT_ART}, images);
      if (!painter) return;
      await Promise.allSettled([petAssets, ...Array.from(new Set(preferences.selected)).filter(id => MARINE_ATLASES[id]).map(async id => {
        const img = await load(MARINE_ATLASES[id]!.src);
        if (!disposed) images.marine.set(id, img);
      })]);
      if (!disposed) { loaded = true; syncPlayback(); }
    }
    function releaseTank(keepFrame=false) {
      tankCanvas?.removeEventListener(variant === 'pixel' ? 'contextlost' : 'webglcontextlost', fallback);
      vivarium?.dispose();
      vivarium = undefined;
      if (keepFrame && variant==='pixel' && tankCanvas?.style.visibility==='visible' && pane?.isConnected) {
        heldFrame.current?.remove();heldFrame.current=tankCanvas;
      } else tankCanvas?.remove();
      if (pane && !heldFrame.current) pane.hidden = true;
    }
    function fallback() {
      if (poster.current) {
        poster.current.src = HABITAT_ART;
        delete poster.current.dataset.vivariumDeep;
      }
      heldFrame.current?.remove();heldFrame.current=undefined;
      releaseTank();
      loaded = false;
      stop();
      void startIllustration();
    }
    if (sample && pane) {
      startFrame = view.requestAnimationFrame(() => {
        const factory = variant === 'pixel'
          ? import('../pixel/scene.ts').then(module => module.createPixelTank)
          : import('../vivarium/scene.ts').then(module => module.createVivarium);
        void factory.then(async createTank => {
          if (disposed) return;
          tankCanvas = doc.createElement('canvas');
          tankCanvas.style.cssText = 'position:absolute;inset:0;display:block;width:100%;height:100%;visibility:hidden';
          pane.prepend(tankCanvas);
          vivarium = createTank(tankCanvas, preferences.selected, preferences.density, render, equipped, {
            reef:()=>life.current.look,friends:()=>life.current.friends,
            get rarities(){return lookRef.current.rarities;},get abyss(){return memory||replay?0:lookRef.current.abyss;},
            lighting:preferences.timeOfDay ?? 'auto',get layout(){return liveTank.current.layout;}, get reducedMotion(){return reduced();}, revisit, replay:replay?.split(':')[0],
            get economical(){return clock.economical;},newYear:festival==='new-year',weather,isVisible:()=>!paused()&&!pause.current,
            onPass:recording&&!pure?(x:number)=>{
              const s=petState.current;
              if(s?.daily&&!s.daily.motion&&s.action==='idle'&&!reduced())cueDaily(s,'whale',x);
            }:undefined,
            onWeather:weather==='auto'&&recording?(kind:WeatherKind)=>note('weather:'+kind):undefined,
            onEncounter:(id:string)=>observe.current?.(id),
          });
          tankCanvas.addEventListener(variant === 'pixel' ? 'contextlost' : 'webglcontextlost', fallback);
          if (width > 1 && height > 1) vivarium.resize(width, height);
          const tank = vivarium;
          await tank.prepare();
          if (disposed || vivarium !== tank) return;
          loaded = true;
          syncPlayback();
        }).catch(error => {
          if (disposed) return;
          console.warn('[whale-trail] aquarium sample unavailable', variant, error);
          fallback();
        });
      });
    } else void startIllustration();

    // Still water must continue to follow the wall clock without a frame loop.
    const clockTimer=variant==='pixel'&&(!preferences.timeOfDay||preferences.timeOfDay==='auto'||weather==='auto'||festival==='countdown')
      ? view.setInterval(()=>{if(reduced()&&!pause.current)render();},festival==='countdown'?1000:60000) : undefined;
    return () => {
      viewer?.stop();
      if(clockTimer!==undefined)view.clearInterval(clockTimer);
      sync.current=undefined;
      doc.removeEventListener('visibilitychange',returnVisit);
      disposed = true;
      stop();
      observer?.disconnect();
      inView?.disconnect();
      modalObserver?.disconnect();
      detachComposer?.();
      screenDensity?.removeEventListener?.('change', watchScreenDensity);
      view.removeEventListener('resize', resize);
      doc.removeEventListener('visibilitychange', syncPlayback);
      doc.removeEventListener('freeze',freeze);
      doc.removeEventListener('resume',resume);
      view.removeEventListener('pagehide',freeze);
      view.removeEventListener('pageshow',resume);
      media?.removeEventListener?.('change', onMotion);
      doc.removeEventListener('pointerdown', pointerDown, true);
      doc.removeEventListener('pointerup', pointerUp, true);
      doc.removeEventListener('pointercancel', cancel, true);
      if (startFrame) view.cancelAnimationFrame(startFrame);
      releaseTank(true);
      painter?.dispose();
      pets.clear();
      petState.current = undefined;
    };
  }, [profile,timezone,weather,festival,feature,festivalPreview,recording,memory,pure,preferences.enabled, preferences.selected.join('\0'), equipped.join('\0'), preferences.density, preferences.speed, preferences.reducedMotion, preferences.timeOfDay, revisit, replay, mode, backgroundHost, variant]);

  if (!preferences.enabled || mode === 'composer') return null;
  const background = <div data-ocean-frame={pure?'panorama':'gallery'} style={{position:'absolute',left:0,right:0,top:0,height:pure?'107.76%':'100%',overflow:'hidden',pointerEvents:'none'}}>
    <img ref={poster} src={artUrl(backdrop)} data-vivarium-deep={variant === 'spatial' ? '' : undefined} alt="" aria-hidden="true" draggable={false} style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none',objectFit:variant==='pixel'?'cover':undefined,objectPosition:'50% 84%',imageRendering:variant === 'pixel' ? 'pixelated' : undefined}}/>
    <canvas ref={canvas} aria-hidden="true" data-aquarium-mode={mode} style={{position:'absolute',inset:0,width:'100%',height:'100%',display:'block',pointerEvents:'none'}}/>
    {sample && <div ref={glass} hidden data-vivarium-glass="" data-aquarium-view={variant} style={{position:'absolute',inset:0,pointerEvents:'none'}}>
      {variant === 'spatial' && <><div aria-hidden="true" style={{position:'absolute',inset:0,boxShadow:'inset 0 3px 12px #06283a52'}}/>
      <div aria-hidden="true" style={{position:'absolute',inset:'89% 0 0',borderTop:'3px solid #738f91',background:'linear-gradient(172deg,#55757e38,transparent 44%),repeating-linear-gradient(98deg,transparent 0 24.8%,#41677832 25%,transparent 25.2%),linear-gradient(#92abaf,#bdcdd0 32%,#a0b9c0 90%)',boxShadow:'0 -3px 8px #12374355,inset 0 3px 1px #d2e1db'}}/></>}
    </div>}
    {festival&&<canvas aria-hidden="true" data-whale-festival={festival} ref={mural} style={{position:'absolute',inset:0,width:'100%',height:'100%',imageRendering:'pixelated',pointerEvents:'none'}}/>}
  </div>;
  return <div data-whale-pure={pure?'true':undefined} className={className} data-panorama-scene="" data-whale-replay={replay} style={{position:'absolute',inset:0,pointerEvents:'none',overflow:'hidden'}}>
    {backgroundHost && region ? createPortal(
      <div data-whale-trail-backdrop="" aria-hidden="true" style={{position:'fixed',left:region.left,top:region.top,width:region.width,height:region.height,zIndex:-1,pointerEvents:'none',overflow:'hidden'}}>
        {background}
      </div>, backgroundHost) : background}
    {variant==='pixel'&&<ReefFrame equipped={equipped}/>}
    <Companion english={english} status={status} ref={pet} pixel={variant === 'pixel'} onReact={() => { if (petState.current&&!pause.current) {
      reactCompanion(petState.current);
      // In still mode there is no next tick to restore a pending approval.
      if(taskRef.current?.state==='approval')cueDaily(petState.current,'signal');
      if(recording)rememberObservation('life:react',profile);
      sync.current?.();
    } }}/>
    {task&&<button ref={target} type="button" data-agent-port={signal}
      title={status} aria-label={status} aria-live="polite"
      onPointerDown={e=>e.preventDefault()} onMouseDown={e=>e.preventDefault()}
      onClick={async()=>{if(!destination||!await navigate(liveTasks(),destination))showTasks(profile??'personal');}}
      style={{position:'absolute',background:'transparent',padding:0,margin:0,border:0,borderRadius:'30%',
        boxShadow:'none',width:0,height:0,pointerEvents:'auto',cursor:'pointer'}}/>}
  </div>;
}
