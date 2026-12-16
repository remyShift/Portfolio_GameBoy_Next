import { describe, expect, it } from 'vitest';
import { CLOSED_DOORS, doorsAfter } from './doors';

const AJAR = { floor: 'ada', opening: 0.4, closeness: 0.4 } as const;
const WIDE_OPEN = { floor: 'ada', opening: 1, closeness: 1 } as const;

describe('the doors of the building', () => {
  it('follow what happens at the one that is visited', () => {
    expect(doorsAfter(CLOSED_DOORS, AJAR, 0.1).get('ada')).toEqual({ opening: 0.4, closeness: 0.4 });
  });

  it('close by themselves once the visit is over', () => {
    const open = doorsAfter(CLOSED_DOORS, WIDE_OPEN, 0.1);
    const closing = doorsAfter(open, { floor: 'kasten', opening: 0.5, closeness: 0.5 }, 0.1);

    expect(closing.get('ada')?.opening).toBeLessThan(1);
    expect(closing.get('ada')?.opening).toBeGreaterThan(0);
    expect(closing.get('kasten')?.opening).toBe(0.5);
    expect(doorsAfter(closing, null, 5)).toEqual(CLOSED_DOORS);
  });

  it('let the visitor step back little by little, even from one that never opened', () => {
    const slammed = { floor: 'school-42', opening: 0 } as const;
    const close = doorsAfter(CLOSED_DOORS, { ...slammed, closeness: 1 }, 0.1);
    const leaving = doorsAfter(close, null, 0.1).get('school-42');
    const ringingAgain = doorsAfter(close, { ...slammed, closeness: 0 }, 0.1).get('school-42');

    expect(leaving).toMatchObject({ opening: 0 });
    expect(leaving?.closeness).toBeGreaterThan(0.5);
    expect(ringingAgain).toEqual(leaving);
  });
});
