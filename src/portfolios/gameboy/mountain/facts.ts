import type { CareerStep } from './trail';

/** A year and a month, as in 2026-05. */
type Month = `${number}-${number}`;

export interface Period {
  from: Month;
  /** The same month when there is none. */
  until?: Month | 'now';
}

/** The only place where this date is written. */
export const AVAILABLE_FROM = '2027-01-01';
export const EMAIL_ADDRESS = 'contact@remy-shift.dev';
export const TALK_VIDEO_URL = 'https://youtu.be/ByUHoqpBp6Q';

export const CAREER: Record<CareerStep, Period> = {
  talk: { from: '2026-05' },
  'e-commerce': { from: '2025-10', until: 'now' },
  spash: { from: '2025-01', until: '2025-06' },
  'le-wagon': { from: '2024-10', until: '2024-12' },
  ada: { from: '2023-10', until: '2024-02' },
  'second-piscine': { from: '2023-08' },
  'first-piscine': { from: '2022-09' },
  maximo: { from: '2020-09' },
};
