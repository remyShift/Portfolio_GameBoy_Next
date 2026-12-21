import { describe, expect, it } from 'vitest';
import type { PortfolioOnTheWheel } from '@/lib/portfolioChoice';
import { canChangeLanguage, createDraw, type Draw, SEATS } from './draw';
import { seatAt } from './seats';
import { LONGEST_SPIN, PRESS, SHORTEST_SPIN } from './spin';
import { ENTRY_SECONDS, type Stage } from './stages';
import { ARRIVAL } from './turning';

const THROW = { speed: 2.5, isThrown: true };
const THROW_BACK = { ...THROW, speed: -2.5 };

describe('the seats of the wheel', () => {
  it('seats each portfolio twice, in turn, around six seats', () => {
    expect(SEATS).toEqual(['gameboy', 'door-to-door', 'sneakers', 'gameboy', 'door-to-door', 'sneakers']);
  });
});

describe('the arrival of the wheel', () => {
  it('does not wait for the wheel until the page knows that it can come', () => {
    const draw = newDraw();

    draw.show();

    expect(draw.stage.get()).toBe('arriving');
  });

  it('cannot be launched before it is there', () => {
    const draw = newDraw();
    draw.awaitWheel();

    draw.launch(PRESS);
    letPass(10, draw);

    expect(draw.stage.get()).toBe('waiting');
  });

  it('gives up on a wheel that does not come', () => {
    const draw = newDraw();
    draw.awaitWheel();

    draw.giveUp();

    expect(draw.stage.get()).toBe('over');
  });

  it('never gives up on a wheel that is there', () => {
    const draw = drawAt('still');

    draw.giveUp();

    expect(draw.stage.get()).toBe('still');
  });

  it('comes in turning, and rests with the seat at the top that it started with', () => {
    const draw = drawAt('waiting');

    draw.show();
    letPass(ARRIVAL.seconds / 2, draw);
    const turnedHalfway = draw.turned();
    letPass(ARRIVAL.seconds / 2, draw);

    expect(turnedHalfway).toBeLessThan(0);
    expect(draw.turned()).toBeCloseTo(0);
  });

  it('stops under a hand that takes it while it comes in, even a still one', () => {
    const draw = drawAt('waiting');
    draw.show();
    letPass(0.2, draw);
    const turnedWhenTaken = draw.turned();

    draw.hold();
    letPass(ARRIVAL.seconds, draw);

    expect(draw.turned()).toBeCloseTo(turnedWhenTaken);
  });

  it('can be taken by a hand while it comes in', () => {
    const draw = drawAt('waiting');
    draw.show();
    letPass(0.2, draw);
    const turnedWhenTaken = draw.turned();

    draw.hold();
    draw.turnBy(0.1);
    letPass(ARRIVAL.seconds, draw);

    expect(draw.turned()).toBeCloseTo(turnedWhenTaken + 0.1);
  });

  it('keeps still for as long as the visitor does nothing', () => {
    const draw = drawAt('still');

    letPass(120, draw);

    expect(draw.stage.get()).toBe('still');
    expect(draw.turned()).toBe(0);
  });
});

