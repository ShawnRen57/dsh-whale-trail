/** Portable, non-identifying growth stages. A look is decorative only. */
export const reefKinds=['coral','fleet','whale','glow','garden','returning'] as const;
export type ReefKind=typeof reefKinds[number];
export type ReefLook=Record<ReefKind,number>&{seed:number;flora:'fan'|'ribbon'|'bell'};
export interface ReefHistory {
  look:ReefLook;
  stats:Record<ReefKind,{value:number;first?:string;last?:string;next?:number}>;
  timeline:Array<{date:string;look:ReefLook;changed:ReefKind[]}>;
}

// Status checks need to signal changes, never transmit the underlying timeline.
export function reefStamp(look?:ReefLook){
  return look&&[...reefKinds.map(k=>look[k]),look.flora[0],look.seed.toString(36)].join('');
}
