import { describe, expect, it } from 'vitest';
import { type Floor, FLOORS, holdOf, lookOn } from './looks';

const looksFrom = (first: Floor) => FLOORS.slice(FLOORS.indexOf(first)).map(lookOn);

describe('lookOn', () => {
  it('sells frozen food at the first door, in a polo and without a cap', () => {
    expect(lookOn('maximo')).toMatchObject({ outfit: 'polo', head: 'bare', object: 'cooler' });
  });

  it('wears a cap from the next floor up', () => {
    expect(looksFrom('school-42').every(({ head }) => head === 'capped')).toBe(true);
  });

  it('keeps the orange sneakers once they are bought', () => {
    expect(lookOn('spash').shoes).toBe('plain');
    expect(looksFrom('kicksfolio').every(({ shoes }) => shoes === 'sneakers')).toBe(true);
  });

  it('carries something else on every floor', () => {
    const objects = looksFrom('maximo').map(({ object }) => object);

    expect(new Set(objects).size).toBe(FLOORS.length);
  });

  it('holds the laptop at the last door the way the cooler was held at the first', () => {
    expect(lookOn('your-place').object).toBe('carried-laptop');
    expect(holdOf('carried-laptop')).toBe(holdOf('cooler'));
  });
});
