import {drawFleet,fleetSide,steer} from './port-art.ts';
import type {PortSignal} from '../port.ts';
import {contact,spill} from './light-ink.ts';
import {catAdornment,kittenCoat} from './cat-coat.ts';
import {behindKeeper,beforeKeeper,keeperPose} from './keeper-scenes.ts';
import {wearGift} from './keeper-gifts.ts';
import type {Accessory} from '../partner.ts';
import {isPersonaOutfit} from '../partner-catalog.ts';
import {paintPersona} from './persona-art.ts';
import personaSheet from '../client/art/keepers.webp';
import sheet from './art/gallery-companion.webp';
import kittenSheet from './art/keeper-kitten.webp';
import {embraceFrame} from '../panorama/kitten.ts';
import {kittenPainter} from './kitten-art.ts';
import type {CompanionState} from '../panorama/companion.ts';

export {sheet as pixelCompanionSheet, kittenSheet as pixelKittenSheet, personaSheet as pixelPersonaSheet};

const rows = {idle:0,walk:1,run:2,react:3} as const;
/** The sheet has four rows of registered poses. The idle blink is brief enough to read as a blink. */
function frameOf(s: CompanionState) {
  if (s.action === 'idle') {
    const t = s.actionMs % 4600;
    if (t >= 3280 && t < 3390) return 2;
    if (t >= 3210 && t < 3460) return 1;
    return t >= 1300 && t < 2450 ? 3 : 0;
  }
  if (s.action === 'react') {
    const t = s.actionMs;
    // Hand rises from the cuff to the wave apex, folds back in, then settles in a smile.
    if (t < 125) return 0;
    if (t < 280 || (t >= 700 && t < 840)) return 1;
    return t < 700 ? 2 : 3;
  }
  if(s.stride!==undefined){
    const step=Math.floor(s.stride);
    return Math.abs(s.vx)<s.height*.28?(step&2):step;
  }
  return Math.floor(s.actionMs * (s.action === 'run' ? .009 : .0064)) % 4;
}

// The HD rows each contain four hand-registered 320px source drawings. The last 320px
// of the same sheet contains the sixteen optically reduced cells, arranged eight per row.
const tileSize = 320;
const standingHeight = 270;
const ground = 302.5;
const shadowUnits = 128;
const shadowGround = 121;

/** The pane and the keeper both use nearest-neighbour sampling on the physical pixel lattice.
 * Moving her button only translates the previous bitmap; only a changed pose redraws it. */
