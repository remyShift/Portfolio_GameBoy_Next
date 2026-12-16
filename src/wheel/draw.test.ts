import { describe, expect, it } from 'vitest';
import { createDraw, type Draw, ENTRY_SECONDS } from './draw';
import { SPIN_SECONDS } from './spin';

describe('the draw', () => {
  it('does not wait for the wheel until the page knows that it will turn', () => {
    const draw = createDraw();

    draw.start();

    expect(draw.stage.get()).toBe('arriving');
  });

  it('waits for the wheel to be there before it turns', () => {
    const draw = createDraw();

    draw.awaitWheel();
    draw.advance(10);

    expect(draw.stage.get()).toBe('waiting');
  });

  it('turns once the wheel is there', () => {
    const draw = startedDraw();

    expect(draw.stage.get()).toBe('spinning');
  });

  it('opens the portfolio once the wheel has stopped', () => {
    const draw = startedDraw();

    letPass(SPIN_SECONDS - 0.1, draw);
    expect(draw.stage.get()).toBe('spinning');

    letPass(0.2, draw);
    expect(draw.stage.get()).toBe('entering');
  });

  it('is over once the camera is in the portfolio', () => {
    const draw = startedDraw();

    letPass(SPIN_SECONDS + ENTRY_SECONDS + 0.1, draw);

    expect(draw.stage.get()).toBe('over');
  });

  it('counts the seconds of each stage from its beginning', () => {
    const draw = startedDraw();

    letPass(0.5, draw);
    expect(draw.seconds()).toBeCloseTo(0.5);

    letPass(SPIN_SECONDS - 0.5 + 0.2, draw);
    expect(draw.seconds()).toBeCloseTo(0.2);
  });

  it('does not jump ahead when the page froze for a moment', () => {
    const draw = startedDraw();

    draw.advance(3);

    expect(draw.stage.get()).toBe('spinning');
    expect(draw.seconds()).toBeLessThan(0.2);
  });

  it.each(['arriving', 'waiting', 'spinning', 'entering'] as const)('can be skipped while %s, for good', (stage) => {
    const draw = drawAt(stage);

    draw.skip();
    draw.awaitWheel();
    draw.start();
    letPass(0.5, draw);

    expect(draw.stage.get()).toBe('over');
  });

  it('has no wheel to show when the draw is over before the page expected one', () => {
    const draw = createDraw();

    draw.skip();
    draw.awaitWheel();

    expect(draw.isWheelExpected.get()).toBe(false);
  });

  it('keeps the wheel until the end once it is expected, for it to fade', () => {
    const draw = drawAt('waiting');
    expect(draw.isWheelExpected.get()).toBe(true);

    draw.skip();

    expect(draw.isWheelExpected.get()).toBe(true);
  });

  it('gives up on a wheel that does not come', () => {
    const draw = drawAt('waiting');

    draw.giveUp();

    expect(draw.stage.get()).toBe('over');
  });

  it('never gives up on a wheel that turns', () => {
    const draw = startedDraw();

    draw.giveUp();

    expect(draw.stage.get()).toBe('spinning');
  });

  it('wakes the portfolio when the wheel stops, not before', async () => {
    const draw = startedDraw();
    let isAwake = false;
    void draw.opening.then(() => {
      isAwake = true;
    });

    letPass(SPIN_SECONDS - 0.1, draw);
    await Promise.resolve();
    expect(isAwake).toBe(false);

    letPass(0.2, draw);
    await Promise.resolve();
    expect(isAwake).toBe(true);
  });

  it('wakes the portfolio when the wheel is skipped', async () => {
    const draw = startedDraw();

    draw.skip();

    await expect(draw.opening).resolves.toBeUndefined();
  });
});

const FRAME = 1 / 60;

function letPass(seconds: number, draw: Draw) {
  for (let frame = 0; frame < Math.round(seconds / FRAME); frame++) draw.advance(FRAME);
}

function startedDraw(): Draw {
  const draw = createDraw();
  draw.awaitWheel();
  draw.start();
  return draw;
}

function drawAt(stage: 'arriving' | 'waiting' | 'spinning' | 'entering'): Draw {
  const draw = createDraw();
  if (stage === 'arriving') return draw;
  draw.awaitWheel();
  if (stage === 'waiting') return draw;
  draw.start();
  if (stage === 'entering') letPass(SPIN_SECONDS + 0.1, draw);
  return draw;
}
