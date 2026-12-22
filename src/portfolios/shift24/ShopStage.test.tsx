import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { EMAIL_ADDRESS, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import LanguageProvider from '@/language/LanguageProvider';
/* eslint-disable no-restricted-imports -- messages/ sits at the root, outside src/ and its @/ alias */
import en from '../../../messages/en.json';
import fr from '../../../messages/fr.json';
/* eslint-enable no-restricted-imports -- only these two imports leave the folder */
import ShopStage from './ShopStage';
import { shopWordsIn } from './shopWords';
import { shopSound } from './sound/shopSound';

const WORDS = {
  fr: {
    title: fr.shift24.title,
    unavailable: fr.shift24.unavailable,
    otherLanguage: fr.shift24.otherLanguage,
    wheel: fr.wheel.link,
    shop: shopWordsIn('fr'),
  },
  en: {
    title: en.shift24.title,
    unavailable: en.shift24.unavailable,
    otherLanguage: en.shift24.otherLanguage,
    wheel: en.wheel.link,
    shop: shopWordsIn('en'),
  },
};
const { products, ticket } = WORDS.fr.shop;
// Why: the matcher reads the unbreakable spaces of French as plain ones.
const plain = (text: string) => text.replaceAll('\u00a0', ' ');

// Why: jsdom has no layout, nothing to scroll into view, and plays no sound.
beforeAll(() => {
  shopSound.switchTo(false);
  Element.prototype.scrollIntoView = vi.fn();
});

describe('the page of the shop', () => {
  const page = (
    <LanguageProvider locale="fr">
      <ShopStage words={WORDS} />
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
      fr.shift24.title,
    ]);
  });

  it('tells the products from the door, then the ticket', () => {
    render(page);

    expect(screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) => textContent)).toEqual([
      ...products.map(({ name }) => name),
      ticket.career,
      ticket.projects,
    ]);
  });

  it('says everything that a door and the ticket can say', () => {
    const { container } = render(page);

    const said = [
      ...products.flatMap(({ kind, koreanKind, story, stacks }) => [kind, koreanKind, story, stacks]),
      ...ticket.steps.flatMap(({ title, years, text }) => [title, years, text]),
      ticket.availability,
      ticket.volvic,
      EMAIL_ADDRESS,
    ];
    for (const words of said) expect(container).toHaveTextContent(plain(words));
  });

  it('leaves the links of the products to their doors, out of the way of the Tab key', () => {
    render(page);

    for (const { link } of products)
      if (link) expect(screen.getByRole('link', { name: link.label })).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('link', { name: WORDS.fr.shop.controls.write })).not.toHaveAttribute('tabindex');
  });

  it('links to the work, to the talk and to the address of Rémy', () => {
    render(page);

    expect(
      screen
        .getAllByRole('link')
        .slice(2)
        .map((link) => link.getAttribute('href')),
    ).toEqual([
      PROJECTS.kasten.link,
      PROJECTS['e-commerce'].link,
      PROJECTS['drumn-learn'].link,
      PROJECTS.enigma.link,
      TALK_VIDEO_URL,
      `mailto:${EMAIL_ADDRESS}`,
    ]);
  });

  it('opens the shop from the street, with a button that goes once it is done', async () => {
    const user = userEvent.setup();
    render(page);

    screen.getByRole('button', { name: WORDS.fr.shop.controls.enter }).focus();
    await user.keyboard('{Enter}');

    expect(screen.queryByRole('button', { name: WORDS.fr.shop.controls.enter })).toBeNull();
    // Why: the focus would go back to the top of the page with the button that has it.
    expect(screen.getByRole('button', { name: WORDS.fr.shop.controls.career })).toHaveFocus();
  });

  it('lets the shop be heard from the press that opens it, even before the scene is drawn', () => {
    const contextMade = vi.fn();
    vi.stubGlobal('AudioContext', silentAudioContext(contextMade));
    shopSound.switchTo(true);
    render(page);

    fireEvent.click(screen.getByRole('button', { name: WORDS.fr.shop.controls.enter }));

    // Why at once: a phone stays mute for the whole visit when the context is made after the press.
    expect(contextMade).toHaveBeenCalledOnce();
    shopSound.switchTo(false);
    vi.unstubAllGlobals();
  });

  it('opens the shop for the Tab key too, which goes to the ticket', async () => {
    const user = userEvent.setup();
    render(page);
    screen.getByRole('button', { name: WORDS.fr.shop.controls.career }).focus();

    await user.tab();

    expect(screen.getByRole('link', { name: WORDS.fr.shop.controls.watchTalk })).toHaveFocus();
    expect(screen.queryByRole('button', { name: WORDS.fr.shop.controls.enter })).toBeNull();
  });

  it('copies the address, and says so', async () => {
    const user = userEvent.setup();
    render(page);

    await user.click(screen.getByRole('button', { name: WORDS.fr.shop.controls.copy }));

    expect(await navigator.clipboard.readText()).toBe(EMAIL_ADDRESS);
    expect(screen.getByRole('button', { name: WORDS.fr.shop.controls.copied })).toBeInTheDocument();
  });

  it('changes its language in place', async () => {
    const user = userEvent.setup();
    render(page);

    await user.click(screen.getByRole('link', { name: fr.shift24.otherLanguage }));

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(en.shift24.title);
    expect(screen.getByRole('link', { name: en.shift24.otherLanguage })).toHaveAttribute('href', '/fr/shift24');
  });
});

/** What a browser plays sounds with, which jsdom does not have: takes everything and plays nothing. */
function silentAudioContext(onMade: () => void) {
  const anything: unknown = new Proxy(() => undefined, {
    get: (_, key) => (key === Symbol.toPrimitive ? () => 0 : anything),
    set: () => true,
    apply: () => anything,
  });
  return function AudioContext() {
    onMade();
    return anything;
  };
}