export function pixelCompanionPainter(button: HTMLButtonElement, getSheet: () => HTMLImageElement | undefined, getKitten:()=>HTMLImageElement|undefined=()=>undefined, getPersona:()=>HTMLImageElement|undefined=()=>undefined) {
  const paintCat=kittenPainter(button,getKitten);
  const visual = button.firstElementChild as HTMLCanvasElement;
  const ctx = visual.getContext('2d');
  const view = button.ownerDocument.defaultView;
  let lastSize = -1, lastDpr = -1, lastTile = -1, lastFacing = 0, lastTransform = '';
  let lastSheet: HTMLImageElement | undefined;
  let lastGift:string|undefined,lastDaily='',lastHold:number|undefined;
  let lastVoyage='',embarked=0;
  return (s: CompanionState,gift?:Accessory,period?:string,signal?:PortSignal,still=false) => {
    const dpr = Math.max(1,view?.devicePixelRatio || 1);
    const size = Math.max(1, Math.round(s.height * tileSize / standingHeight * dpr));
    const hitWidth = Math.round(s.height * .55 * dpr), hitHeight = Math.round(s.height * dpr);
    const changedSize = size !== lastSize || dpr !== lastDpr;
    if (changedSize) {
      button.style.width = hitWidth / dpr + 'px';
      button.style.height = hitHeight / dpr + 'px';
      visual.width = visual.height = size;
      visual.style.width = visual.style.height = size / dpr + 'px';
      visual.style.left = Math.round((hitWidth - size) * .5) / dpr + 'px';
      visual.style.top = (hitHeight - Math.round(ground * size / tileSize)) / dpr + 'px';
      lastSize = size;
      lastDpr = dpr;
    }
    const companionArt=getKitten();
    const sailing=signal&&signal.state!=='idle';
    const side=sailing?fleetSide(s.x,s.width,s.height,(s.action==='walk'||s.action==='run')&&s.facing<0):undefined;
    const voyage=sailing?signal.state+':'+signal.since:'';
    if(voyage!==lastVoyage){
      lastVoyage=voyage;
      embarked=s.clock-(signal?.since?Math.max(0,Date.now()-signal.since):0);
    }
    // Reuse the stage clock. Idle and reduced motion incur no animation work.
    const elapsed=sailing&&!still?Math.max(0,Math.floor((s.clock-embarked)/100))*100:0;
    const waiting=signal?.state==='approval';
    const held=s.kitten && companionArt && (s.action==='idle'||s.action==='react') ? embraceFrame(s.kitten,s.daily?.motion==='nap'||s.daily?.motion==='together') : undefined;
    let d=s.daily;
    if(sailing&&d&&s.action==='idle'&&(waiting||held===undefined)){
      // Hold the flag continuously between two eight-second pose cycles.
      if(waiting)d={...d,motion:'signal',length:8000,elapsed,still};
      else if(!d.motion&&signal.state==='done'&&(still||elapsed<2350)){
        d={...d,motion:'welcome',length:2350,elapsed,still,side:side==='right'?-1:1};
      }
    }
    const helm=signal?.state==='working'&&!d?.motion&&s.action==='idle'&&held===undefined;
    const daily=d&&s.action==='idle'?keeperPose(d,frameOf(s)):undefined;
    if(daily&&held!==undefined&&d?.motion==='snuggle'&&gift==='winter'){
      daily.seated=true;
    }
    const hold=held??(companionArt?daily?.open:undefined);
    const frame=hold??daily?.frame??frameOf(s), row=hold===undefined?(daily?.row??rows[s.action]):0, tile=row*4+frame;
    const facing = held!==undefined && s.kitten ? s.kitten.side : waiting&&daily ? (side==='right'?-1:1) : s.action === 'walk' || s.action === 'run' ? s.facing : daily?.side??1;
    const persona=gift&&isPersonaOutfit(gift)?gift:undefined;
    const atlas=persona?getPersona():undefined;
    const sheet=atlas??(hold===undefined?getSheet():companionArt);
    const catSolo=d?.motion&&['sleep','groom','catstretch','light','paw','chase'].includes(d.motion);
    const beat=catSolo?0:daily?.step;
    const baseKey=d?[period,d.coat,d.collar,d.motion,beat,d.days>=180,d.days>=365].join('.'):(period??'');
    const key=sailing?[baseKey,voyage,signal.count,side,elapsed,still].join(':'):baseKey;
    if (changedSize || tile !== lastTile || facing !== lastFacing || lastSheet !== sheet || lastHold!==hold || lastGift!==gift || lastDaily!==key) {
      if (ctx && sheet) {
        ctx.clearRect(0, 0, size, size);
        // Shadow stays on the dry floor, even when the airborne running pose lifts both boots.
        const suspended = s.action === 'run' && (frame === 1 || frame === 3);
        const span = suspended ? 15 : 21, centre = 67;
        const p = (n: number) => Math.round(n * size / shadowUnits);
        contact(ctx,p(centre),p(shadowGround),p(2*span),size/112,suspended?.23:.43,'tile');
        ctx.imageSmoothingEnabled = false;
        ctx.save();
        if (facing < 0) { ctx.translate(size, 0); ctx.scale(-1, 1); }
        const compact = hold===undefined && size <= 188;
        const sourceSize = compact ? tileSize/2 : tileSize;
        const sourceX = (compact ? tile%8 : frame) * sourceSize;
        const sourceY = compact ? tileSize*4+Math.floor(tile/8)*sourceSize : row*tileSize;
        if(daily&&d){
          ctx.save();ctx.globalAlpha=daily.show;
          behindKeeper(ctx,d,size,daily);
          ctx.restore();
          if(!atlas){
            if(daily.offset)ctx.translate(0,Math.round(size*daily.offset/320));
            if(daily.lean){
              // Rotate the actor, garment and any held prop as a unit around
              // the supporting boot. Furniture stays in world coordinates.
              const x=Math.round(size*.51),y=Math.round(size*ground/tileSize);
              ctx.translate(x,y);ctx.rotate(daily.lean);ctx.translate(-x,-y);
            }
            if(daily.seated){
              // A gentle change of posture about the point of contact. Both boots
              // and the entire silhouette remain visible on the same baseline.
              const settle=.05*daily.show;
              ctx.translate(0,Math.round(size*settle*.94));ctx.scale(1,1-settle);
            }
          }
        }
        const dressed=hold===1||hold===2;
        if(persona&&atlas){
          const gesture=hold===undefined?getSheet():dressed&&companionArt?kittenCoat(companionArt,d?.coat,button.ownerDocument):companionArt;
          paintPersona(ctx,size,atlas,persona,row,frame,hold,gesture,d,daily,helm);
        }else{
          const source=dressed?kittenCoat(sheet,d?.coat,button.ownerDocument):sheet;
          ctx.drawImage(source, sourceX, sourceY, sourceSize, sourceSize, 0, 0, size, size);
          if(gift&&!isPersonaOutfit(gift))wearGift(ctx,gift,size,row,frame,hold!==undefined,!d||d.collar==='none');
          if(dressed&&d)catAdornment(ctx,d.collar,size,frame,true);
        }
        if(helm&&persona!=='mbti-estp')steer(ctx,size,elapsed,!!atlas);
        if(daily&&d){
          ctx.globalAlpha=daily.show;
          beforeKeeper(ctx,d,size,daily,!!atlas||waiting&&held!==undefined);
        }
        ctx.restore();
        spill(ctx,size,size,period);
        if(sailing&&side)drawFleet(ctx,size,signal,side,elapsed,still);
      }
      if(side!==button.dataset.signalSide){
        if(side)button.dataset.signalSide=side;
        else delete button.dataset.signalSide;
      }
      button.dataset.action = s.action;
      button.dataset.keeperPose = helm?'helm':hold===undefined?s.action:(['invite','cradle','stroke','release'][hold]??s.action);
      button.dataset.frame = String(frame);
      if(daily&&d?.motion){
        button.dataset.keeperPose=d.motion;
        button.dataset.frame=frame+'/'+beat;
      }
      lastDaily=key;
      lastTile = tile;
      lastFacing = facing;
      lastSheet = sheet;lastGift=gift;lastHold=hold;
    }
    const x = (Math.round(s.x*dpr) - Math.round(hitWidth*.5)) / dpr;
    const y = (Math.round(s.footY*dpr) - hitHeight) / dpr;
    const transform = 'translate3d('+x+'px,'+y+'px,0)';
    if (lastTransform !== transform) {
      button.style.transform = transform;
      lastTransform = transform;
    }
    paintCat(s,gift,period);
  };
}
