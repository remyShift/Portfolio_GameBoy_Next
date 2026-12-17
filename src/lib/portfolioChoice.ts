/**
 * The portfolios that the wheel can give. A new one is a name here, and its pages under `[locale]/<name>/`. The same name
 * is in its address.
 */
export const PORTFOLIOS = ['gameboy', 'door-to-door'] as const;

export type Portfolio = (typeof PORTFOLIOS)[number];

/** The one that answers when nothing is drawn: for a robot on the home page, or without JavaScript. */
export const FIRST_PORTFOLIO: Portfolio = 'gameboy';

/** Each one has the same chance, but for the one that the visitor has just had. `chance` goes from 0 up to 1. */
export function drawPortfolio(chance: number, left?: Portfolio): Portfolio {
  const others = PORTFOLIOS.filter((portfolio) => portfolio !== left);
  return others[Math.floor(chance * others.length)] ?? FIRST_PORTFOLIO;
}

export function portfolioNamed(name: string | null | undefined): Portfolio | undefined {
  return PORTFOLIOS.find((portfolio) => portfolio === name);
}
