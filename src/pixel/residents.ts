import {formPose,paintForm} from './rare-art.ts';
import {spriteSource} from '../client/sheets.ts';
import {finishSheet,reefInk} from './inks.ts';
import {ALBUM_KINDS} from './art/album-index.ts';
import {marineFish} from '../marine-fish.ts';
import {expeditionCells, expeditionClips, expeditionPages} from './art/expedition-poses.ts';
import {bytesPerPose, clips as originalClips, indexPages, packedCells, posePages} from './art/poses.ts';

export type ExhibitKind = string;
export type ResidentKind = ExhibitKind | 'jelly' | 'sardine';
export const residentKinds = [...ALBUM_KINDS,...marineFish.map(fish => fish.kind)];
const firstExpeditionPose = Math.max(...Object.values(originalClips).map(([start,frames,angles]) => start+frames*angles));
const clips:typeof originalClips = {...originalClips};
for (const [kind,[start,frames,angles,w,h]] of Object.entries(expeditionClips)) {
  clips[kind] = [firstExpeditionPose+start,frames,angles,w,h];
}

const tau = 2 * Math.PI;
const indexedPage = 128;
let atlasCells: DataView | undefined;

function binaryBytes(encoded: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(encoded), char => char.charCodeAt(0));
}

function cells(): DataView {
  if (!atlasCells) {
    const original=binaryBytes(packedCells), added=binaryBytes(expeditionCells);
    const joined=new Uint8Array(original.length+added.length);
    joined.set(original);joined.set(added,original.length);
    atlasCells=new DataView(joined.buffer);
  }
  return atlasCells;
}

function exhibit(kind: ResidentKind): ExhibitKind {
  if (kind === 'jelly') return 'jellyfish';
  if (kind === 'sardine') return 'sardines';
  return kind;
}

/** Resting silhouette height divided by width; used to place seabed objects by their base. */
export function getResidentAspect(kind: ResidentKind): number {
  const clip = clips[exhibit(kind)];
  return clip ? clip[4] / clip[3] : 1;
}

interface PoseCanvas {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  data: ImageData;
  rgba: Uint32Array;
  pose: number;
}

interface IndexedResident {
  indices: Uint8Array;
  palette: Uint32Array;
  lit: Uint32Array;
  shade: Uint32Array;
  slots: PoseCanvas[];
  next: number;
}

/** Each RGB triplet carries three consecutive palette indices. The temporary WebP decoder
 * surface can be dropped after this single pass; all subsequent lookups are byte reads. */
function unpack(doc: Document, image: HTMLImageElement, length: number): Uint8Array {
  const surface = doc.createElement('canvas');
  surface.width = image.naturalWidth;
  surface.height = image.naturalHeight;
  const context = surface.getContext('2d', {willReadFrequently: true})!;
  context.drawImage(image, 0, 0);
  const rgba = context.getImageData(0, 0, surface.width, surface.height).data;
  const indices = new Uint8Array(length);
  const triplets = length - length % 3;
  let source = 0, index = 0;
  while (index < triplets) {
    indices[index++] = rgba[source++];
    indices[index++] = rgba[source++];
    indices[index++] = rgba[source++];
    source++;
  }
  while (index < length) indices[index++] = rgba[source++];
  surface.width = surface.height = 0;
  return indices;
}

/** Selected residents retain one byte per texel. Two recyclable canvases per visible species
 * also cover two independently animated members of the same school without cache churn. */