describe('the spin', () => {
  it('gives the portfolio that is loaded under the wheel the first time', () => {
    const draw = drawAt('still', { loaded: 'door-to-door' });

    draw.launch(PRESS);
    letPass(LONGEST_SPIN + 0.1, draw);

    expect(draw.stage.get()).toBe('stopped');
    expect(draw.portfolio.get()).toBe('door-to-door');
    expect(portfolioAtTheTop(draw)).toBe('door-to-door');
  });

  it('follows the hand, then goes its way', () => {
    const draw = drawAt('still');

    draw.turnBy(-0.1);
    expect(draw.turned()).toBeCloseTo(-0.1);

    draw.launch(THROW_BACK);
    letPass(0.5, draw);
    expect(draw.turned()).toBeLessThan(-0.5);
  });

  it('gives the same portfolio whichever way it is launched, and however hard', () => {
    const results = [THROW, THROW_BACK].map((launch) => {
      const draw = drawAt('still');
      draw.turnBy(0.1 * Math.sign(launch.speed));
      draw.launch(launch);
      letPass(LONGEST_SPIN + 0.1, draw);
      return portfolioAtTheTop(draw);
    });

    expect(results).toEqual(['gameboy', 'gameboy']);
  });

  it('is over in time, even after the wildest throw', () => {
    const draw = drawAt('still', { chance: () => 0.999 });

    draw.launch({ speed: 50, isThrown: true });
    letPass(SHORTEST_SPIN - 0.1, draw);
    expect(draw.stage.get()).toBe('spinning');
    expect(draw.secondsLeft()).toBeLessThan(LONGEST_SPIN - SHORTEST_SPIN + 0.2);

    letPass(LONGEST_SPIN - SHORTEST_SPIN + 0.1, draw);
    expect(draw.stage.get()).toBe('stopped');
  });

  it('cannot be launched again, nor held, before it has stopped', () => {
    const draw = drawAt('spinning');
    const turned = draw.turned();

    draw.turnBy(0.3);
    draw.launch(THROW_BACK);

    expect(draw.turned()).toBe(turned);
    expect(draw.portfolio.get()).toBe('gameboy');
  });

  it('does not jump ahead when the page froze for a moment', () => {
    const draw = drawAt('spinning');

    draw.advance(3);

    expect(draw.stage.get()).toBe('spinning');
    expect(draw.seconds()).toBeLessThan(0.2);
  });
});

describe('a hand that does not throw the wheel', () => {
  it('holds it until it lets go', () => {
    const draw = drawAt('still');

    draw.hold();
    expect(draw.isHeld.get()).toBe(true);

    draw.putDown();
    expect(draw.isHeld.get()).toBe(false);
  });

  it('no longer holds it once it is launched', () => {
    const draw = drawAt('still');
    draw.hold();

    draw.launch(THROW);

    expect(draw.isHeld.get()).toBe(false);
  });

  it.each(['waiting', 'spinning', 'choosing'] as const)('cannot hold it while the wheel is %s', (stage) => {
    const draw = drawAt(stage);

    draw.hold();

    expect(draw.isHeld.get()).toBe(false);
  });

  it('draws nothing, and lets it rest on the nearest seat', () => {
    const draw = drawAt('still');
    draw.hold();
    draw.turnBy(0.9 / SEATS.length);

    draw.putDown();
    letPass(1, draw);

    expect(draw.stage.get()).toBe('still');
    expect(draw.turned()).toBeCloseTo(1 / SEATS.length);
  });

  it('gets the result back at the top when there is one', () => {
    const draw = drawAt('stopped');
    draw.hold();
    draw.turnBy(1 / SEATS.length);
    expect(portfolioAtTheTop(draw)).toBe('sneakers');

    draw.putDown();
    letPass(1, draw);

    expect(draw.stage.get()).toBe('stopped');
    expect(portfolioAtTheTop(draw)).toBe('gameboy');
  });
});

describe('the way back to the beginning', () => {
  it('leaves the wheel still, for the visitor to launch it again', () => {
    const draw = drawAt('stopped');
    const turned = draw.turned();

    draw.startOver();
    letPass(5, draw);

    expect(draw.stage.get()).toBe('still');
    expect(draw.turned()).toBe(turned);
  });

  it('does not bring back the portfolio that came out before it', () => {
    const draw = drawAt('stopped', { chance: () => 0 });

    draw.startOver();
    draw.launch(PRESS);

    expect(draw.portfolio.get()).toBe('door-to-door');
  });

  it.each(['still', 'spinning', 'choosing', 'entering'] as const)('is closed while the wheel is %s', (stage) => {
    const draw = drawAt(stage);

    draw.startOver();

    expect(draw.stage.get()).toBe(stage);
  });
});

describe('the result', () => {
  it('waits for the visitor to go in', () => {
    const draw = drawAt('stopped');

    letPass(60, draw);

    expect(draw.stage.get()).toBe('stopped');
  });

  it('never comes twice in a row, however many times the wheel is launched again', () => {
    const draw = drawAt('stopped', { chance: () => 0 });

    const results = Array.from({ length: 6 }, () => {
      draw.launch(PRESS);
      letPass(LONGEST_SPIN + 0.1, draw);
      expect(portfolioAtTheTop(draw)).toBe(draw.portfolio.get());
      return draw.portfolio.get();
    });

    expect(['gameboy', ...results].every((result, index, all) => result !== all[index - 1])).toBe(true);
  });
});

