/** Shared only as a small allow-list between the gallery and the desktop. */
export const coats=['ginger','tabby','calico','cow','black'] as const;
export const collars=['none','collar','bow','hat'] as const;
export const toys=['none','bed','box','yarn','wand'] as const;
export const motions=['stretch','hair','read','note','tea','sit','paint','watch','sunset','yawn','nap','whale','badge','fish','welcome','sleep','groom','catstretch','light','paw','brush','tease','chase','snuggle','together','gift','celebrate','signal'] as const;
export type Motion=typeof motions[number];
export interface DailyOptions {
  coat:typeof coats[number]; collar:typeof collars[number]; toy:typeof toys[number]; days:number;
}
export const dailyDefault:DailyOptions={coat:'ginger',collar:'none',toy:'none',days:0};
