import { describe, expect, it } from 'vitest';
import { routing } from '@/i18n/routing';
import { barcodeOf, labelOf, labelOfEmptyBox } from './label';
import { pileWordsIn } from './pileWords';

describe('the label of a box', () => {
  const pile = pileWordsIn('fr');
  const [kasten] = pile.boxes;

  it('says the name, the line, the colourway and the size of its project', () => {
    const label = labelOf(kasten!, pile);

    expect(label).toMatchObject({
      name: 'Kasten',
      line: kasten!.line,
      colourway: 'Next.js, React, TypeScript',
      size: '26',
    });
  });

  it('gives each box a reference of its own: its brand, the month its project ended and its place in the pile', () => {
    const references = pile.boxes.map((box) => labelOf(box, pile).reference);

    expect(references).toEqual(['KS 2612 001', 'OL 2612 002', 'KF 2509 003', 'DL 2412 004', 'EN 2402 005']);
  });
});

describe('the barcode of a box', () => {
  it('is the one of its label, in any language, for the phone of KicksFolio to scan it', () => {
    const pile = pileWordsIn('en');
    const { reference, bars } = labelOf(pile.boxes[2]!, pile);

    expect(barcodeOf('kicksfolio')).toEqual({ reference, bars });
  });
});

describe.each(routing.locales)('the label of a box in %s', (locale) => {
  const pile = pileWordsIn(locale);

  it('names what it says in the language of the page', () => {
    expect(labelOf(pile.boxes[0]!, pile).captions).toEqual(pile.label);
  });
});

describe('the label of the empty box', () => {
  it('waits for the project of the visitor, from the month when Rémy is available', () => {
    const label = labelOfEmptyBox(pileWordsIn('fr', '2028-03-01'));

    expect(label).toMatchObject({ name: 'Ton projet\u00a0?', size: '28', reference: 'RC 2803 006' });
  });

  it.each(routing.locales)('says what it will be made of in %s', (locale) => {
    const pile = pileWordsIn(locale);

    expect(labelOfEmptyBox(pile).colourway).not.toBe('');
    expect(labelOfEmptyBox(pile).captions).toEqual(pile.label);
  });
});

describe('the barcode of a label', () => {
  const labels = (locale: 'fr' | 'en') => {
    const pile = pileWordsIn(locale);
    return [...pile.boxes.map((box) => labelOf(box, pile)), labelOfEmptyBox(pile)];
  };

  it('is the same at each visit, in either language', () => {
    expect(labels('fr').map(({ bars }) => bars)).toEqual(labels('en').map(({ bars }) => bars));
  });

  it('is different on each box', () => {
    const barcodes = labels('fr').map(({ bars }) => bars.join());

    expect(new Set(barcodes).size).toBe(barcodes.length);
  });

  it('starts and ends with a bar, between bars and spaces from one to four times as wide as the thinnest', () => {
    for (const { bars } of labels('fr')) {
      expect(bars.length % 2).toBe(1);
      for (const width of bars) expect([1, 2, 3, 4]).toContain(width);
    }
  });
});
