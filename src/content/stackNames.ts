import type { Stack } from './facts';

const STACK_NAMES: Record<Stack, string> = {
  css: 'CSS',
  html: 'HTML',
  js: 'JS',
  lua: 'Lua',
  next: 'Next.js',
  rails: 'Rails',
  react: 'React',
  'react-native': 'React Native',
  sql: 'SQL',
  supabase: 'Supabase',
  ts: 'TypeScript',
};

/** What a project is made of, on one line. */
export function nameStacks(stacks: readonly Stack[]): string {
  return stacks.map((stack) => STACK_NAMES[stack]).join(', ');
}
