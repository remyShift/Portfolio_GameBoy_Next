/**
 * Every portfolio that has an address. A new one is a name here, and its pages under `[locale]/<name>/`. The same name is
 * in its address.
 */
export const PORTFOLIOS = ['gameboy', 'door-to-door', 'sneakers', 'shift24'] as const;

export type Portfolio = (typeof PORTFOLIOS)[number];

/** Those that the wheel can give. A portfolio comes here once it is built, with all that the wheel knows of it (ADR 0011). */
export const ON_THE_WHEEL = ['gameboy', 'door-to-door', 'sneakers', 'shift24'] as const satisfies readonly Portfolio[];

export type PortfolioOnTheWheel = (typeof ON_THE_WHEEL)[number];

/** The one that answers when nothing is drawn: for a robot on the home page, or without JavaScript. */
export const FIRST_PORTFOLIO: PortfolioOnTheWheel = 'gameboy';

/** Each one has the same chance, but for the one that the visitor has just had. `chance` goes from 0 up to 1. */
export function drawPortfolio(chance: number, left?: Portfolio): PortfolioOnTheWheel {
  const others = ON_THE_WHEEL.filter((portfolio) => portfolio !== left);
  return others[Math.floor(chance * others.length)] ?? FIRST_PORTFOLIO;
}

export function portfolioNamed(name: string | null | undefined): Portfolio | undefined {
  return PORTFOLIOS.find((portfolio) => portfolio === name);
}
