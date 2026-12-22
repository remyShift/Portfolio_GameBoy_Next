import { describe, expect, it } from 'vitest';
import { createStride, type Ground, type Stride } from './stride';

const IMAGE = 1 / 60;

describe('the steps of the visitor', () => {
  it('land one after the other on the way in, on the wet street then on the floor of the shop', () => {
    const { steps } = walk(createStride(), { from: 0, to: 1, seconds: 3.4 });

    expect(steps).toEqual(['street', 'street', 'street', 'street', 'floor', 'floor']);
  });

  it('are two from a fridge to the next, and as many on the way back', () => {
    const stride = createStride();

    expect(walk(stride, { from: 2, to: 3, seconds: 1 }).steps).toEqual(['floor', 'floor']);
    expect(walk(stride, { from: 3, to: 2, seconds: 1 }).steps).toEqual(['floor', 'floor']);
  });

  it('land just before a stop, where the visitor slows down for a while', () => {
    expect(walk(createStride(), { from: 1.6, to: 1.96, seconds: 0.4 }).steps).toEqual(['floor']);
    expect(walk(createStride(), { from: 2.4, to: 2.04, seconds: 0.4 }).steps).toEqual(['floor']);
  });

  it('do not come for who stands still, wherever the page opens', () => {
    expect(walk(createStride(), { from: 4, to: 4, seconds: 2 }).steps).toEqual([]);
  });

  it('never rattle, however fast the page goes by', () => {
    const { steps } = walk(createStride(), { from: 1, to: 6, seconds: 0.5 });

    expect(steps.length).toBeGreaterThan(0);
    expect(steps.length).toBeLessThanOrEqual(3);
  });
});

describe('the head of the visitor', () => {
  it('goes up once at each step, and to one side then to the other', () => {
    const { heads } = walk(createStride(), { from: 1, to: 3, seconds: 2 });

    const rises = heads.map(({ rise }) => rise);
    expect(Math.min(...rises)).toBeGreaterThanOrEqual(0);
    expect(rises.filter((rise, at) => rise > (rises[at - 1] ?? rise) && rise >= (rises[at + 1] ?? rise))).toHaveLength(
      4,
    );
    const sways = heads.map(({ sway }) => sway);
    expect(Math.max(...sways)).toBeGreaterThan(0.01);
    expect(Math.min(...sways)).toBeLessThan(-0.01);
  });

  it('is straight again shortly after the visitor stops, even in the middle of a step', () => {
    const stride = createStride();
    walk(stride, { from: 2, to: 2.3, seconds: 0.4 });
    expect(stride.isStill()).toBe(false);

    walk(stride, { from: 2.3, to: 2.3, seconds: 2 });

    expect(stride.head()).toEqual({ rise: 0, sway: 0 });
    expect(stride.isStill()).toBe(true);
  });

  it('stays where it is while no time goes by, as in a browser that rounds its clock', () => {
    const stride = createStride();
    walk(stride, { from: 2, to: 2.3, seconds: 0.4 });
    const before = stride.head();

    expect(stride.walkTo(2.3, 0)).toBeNull();

    expect(stride.head()).toEqual(before);
  });

  it('is straight at once for a visitor who stands', () => {
    const stride = createStride();
    walk(stride, { from: 2, to: 2.3, seconds: 0.4 });

    stride.stand();

    expect(stride.head()).toEqual({ rise: 0, sway: 0 });
    expect(stride.isStill()).toBe(true);
    expect(stride.walkTo(5, IMAGE)).toBeNull();
  });

  it('hardly moves when the page goes by much faster than somebody walks', () => {
    const highest = (seconds: number) =>
      Math.max(...walk(createStride(), { from: 1, to: 6, seconds }).heads.map(({ rise }) => rise));

    expect(highest(0.5)).toBeLessThan(highest(5) / 2);
  });
});

interface Way {
  from: number;
  to: number;
  seconds: number;
}

/** Goes along at an even pace, image after image. */
function walk(stride: Stride, { from, to, seconds }: Way) {
  const steps: Ground[] = [];
  const heads = [];
  const images = Math.round(seconds / IMAGE);
  for (let image = 0; image <= images; image++) {
    const ground = stride.walkTo(image === images ? to : from + ((to - from) * image) / images, IMAGE);
    if (ground) steps.push(ground);
    heads.push(stride.head());
  }
  return { steps, heads };
}
