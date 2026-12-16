import { describe, expect, it } from 'vitest';
import { CLOSED_DOORS, doorsAfter } from './doors';

describe('the doors of the building', () => {
  it('follow what happens at the one that is visited', () => {
    expect(doorsAfter(CLOSED_DOORS, { floor: 'ada', opening: 0.4 }, 0.1).get('ada')).toBe(0.4);
  });

  it('close by themselves once the visit is over', () => {
    const open = doorsAfter(CLOSED_DOORS, { floor: 'ada', opening: 1 }, 0.1);
    const closing = doorsAfter(open, { floor: 'kasten', opening: 0.5 }, 0.1);

    expect(closing.get('ada')).toBeLessThan(1);
    expect(closing.get('ada')).toBeGreaterThan(0);
    expect(closing.get('kasten')).toBe(0.5);
    expect(doorsAfter(closing, null, 5)).toEqual(CLOSED_DOORS);
  });
});
