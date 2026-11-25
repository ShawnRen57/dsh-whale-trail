import {createPortal} from 'react-dom';
import {useEffect, useRef} from 'react';
import type {AquariumMode, AquariumPreferences} from '../aquarium.ts';
import {createOcean, advanceOcean, attractFish} from '../panorama/model.ts';
import {createCompanion, advanceCompanion, sendCompanion, reactCompanion, type CompanionState} from '../panorama/companion.ts';
import {mapSceneClick} from '../panorama/interaction.ts';
import {createScenePainter, type SceneImages} from '../panorama/renderer.ts';
import {MARINE_ATLASES, PET_ATLASES, HABITAT_ART} from './panorama-art.ts';
import {Companion} from './Companion.tsx';
import type {SurfaceRegion} from './platform.tsx';

export interface AquariumProps {
  preferences: AquariumPreferences;
  mode: AquariumMode;
  className?: string;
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

export function Aquarium({preferences, mode, className, region, backgroundHost}: AquariumProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pet = useRef<HTMLButtonElement>(null);
  const petState = useRef<CompanionState>();
  const latestRegion = useRef(region);
  latestRegion.current = region;

  useEffect(() => {
    const element = canvas.current, button = pet.current;
    if (!element || !button || !preferences.enabled || mode === 'composer') return;
    const doc = element.ownerDocument, view = doc.defaultView;
    if (!view) return;

    const ocean = createOcean(preferences.selected, preferences.density);
    const images: SceneImages = {marine: new Map()};
    const painter = createScenePainter(element, {marine: MARINE_ATLASES, habitat: HABITAT_ART}, images);
    if (!painter) return;

    const updatePet = companionPainter(button);
    const media = view.matchMedia?.('(prefers-reduced-motion: reduce)');
    let systemReduced = media?.matches ?? false;
    const reduced = () => preferences.reducedMotion || systemReduced;
    let disposed = false, loaded = false, occluded = false, outsideView = false;
    let width = 0, height = 0, raf = 0, last: number | undefined;
    const paused = () => disposed || doc.hidden || occluded || outsideView;

    function render() {
      if (!loaded || paused()) return;
      painter!.draw(width, height, ocean, reduced());
      if (petState.current) updatePet(petState.current);
    }
    function tick(now: number) {
      raf = 0;
      if (paused() || reduced()) return;
      const elapsed = last === undefined ? 0 : Math.min(100, now - last);
      last = now;
      advanceOcean(ocean, elapsed * preferences.speed);
      if (petState.current) advanceCompanion(petState.current, elapsed, width, height);
      render();
      raf = view!.requestAnimationFrame(tick);
    }
    function stop() {
      if (raf) view!.cancelAnimationFrame(raf);
      raf = 0;
      last = undefined;
    }
    function syncPlayback() {
      stop();
      if (!loaded || paused()) return;
      render();
      if (!reduced()) raf = view!.requestAnimationFrame(tick);
    }
    function resize() {
      const rect = element!.getBoundingClientRect();
      const w = Math.max(1, Math.min(4096, rect.width));
      const h = Math.max(1, Math.min(2160, rect.height));
      const dpr = Math.min(1.25, view!.devicePixelRatio || 1);
      const pixelsW = Math.round(w * dpr), pixelsH = Math.round(h * dpr);
      if (width === w && height === h && element!.width === pixelsW && element!.height === pixelsH) return;
      width = w;
      height = h;
      if (element!.width !== pixelsW) element!.width = pixelsW;
      if (element!.height !== pixelsH) element!.height = pixelsH;
      if (!petState.current) petState.current = createCompanion(width, height);
      else advanceCompanion(petState.current, 0, width, height, reduced());
      render();
    }
    const onMotion = (event: MediaQueryListEvent) => {
      systemReduced = event.matches;
      if (petState.current && reduced()) {
        petState.current.action = 'idle';
        petState.current.frame = 0;
      }
      syncPlayback();
    };
    // The collection dialog is portaled directly into body. Freeze the scene behind its preview.
    const syncOcclusion = () => {
      const covered = !!doc.querySelector('.wt-overlay');
      if (covered !== occluded) {
        occluded = covered;
        syncPlayback();
      }
    };
    const modalObserver = backgroundHost && view.MutationObserver ? new view.MutationObserver(syncOcclusion) : undefined;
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
      if (!loaded || paused() || reduced()) return;
      const rect = latestRegion.current ?? element.getBoundingClientRect();
      return mapSceneClick(event.target, event.clientX, event.clientY, rect);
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
      attractFish(ocean, p.x, p.y);
      if (petState.current) sendCompanion(petState.current, p.x * width);
    };
    const cancel = () => { down = undefined; };
    const observer = view.ResizeObserver ? new view.ResizeObserver(resize) : undefined;
    observer?.observe(element);
    view.addEventListener('resize', resize);
    doc.addEventListener('visibilitychange', syncPlayback);
    media?.addEventListener?.('change', onMotion);
    doc.addEventListener('pointerdown', pointerDown, true);
    doc.addEventListener('pointerup', pointerUp, true);
    doc.addEventListener('pointercancel', cancel, true);
    resize();

    const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new view.Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(Error('aquarium image unavailable'));
      img.src = src;
    });
    // Keep a reference to the decoded companion sheets while the scene is mounted.
    const pets = new Map<string, HTMLImageElement>();
    void Promise.all([
      ...Array.from(new Set(preferences.selected)).filter(id => MARINE_ATLASES[id]).map(async id => {
        const img = await load(MARINE_ATLASES[id]!.src);
        if (!disposed) images.marine.set(id, img);
      }),
      ...Object.entries(PET_ATLASES).map(async ([id, a]) => {
        const img = await load(a.src);
        if (!disposed) pets.set(id, img);
      }),
    ]).then(() => {
      if (disposed) return;
      loaded = true;
      syncPlayback();
    }).catch(error => {
      if (!disposed) console.warn('[whale-trail] scene assets unavailable', error);
    });

    return () => {
      disposed = true;
      stop();
      observer?.disconnect();
      inView?.disconnect();
      modalObserver?.disconnect();
      view.removeEventListener('resize', resize);
      doc.removeEventListener('visibilitychange', syncPlayback);
      media?.removeEventListener?.('change', onMotion);
      doc.removeEventListener('pointerdown', pointerDown, true);
      doc.removeEventListener('pointerup', pointerUp, true);
      doc.removeEventListener('pointercancel', cancel, true);
      painter.dispose();
      pets.clear();
      petState.current = undefined;
    };
  }, [preferences.enabled, preferences.selected.join('\0'), preferences.density, preferences.speed, preferences.reducedMotion, mode, backgroundHost]);

  if (!preferences.enabled || mode === 'composer') return null;
  const background = <>
    <img src={HABITAT_ART} alt="" aria-hidden="true" draggable={false} style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}/>
    <canvas ref={canvas} aria-hidden="true" data-aquarium-mode={mode} style={{position:'absolute',inset:0,width:'100%',height:'100%',display:'block',pointerEvents:'none'}}/>
  </>;
  return <div className={className} data-panorama-scene="" style={{position:'absolute',inset:0,pointerEvents:'none',overflow:'hidden'}}>
    {backgroundHost && region ? createPortal(
      <div data-whale-trail-backdrop="" aria-hidden="true" style={{position:'fixed',left:region.left,top:region.top,width:region.width,height:region.height,zIndex:-1,pointerEvents:'none',overflow:'hidden'}}>
        {background}
      </div>, backgroundHost) : background}
    <Companion ref={pet} onReact={() => { if (petState.current) reactCompanion(petState.current); }}/>
  </div>;
}
