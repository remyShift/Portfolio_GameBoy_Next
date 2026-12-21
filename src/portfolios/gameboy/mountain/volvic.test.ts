import { describe, expect, it } from 'vitest';
import { climberAfter, climberAt, hasReached } from './climber';
import { isVolvicAwake } from './volvic';

describe('Volvic, the cat by the tent', () => {
  it('sleeps while the climber stands at the camp', () => {
    expect(isVolvicAwake(climberAt('camp'))).toBe(false);
  });

  it('wakes up once the climber stands at the tent', () => {
    expect(isVolvicAwake(climberAt('tent'))).toBe(true);
  });

  it('hears the climber coming before they reach the tent', () => {
    const onTheWay = climberAfter(climberAt('camp'), 'tent', 0.2);

    expect(hasReached(onTheWay, 'tent')).toBe(false);
    expect(isVolvicAwake(onTheWay)).toBe(true);
  });

  it('sleeps on while the climber is anywhere else', () => {
    expect(isVolvicAwake(climberAt('radio'))).toBe(false);
    expect(isVolvicAwake(climberAt('kasten'))).toBe(false);
    expect(isVolvicAwake(climberAfter(climberAt('tent'), 'kasten', 0.2))).toBe(false);
  });
});
