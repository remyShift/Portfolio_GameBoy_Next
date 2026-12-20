import { describe, expect, it } from 'vitest';
import { arrivingPile, isPileAtRest, type MovingPile, pileAfter, putBack, restingPile, takeOut, topOf } from './fall';
import { BOX_HEIGHT, PILE, restingHeightOf } from './pile';

const IMAGE = 1 / 60;
const SLOW_IMAGE = 0.1;

/** Each image of a pile that moves for so many seconds, one image every `image` seconds. */
function imagesOf(pile: MovingPile, { seconds, image }: { seconds: number; image: number }): MovingPile[] {
  const images = [pile];
  for (let time = 0; time < seconds; time += image) images.push(pileAfter(images.at(-1)!, image));
  return images;
}

/** Whether a box goes into the one below it, at any image. */
function isAnyBoxThroughAnother(images: MovingPile[]): boolean {
  return images.some((pile) => {
    const piled = pile.filter(({ isOut }) => !isOut);
    return piled.slice(0, -1).some((box, index) => box.height < topOf(piled[index + 1]!) - 1e-9);
  });
}

describe('a pile at rest', () => {
  it('has each box at its place, still', () => {
    const pile = restingPile();

    expect(pile.map(({ height }) => height)).toEqual(PILE.map(restingHeightOf));
    expect(isPileAtRest(pile)).toBe(true);
  });
});

describe('the pile that arrives', () => {
  it('falls from high, every box higher than the whole pile', () => {
    const pile = arrivingPile();

    for (const [index, { height }] of pile.entries())
      expect(height - restingHeightOf(PILE[index]!)).toBeGreaterThan(PILE.length * BOX_HEIGHT);
    expect(isPileAtRest(pile)).toBe(false);
  });

  it('ends piled, each box on the one below', () => {
    const pile = imagesOf(arrivingPile(), { seconds: 5, image: IMAGE }).at(-1)!;

    for (const [index, { height }] of pile.entries()) expect(height).toBeCloseTo(restingHeightOf(PILE[index]!));
  });

  it('bounces as it lands', () => {
    const images = imagesOf(arrivingPile(), { seconds: 3, image: IMAGE });

    expect(images.some((pile) => pile.at(-1)!.speed > 0)).toBe(true);
  });

  it.each([IMAGE, SLOW_IMAGE])('stops bouncing within a few seconds, one image every %s seconds', (image) => {
    const images = imagesOf(arrivingPile(), { seconds: 6, image });

    const restsAfter = images.findIndex(isPileAtRest) * image;
    expect(restsAfter).toBeGreaterThan(0);
    expect(restsAfter).toBeLessThan(4);
    expect(images.slice(-1).every(isPileAtRest)).toBe(true);
  });

  it.each([IMAGE, SLOW_IMAGE])('never lets a box go through another, one image every %s seconds', (image) => {
    expect(isAnyBoxThroughAnother(imagesOf(arrivingPile(), { seconds: 4, image }))).toBe(false);
  });

  it('crushes a box as it lands', () => {
    const images = imagesOf(arrivingPile(), { seconds: 3, image: IMAGE });

    expect(images.some((pile) => pile.at(-1)!.squash > 0)).toBe(true);
  });
});

describe('a box out of the pile', () => {
  const OLIS_LAB = PILE.indexOf('e-commerce');

  it('lets the boxes above fall into its place', () => {
    const images = imagesOf(takeOut(restingPile(), 'e-commerce'), { seconds: 3, image: IMAGE });

    const pile = images.at(-1)!;
    expect(pile[0]!.height).toBeCloseTo(restingHeightOf('e-commerce'));
    expect(isAnyBoxThroughAnother(images)).toBe(false);
    expect(isPileAtRest(pile)).toBe(true);
  });

  it('stays where it was taken out while the pile moves', () => {
    const pile = imagesOf(takeOut(arrivingPile(), 'e-commerce'), { seconds: 3, image: IMAGE }).at(-1)!;

    expect(pile[OLIS_LAB]).toMatchObject({ isOut: true, speed: 0 });
  });

  it('comes back to its place, and the boxes above fall back onto it', () => {
    const out = imagesOf(takeOut(restingPile(), 'e-commerce'), { seconds: 3, image: IMAGE }).at(-1)!;

    const images = imagesOf(putBack(out, 'e-commerce'), { seconds: 3, image: SLOW_IMAGE });

    const pile = images.at(-1)!;
    expect(pile.map(({ height }) => height)).toEqual(PILE.map(restingHeightOf).map((height) => expect.closeTo(height)));
    expect(isAnyBoxThroughAnother(images)).toBe(false);
    expect(isPileAtRest(pile)).toBe(true);
  });
});
