import { describe, expect, it } from 'vitest';
import { SHUT, startClosing } from '@/scene/opening';
import { isReadable, openingAfter, type Stages, stagesOf, startOpening } from './opening';

const SLOWLY = { prefersLessMotion: false };

describe('the opening of a box', () => {
  it('starts when a shut box is asked to open', () => {
    expect(startOpening(SHUT, 'kasten')).toEqual({ phase: 'opening', box: 'kasten', progress: 0 });
  });

  it('is refused while another box opens or closes', () => {
    const opening = startOpening(SHUT, 'kasten');
    const closing = startClosing(openingAfter(opening, 1, SLOWLY));

    expect(startOpening(opening, 'enigma')).toBe(opening);
    expect(startOpening(closing, 'enigma')).toBe(closing);
  });

  it('leaves the box open in front of the camera, after a few seconds', () => {
    const opening = startOpening(SHUT, 'kasten');

    expect(openingAfter(opening, 2, SLOWLY)).toMatchObject({ phase: 'opening' });
    expect(openingAfter(opening, 3, SLOWLY)).toEqual({ phase: 'open', box: 'kasten', progress: 1 });
  });

  it('puts the box back faster than it opened it, then the pile is shut', () => {
    const closing = startClosing(openingAfter(startOpening(SHUT, 'kasten'), 3, SLOWLY));

    expect(openingAfter(closing, 1.5, SLOWLY)).toMatchObject({ phase: 'closing' });
    expect(openingAfter(closing, 2, SLOWLY)).toBe(SHUT);
  });

  it('can be put back before it is fully open', () => {
    const halfOpen = openingAfter(startOpening(SHUT, 'kasten'), 1, SLOWLY);

    expect(openingAfter(startClosing(halfOpen), 1, SLOWLY)).toBe(SHUT);
  });

  it('takes half a second each way, for who prefers less motion', () => {
    const lessMotion = { prefersLessMotion: true };
    const open = openingAfter(startOpening(SHUT, 'kasten'), 0.5, lessMotion);

    expect(open).toMatchObject({ phase: 'open' });
    expect(openingAfter(startClosing(open), 0.5, lessMotion)).toBe(SHUT);
  });
});

describe('the stages of an opening', () => {
  /** The stages at each image, from the moment the box starts to open until it is open. */
  function imagesOfTheOpening(): Stages[] {
    const images = [stagesOf(startOpening(SHUT, 'kasten'))];
    for (let opening = startOpening(SHUT, 'kasten'); opening.phase === 'opening';) {
      opening = openingAfter(opening, 1 / 60, SLOWLY);
      images.push(stagesOf(opening));
    }
    return images;
  }

  it('go one after the other: out of the pile, in front of the camera, the lid, the tissue paper, the object', () => {
    const images = imagesOfTheOpening();

    const order = ['slide', 'forward', 'lid', 'tissue', 'rise'] as const;
    const starts = order.map((stage) => images.findIndex((image) => image[stage] > 0));
    expect(starts.every((start, index) => index === 0 || start > starts[index - 1]!)).toBe(true);
  });

  it('let the object rise only once the tissue paper is open, or it would go through it', () => {
    const images = imagesOfTheOpening();

    expect(images.filter((image) => image.rise > 0).every((image) => image.tissue === 1)).toBe(true);
  });

  it('are all done once the box is open, and none has started while it is shut', () => {
    const open = openingAfter(startOpening(SHUT, 'kasten'), 3, SLOWLY);

    expect(Object.values(stagesOf(open)).every((value) => value === 1)).toBe(true);
    expect(Object.values(stagesOf(SHUT)).every((value) => value === 0)).toBe(true);
  });

  it('let the story be read halfway, and no longer once the box is put back', () => {
    const opening = startOpening(SHUT, 'kasten');

    expect(isReadable(openingAfter(opening, 1, SLOWLY))).toBe(false);
    expect(isReadable(openingAfter(opening, 1.5, SLOWLY))).toBe(true);
    expect(isReadable(startClosing(openingAfter(opening, 3, SLOWLY)))).toBe(false);
  });
});
