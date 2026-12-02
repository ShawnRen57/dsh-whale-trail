import exhibits from './marine-fish.json' with {type:'json'};

export const marineFish = exhibits;
export const marineFishByKind = new Map(marineFish.map(fish => [fish.kind, fish]));
export const isSchoolExhibit = (kind: string) => kind === 'baitball' || kind === 'rayschool';

export function additionalRewards(chapterId: string): string[] {
  return marineFish.filter(fish => fish.chapter === chapterId).map(fish => fish.kind);
}
