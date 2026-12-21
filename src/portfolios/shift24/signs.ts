import type { ProjectId } from '@/content/facts';

/** Everything that the scene writes in Korean, for a speaker to read it in one place (ADR 0013). */
export const SIGNS = {
  convenienceStore: '편의점',
  openAllDay: '24시간',
  everyDay: '매일 24시간',
  lunchTray: '도시락',
  ramen: '라면',
  gimbap: '김밥',
  coffee: '커피',
  noSmoking: '금연',
  cafe: '카페',
  karaoke: '노래방',
  iceCream: '아이스크림',
  parking: '주차',
  forbidden: '금지',
  /** What a finger wrote in the fog of a fridge. */
  hello: '안녕!',
} as const;

/** What each project has become in the shop, on its packaging and in its story. */
export const KOREAN_KINDS: Record<ProjectId, string> = {
  kasten: SIGNS.lunchTray,
  'e-commerce': '마스크팩',
  kicksfolio: '컵라면',
  'drumn-learn': '캔 음료',
  enigma: '삼각김밥',
};
