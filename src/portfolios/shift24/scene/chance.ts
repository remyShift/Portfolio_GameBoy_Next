/** Numbers that seem drawn at random, the same ones at each visit. */
export type Chance = (from: number, to: number) => number;

const MULTIPLIER = 16_807;
const MODULUS = 2_147_483_647;

export function createChance(seed: number): Chance {
  let drawn = seed;
  return (from, to) => {
    drawn = (drawn * MULTIPLIER) % MODULUS;
    return from + (drawn / MODULUS) * (to - from);
  };
}
