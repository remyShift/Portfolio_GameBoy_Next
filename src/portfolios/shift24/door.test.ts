import { describe, expect, it } from 'vitest';
import { SHUT, startClosing, startOpening } from '@/scene/opening';
import { doorAfter, type DoorOpening, isReadable, stagesOf } from './door';

const SLOWLY = { prefersLessMotion: false };
const opening: DoorOpening = startOpening<{ project: 'kasten' }>(SHUT, { project: 'kasten' });

describe('the door of a fridge', () => {
  it('opens before its product comes out, or it would go through the glass', () => {
    const stages = stagesOf(doorAfter(opening, 0.3, SLOWLY));

    expect(stages.door).toBeGreaterThan(0);
    expect(stages.product).toBe(0);
  });

  it('is open in a little more than a second, with its product in front of the visitor', () => {
    const open = doorAfter(opening, 1.2, SLOWLY);

    expect(open).toEqual({ phase: 'open', project: 'kasten', progress: 1 });
    expect(stagesOf(open)).toEqual({ door: 1, product: 1 });
  });

  it('lets the story be read once the product is on its way, and no longer when it goes back', () => {
    expect(isReadable(doorAfter(opening, 0.4, SLOWLY))).toBe(false);
    expect(isReadable(doorAfter(opening, 0.9, SLOWLY))).toBe(true);
    expect(isReadable(startClosing(doorAfter(opening, 1.2, SLOWLY)))).toBe(false);
  });

  it('opens and shuts at once for who prefers less motion', () => {
    const lessMotion = { prefersLessMotion: true };
    const open = doorAfter(opening, 0.05, lessMotion);

    expect(open).toMatchObject({ phase: 'open' });
    expect(doorAfter(startClosing(open), 0.05, lessMotion)).toBe(SHUT);
  });

  it('has nothing out while it is shut', () => {
    expect(stagesOf(SHUT)).toEqual({ door: 0, product: 0 });
    expect(isReadable(SHUT)).toBe(false);
  });
});
