import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import LanguageProvider from '@/language/LanguageProvider';
/* eslint-disable no-restricted-imports -- messages/ sits at the root, outside src/ and its @/ alias */
import en from '../../../messages/en.json';
import fr from '../../../messages/fr.json';
/* eslint-enable no-restricted-imports -- only these two imports leave the folder */
import { pileWordsIn } from './pileWords';
import PileStage from './PileStage';

const WORDS = {
  fr: {
    title: fr.sneakers.title,
    otherLanguage: fr.sneakers.otherLanguage,
    unavailable: fr.sneakers.unavailable,
    wheel: fr.wheel.link,
    pile: pileWordsIn('fr'),
  },
  en: {
    title: en.sneakers.title,
    otherLanguage: en.sneakers.otherLanguage,
    unavailable: en.sneakers.unavailable,
    wheel: en.wheel.link,
    pile: pileWordsIn('en'),
  },
};

describe('the page of the pile', () => {
  const page = (
    <LanguageProvider locale="fr">
      <PileStage words={WORDS} />
    </LanguageProvider>
  );

  it('leads back to the wheel in the language of the visitor, before anything else', () => {
    render(page);

    const [first] = screen.getAllByRole('link');
    expect(first).toHaveAccessibleName(fr.wheel.link);
    expect(first).toHaveAttribute('href', '/fr');
  });

  it('has one title for the whole page', () => {
    render(page);

    expect(screen.getAllByRole('heading', { level: 1 }).map(({ textContent }) => textContent)).toEqual([
      fr.sneakers.title,
    ]);
  });

  it('leaves the links of the boxes to their sheets, out of the way of the Tab key', () => {
    render(page);

    for (const { link } of WORDS.fr.pile.boxes)
      if (link) expect(screen.getByRole('link', { name: link.label })).toHaveAttribute('tabindex', '-1');
  });

  it('leaves the link of the talk to the card of the gauge, out of the way of the Tab key', () => {
    render(page);

    expect(screen.getByRole('link', { name: WORDS.fr.pile.controls.watchTalk })).toHaveAttribute('tabindex', '-1');
  });

  it('leaves the address to the card of the empty box, out of the way of the Tab key', () => {
    render(page);
    const card = screen.getByRole('region', { name: WORDS.fr.pile.emptyBox.title });

    const links = screen.getAllByRole('link', { name: WORDS.fr.pile.controls.write });
    const onTheCard = within(card).getByRole('link', { name: WORDS.fr.pile.controls.write });
    expect(onTheCard).not.toHaveAttribute('tabindex');
    for (const inTheWords of links.filter((link) => link !== onTheCard))
      expect(inTheWords).toHaveAttribute('tabindex', '-1');
    expect(links).toHaveLength(2);
  });

  it('changes its language in place', async () => {
    const user = userEvent.setup();
    render(page);

    await user.click(screen.getByRole('link', { name: fr.sneakers.otherLanguage }));

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(en.sneakers.title);
    expect(screen.getByRole('link', { name: en.wheel.link })).toHaveAttribute('href', '/en');
    expect(screen.getByRole('link', { name: en.sneakers.otherLanguage })).toHaveAttribute('href', '/fr/sneakers');
  });
});