describe('the way in', () => {
  it('opens the portfolio under the wheel, then is over', () => {
    const draw = drawAt('stopped');

    draw.enter();
    expect(draw.stage.get()).toBe('entering');

    letPass(ENTRY_SECONDS + 0.1, draw);
    expect(draw.stage.get()).toBe('over');
  });

  it('leaves the page when the portfolio is another one', () => {
    const draw = drawAt('stopped');
    draw.launch(PRESS);
    letPass(LONGEST_SPIN + 0.1, draw);

    draw.enter();
    letPass(ENTRY_SECONDS + 0.1, draw);

    expect(draw.portfolio.get()).toBe('sneakers');
    expect(draw.stage.get()).toBe('leaving');
  });

  it('leads into the portfolio that came out, even if a hand has turned the wheel since', () => {
    const draw = drawAt('stopped');
    draw.turnBy(1 / SEATS.length);
    expect(portfolioAtTheTop(draw)).toBe('sneakers');

    draw.enter();
    letPass(ENTRY_SECONDS + 0.1, draw);

    expect(draw.portfolio.get()).toBe('gameboy');
    expect(portfolioAtTheTop(draw)).toBe('gameboy');
  });

  it.each(['still', 'spinning', 'choosing'] as const)('is closed while the wheel is %s', (stage) => {
    const draw = drawAt(stage);

    draw.enter();

    expect(draw.stage.get()).toBe(stage);
  });

  it('wakes the portfolio under the wheel, which sleeps until then', async () => {
    const draw = drawAt('stopped');
    const isAwake = followOpening(draw);

    expect(await isAwake()).toBe(false);

    draw.enter();
    expect(await isAwake()).toBe(true);
  });

  it('leaves the portfolio under the wheel asleep when the visitor goes to another one', async () => {
    const draw = drawAt('choosing');
    const isAwake = followOpening(draw);

    draw.choose('door-to-door');
    letPass(ENTRY_SECONDS + 0.1, draw);

    expect(await isAwake()).toBe(false);
  });
});

describe('the choice of a portfolio by hand', () => {
  it.each(['gameboy', 'door-to-door'] as const)('leads into %s, brought to the top of the wheel', (portfolio) => {
    const draw = drawAt('choosing');

    draw.choose(portfolio);
    expect(draw.stage.get()).toBe('entering');
    expect(draw.portfolio.get()).toBe(portfolio);

    letPass(ENTRY_SECONDS + 0.1, draw);
    expect(portfolioAtTheTop(draw)).toBe(portfolio);
  });

  it.each(['still', 'stopped'] as const)('can be left without choosing, back to the wheel %s', (stage) => {
    const draw = drawAt(stage);

    draw.openChoice();
    expect(draw.stage.get()).toBe('choosing');

    draw.closeChoice();
    expect(draw.stage.get()).toBe(stage);
    expect(draw.portfolio.get()).toBe('gameboy');
  });

  it('still gives the portfolio under the wheel at the first spin once it is left', () => {
    const draw = drawAt('still', { loaded: 'door-to-door' });
    draw.openChoice();
    draw.closeChoice();

    draw.launch(PRESS);

    expect(draw.portfolio.get()).toBe('door-to-door');
  });

  it.each(['arriving', 'waiting', 'spinning'] as const)('cannot be opened while the wheel is %s', (stage) => {
    const draw = drawAt(stage);

    draw.openChoice();

    expect(draw.stage.get()).toBe(stage);
  });

  it('takes nothing when it is not open', () => {
    const draw = drawAt('still');

    draw.choose('door-to-door');

    expect(draw.stage.get()).toBe('still');
  });
});

describe('a wheel that cannot be drawn', () => {
  it.each(['arriving', 'waiting', 'still', 'spinning', 'stopped', 'choosing', 'entering'] as const)(
    'leads to the portfolio under it, even %s, for good',
    async (stage) => {
      const draw = drawAt(stage);
      const isAwake = followOpening(draw);

      draw.skip();
      draw.awaitWheel();
      draw.show();
      draw.launch(PRESS);

      expect(draw.stage.get()).toBe('over');
      expect(draw.portfolio.get()).toBe('gameboy');
      expect(await isAwake()).toBe(true);
    },
  );

  it('forgets the other portfolio that it was about to give', () => {
    const draw = drawAt('stopped');
    draw.launch(PRESS);

    draw.skip();

    expect(draw.portfolio.get()).toBe('gameboy');
  });

  it('is never expected when the portfolio opened before the page could tell', () => {
    const draw = newDraw();

    draw.skip();
    draw.awaitWheel();

    expect(draw.isWheelExpected.get()).toBe(false);
  });

  it('stays until the end once it is expected, for it to fade', () => {
    const draw = drawAt('waiting');
    expect(draw.isWheelExpected.get()).toBe(true);

    draw.skip();

    expect(draw.isWheelExpected.get()).toBe(true);
  });
});

