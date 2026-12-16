const KEYS_TO_GO_ON = /^(.|Enter|Escape|Tab|Backspace|Arrow\w+|Page\w+|Home|End)$/u;

export function canSkipWith(key: string): boolean {
  return KEYS_TO_GO_ON.test(key);
}