export function createResidents(doc: Document, selected: readonly ResidentKind[] = residentKinds) {
  const table = cells();
  const pages = new Map<number, HTMLCanvasElement>();
  const indexed = new Map<number, IndexedResident>();
  const loading = new Set<HTMLImageElement>();
  const required = new Set<number>();
  for (const kind of new Set(selected)) {
    const clip = clips[exhibit(kind)];
    if (!clip) continue;
    const [start, frames, angles] = clip;
    for (let pose = start; pose < start + frames * angles; pose++) {
      required.add(table.getUint8(pose * bytesPerPose + 12));
    }
  }

  let ready: Promise<void> | undefined;
  let disposed = false;
  async function load(index: number) {
    const image = doc.createElement('img');
    const source = indexPages[index - indexedPage];
    loading.add(image);
    try {
      const src=spriteSource(source ? source.src : index >= 32 ? expeditionPages[index-32] : posePages[index]);
      const uri=typeof src==='string'?src:await src;
      if(disposed)return;
      image.src=uri;
      await image.decode();
      if (disposed) return;
      if (source) {
        const colours=new Uint32Array(binaryBytes(source.palette).buffer);
        indexed.set(index, {
          indices: unpack(doc, image, source.length),
          palette:colours.map(c=>reefInk(c)),
          lit:colours.map(c=>reefInk(c,1)),
          shade:colours.map(c=>reefInk(c,2)),
          slots: [], next: 0,
        });
      } else {
        const surface=doc.createElement('canvas');
        surface.width=image.naturalWidth;
        surface.height=image.naturalHeight;
        const ctx=surface.getContext('2d')!;
        ctx.drawImage(image,0,0);
        finishSheet(ctx,surface.width,surface.height);
        pages.set(index,surface);
      }
    } finally {
      loading.delete(image);
      image.removeAttribute('src');
    }
  }

  function prepare(): Promise<void> {
    if (disposed) return Promise.resolve();
    if (!ready) {
      // Keep only two transient native decoder surfaces in flight, even in the full exhibit.
      const queue = Array.from(required);
      let cursor = 0;
      async function worker() {
        while (!disposed && cursor < queue.length) await load(queue[cursor++]);
      }
      ready = Promise.all([worker(), worker()]).then(() => {}, error => {
        if (!disposed) throw error;
      });
    }
    return ready;
  }

  function paintedPose(resident: IndexedResident, page: number, pos: number, offset: number, w: number, h: number) {
    for (const slot of resident.slots) if (slot.pose === pos) return slot.canvas;
    const size = indexPages[page - indexedPage];
    let slot: PoseCanvas;
    if (resident.slots.length < 2) {
      const canvas = doc.createElement('canvas');
      canvas.dataset.pixelResident = size.kind;
      canvas.width = size.maxW;
      canvas.height = size.maxH;
      const context = canvas.getContext('2d')!;
      const data = context.createImageData(canvas.width, canvas.height);
      slot = {canvas, context, data, rgba: new Uint32Array(data.data.buffer), pose: -1};
      resident.slots.push(slot);
    } else {
      slot = resident.slots[resident.next];
      resident.next ^= 1;
    }
    const {indices,palette,lit,shade}=resident;
    const output = slot.rgba;
    for (let y = 0; y < h; y++) {
      const row = y * size.maxW;
      for(let x=0;x<w;x++,offset++){
        const ink=indices[offset];
        output[row+x]=ink===0?0:y===0||!indices[offset-w]?lit[ink]:
          y+1===h||!indices[offset+w]?shade[ink]:palette[ink];
      }
    }
    slot.context.putImageData(slot.data, 0, 0, 0, 0, w, h);
    slot.pose = pos;
    return slot.canvas;
  }

  return {
    prepare,
    draw(ctx: CanvasRenderingContext2D, kind: ResidentKind, x: number, y: number, width: number, phase: number, facing: number, tilt: number, reducedGrid = false, rarityTime?:number) {
      if (disposed || width <= 0 || !Number.isFinite(width + phase + x + y + facing + tilt)) return;
      if(rarityTime!==undefined){
        const [lift,pitch,beat]=formPose(exhibit(kind),rarityTime,phase);
        y+=width*lift;
        tilt+=pitch*facing;
        phase+=beat;
      }
      const [start, count, angles, sideWidth] = clips[exhibit(kind)];
      const yaw = Math.asin(Math.min(1, Math.abs(facing))) * 2 / Math.PI * (angles - 1);
      const angle = Math.round(yaw);
      const tick = Math.round(phase / tau * count);
      const frame = ((tick % count) + count) % count;
      const pos = (start + angle * count + frame) * bytesPerPose;
      const page = table.getUint8(pos + 12);
      let sx = table.getUint16(pos, true);
      let sy = table.getUint16(pos + 2, true);
      const w = table.getUint16(pos + 4, true);
      const h = table.getUint16(pos + 6, true);
      const ox = table.getInt16(pos + 8, true);
      const oy = table.getInt16(pos + 10, true);
      let image: HTMLImageElement | HTMLCanvasElement | undefined;
      if (page >= indexedPage) {
        const resident = indexed.get(page);
        if (!resident) return;
        image = paintedPose(resident, page, pos, sx + sy * 65536, w, h);
        sx = sy = 0;
      } else {
        image = pages.get(page);
        if (!image) return;
      }
      const scale = width / sideWidth;
      let scaleX = scale;
      if (yaw !== angle) {
        // The painted directions are discrete, but the projected girth changes continually.
        // Interpolate the silhouette width between neighbouring drawings of this beat.
        const adjacent = angle + Math.sign(yaw - angle);
        const otherWidth = table.getUint16((start + adjacent * count + frame) * bytesPerPose + 4, true);
        scaleX *= 1 + Math.abs(yaw - angle) * (otherWidth / w - 1);
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      ctx.scale(angle > 0 && facing < 0 ? -scaleX : scaleX, scale);
      // Integrate fine stippling before reduction to the replay grid. The final display
      // remains nearest-neighbour, so the enlarged blocks do not blur at the edges.
      ctx.imageSmoothingEnabled = reducedGrid;
      ctx.drawImage(image, sx, sy, w, h, ox, oy, w, h);
      if(rarityTime!==undefined&&Math.abs(facing)>.38){
        ctx.globalAlpha*=Math.min(1,(Math.abs(facing)-.38)*2.35);
        ctx.scale(sideWidth/184,sideWidth/184);
        paintForm(ctx,exhibit(kind),rarityTime,phase,ox*184/sideWidth,oy*184/sideWidth,w*184/sideWidth,h*184/sideWidth);
      }
      ctx.restore();
    },
    dispose() {
      disposed = true;
      for (const image of loading) image.removeAttribute('src');
      for (const image of pages.values()) image.width=image.height=0;
      for (const resident of indexed.values()) {
        for (const slot of resident.slots) slot.canvas.width = slot.canvas.height = 0;
      }
      pages.clear();
      indexed.clear();
    },
  };
}