describe('another language', () => {
  it.each(['still', 'spinning', 'stopped', 'choosing'] as const)(
    'can be chosen while the visitor is in front of the wheel: %s',
    (stage) => {
      expect(canChangeLanguage(drawAt(stage))).toBe(true);
    },
  );

  it.each(['arriving', 'waiting', 'entering'] as const)(
    'cannot before the wheel is there, nor on the way into a portfolio: %s',
    (stage) => {
      expect(canChangeLanguage(drawAt(stage))).toBe(false);
    },
  );

  it('cannot once the wheel is over, nor while another page opens', () => {
    const over = drawAt('entering');
    letPass(ENTRY_SECONDS + 0.1, over);
    const leaving = drawAt('choosing', { loaded: 'gameboy' });
    leaving.choose('door-to-door');
    letPass(ENTRY_SECONDS + 0.1, leaving);

    expect([over, leaving].map((draw) => draw.stage.get())).toEqual(['over', 'leaving']);
    expect([over, leaving].map(canChangeLanguage)).toEqual([false, false]);
  });
});

describe('the way the portfolio opens', () => {
  it('is through the wheel for a visitor who goes in, for the back button to lead there', async () => {
    await expect(drawAt('entering').opening).resolves.toBe('through the wheel');
  });

  it.each(['skip', 'giveUp'] as const)('is without it when it never came (%s)', async (way) => {
    const draw = drawAt('waiting');

    draw[way]();

    await expect(draw.opening).resolves.toBe('without the wheel');
  });
});

const FRAME = 1 / 60;

interface Setting {
  loaded?: PortfolioOnTheWheel;
  chance?: () => number;
}

function newDraw({ loaded = 'gameboy', chance = () => 0.5 }: Setting = {}): Draw {
  return createDraw(loaded, chance);
}

const WAY_TO: Record<Exclude<Stage, 'leaving' | 'over'>, ((draw: Draw) => void)[]> = {
  arriving: [],
  waiting: [arrive],
  still: [arrive, show, waitForTheArrival],
  spinning: [arrive, show, waitForTheArrival, launch],
  stopped: [arrive, show, waitForTheArrival, launch, waitForTheStop],
  choosing: [arrive, show, waitForTheArrival, openChoice],
  entering: [arrive, show, waitForTheArrival, launch, waitForTheStop, enter],
};

function drawAt(stage: keyof typeof WAY_TO, setting?: Setting): Draw {
  const draw = newDraw(setting);
  for (const step of WAY_TO[stage]) step(draw);
  return draw;
}

function arrive(draw: Draw) {
  draw.awaitWheel();
}

function show(draw: Draw) {
  draw.show();
}

function waitForTheArrival(draw: Draw) {
  letPass(ARRIVAL.seconds, draw);
}

function launch(draw: Draw) {
  draw.launch(PRESS);
}

function waitForTheStop(draw: Draw) {
  letPass(LONGEST_SPIN + 0.1, draw);
}

function openChoice(draw: Draw) {
  draw.openChoice();
}

function enter(draw: Draw) {
  draw.enter();
}

function letPass(seconds: number, draw: Draw) {
  for (let frame = 0; frame < Math.round(seconds / FRAME); frame++) draw.advance(FRAME);
}

function portfolioAtTheTop(draw: Draw): PortfolioOnTheWheel | undefined {
  return seatAt(0, { seats: SEATS, turned: draw.turned() });
}

function followOpening(draw: Draw): () => Promise<boolean> {
  let isAwake = false;
  void draw.opening.then(() => {
    isAwake = true;
  });
  return async () => {
    await Promise.resolve();
    return isAwake;
  };
}
