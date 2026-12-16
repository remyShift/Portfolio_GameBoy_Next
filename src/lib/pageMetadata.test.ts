import { describe, expect, it } from 'vitest';
import { pageMetadata } from './pageMetadata';

const GAMEBOY = { title: 'The GameBoy', description: 'A console', sharingImage: 'An open console' };
const BUILDING = { title: 'The building', description: 'Some floors', sharingImage: 'An open door' };
const WHEEL = { title: 'The wheel', description: 'A draw', sharingImage: 'A wheel' };
const SITE = 'https://www.remy-shift.dev';

describe('the bare home page', () => {
  const metadata = pageMetadata({ words: GAMEBOY, card: { ...WHEEL, of: 'wheel' } }, 'fr');

  it('stays the GameBoy for search engines', () => {
    expect(metadata).toMatchObject({ title: 'The GameBoy', description: 'A console' });
  });

  it('shows the wheel where its link is shared, at the bare address', () => {
    expect(metadata.openGraph).toMatchObject({
      title: 'The wheel',
      description: 'A draw',
      url: `${SITE}/fr`,
      images: [{ url: '/assets/img/sharing-wheel-fr.jpg', alt: 'A wheel' }],
    });
    expect(metadata.twitter).toMatchObject({ title: 'The wheel', images: ['/assets/img/sharing-wheel-fr.jpg'] });
  });
});

describe('the link to a portfolio', () => {
  it.each([
    { of: 'gameboy', words: GAMEBOY, image: '/assets/img/sharing.jpg' },
    { of: 'door-to-door', words: BUILDING, image: '/assets/img/sharing-door-to-door.jpg' },
  ] as const)('shows $of, at an address that finds it again', ({ of, words, image }) => {
    const metadata = pageMetadata({ words, card: { ...words, of } }, 'en');

    expect(metadata.openGraph).toMatchObject({
      title: words.title,
      url: `${SITE}/?portfolio=${of}`,
      images: [{ url: image, alt: words.sharingImage }],
    });
  });
});

describe('every page', () => {
  it.each(['gameboy', 'door-to-door', 'wheel'] as const)(
    'has the icon of what it shows, and the bare home page as canonical address: %s',
    (of) => {
      const metadata = pageMetadata({ words: GAMEBOY, card: { ...WHEEL, of }, icon: of }, 'fr');

      expect(metadata.alternates?.canonical).toBe(`${SITE}/fr`);
      expect(metadata.icons).toEqual({ icon: `/assets/icons/${of}.ico` });
    },
  );
});
