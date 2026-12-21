/** A year and a month, as in 2026-05. */
type Month = `${number}-${number}`;

export interface Period {
  from: Month;
  /** The same month when there is none. */
  until?: Month;
}

/** The only place where this date is written. */
export const AVAILABLE_FROM = '2027-01-01';
export const EMAIL_ADDRESS = 'contact@remy-shift.dev';
export const TALK_VIDEO_URL = 'https://youtu.be/ByUHoqpBp6Q';
/** KicksFolio on the App Store, as a phone shows it, 560 pixels wide. Its path from `public/`. */
export const KICKSFOLIO_SCREENSHOT = '/assets/img/projects/kicksfolio-app-store.jpg';

export const CAREER = {
  // Kasten and KicksFolio stand at the month they came out.
  kasten: { from: '2026-12' },
  talk: { from: '2026-05' },
  'e-commerce': { from: '2025-09', until: '2026-12' },
  kicksfolio: { from: '2025-09' },
  spash: { from: '2025-01', until: '2025-06' },
  'le-wagon': { from: '2024-10', until: '2024-12' },
  ada: { from: '2023-10', until: '2024-02' },
  'second-piscine': { from: '2023-08' },
  'first-piscine': { from: '2022-09' },
  maximo: { from: '2020-09' },
} satisfies Record<string, Period>;

export type Stack =
  'css' | 'html' | 'js' | 'lua' | 'next' | 'rails' | 'react' | 'react-native' | 'sql' | 'supabase' | 'ts';

export type ProjectId = 'e-commerce' | 'kasten' | 'kicksfolio' | 'drumn-learn' | 'enigma';

interface ProjectFacts {
  stacks: readonly Stack[];
  link?: string;
  /** Its path from `public/`. */
  image?: `/assets/img/${string}`;
  /** Without sound. Its poster is what shows before it plays. */
  video?: { file: `/assets/video/${string}`; poster: `/assets/video/${string}` };
}

export const PROJECTS: Record<ProjectId, ProjectFacts> = {
  'e-commerce': {
    stacks: ['react', 'next', 'ts'],
    link: 'https://olislab.com/',
    image: '/assets/img/projects/olislab.webp',
  },
  kasten: {
    stacks: ['next', 'react', 'ts'],
    link: 'https://github.com/remyShift/kasten',
    image: '/assets/img/projects/kasten.webp',
    video: { file: '/assets/video/kasten-demo.mp4', poster: '/assets/video/kasten-demo.webp' },
  },
  // Why: KicksFolio has no link, its domain no longer exists and its repository is private.
  kicksfolio: { stacks: ['react-native', 'supabase'], image: '/assets/img/projects/kicksfolio.png' },
  'drumn-learn': {
    stacks: ['html', 'css', 'js', 'rails', 'sql'],
    link: 'https://github.com/remyShift/LW-Drum-n-Learn',
    image: '/assets/img/projects/LW/drumnlearn.webp',
  },
  enigma: {
    stacks: ['lua'],
    link: 'https://remyshift.github.io/ADA-Pico-8/',
    image: '/assets/img/projects/ADA/enigma.p8.webp',
  },
};
