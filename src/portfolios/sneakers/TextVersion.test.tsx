import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EMAIL_ADDRESS, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { routing } from '@/i18n/routing';
import { pileWordsIn } from './pileWords';
import TextVersion from './TextVersion';

describe.each(routing.locales)('the pile told in plain text in %s', (locale) => {
  const pile = pileWordsIn(locale);
  const textVersion = <TextVersion pile={pile} isShown />;
  // Why: the matcher reads the unbreakable spaces of French as plain ones.
  const plain = (text: string) => text.replaceAll('\u00a0', ' ');

  it('names the boxes from the top, then the steps of the gauge, then the empty box', () => {
    render(textVersion);

    expect(screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) => textContent)).toEqual([
      ...pile.boxes.map(({ name }) => name),
      ...pile.steps.map(({ title }) => title),
      pile.emptyBox.name,
    ]);
  });

  it('says everything that a label, a step and the empty box can say', () => {
    const { container } = render(textVersion);

    const said = [
      ...pile.boxes.flatMap(({ line, story, colourway, size }) => [line, story, colourway, size]),
      ...pile.steps.flatMap(({ dates, text }) => [dates, text]),
      pile.emptyBox.line,
      pile.emptyBox.text,
      pile.emptyBox.size,
    ];
    for (const words of said) expect(container).toHaveTextContent(plain(words));
  });

  it('names Volvic, the cat who naps in the empty box', () => {
    const { container } = render(textVersion);

    expect(container).toHaveTextContent(plain(pile.emptyBox.volvic));
    expect(pile.emptyBox.volvic).toMatch(/^Volvic/);
  });

  it('links to the work, to the talk and to the address of Rémy, each by its own name', () => {
    render(textVersion);

    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      PROJECTS.kasten.link,
      PROJECTS['e-commerce'].link,
      PROJECTS['drumn-learn'].link,
      PROJECTS.enigma.link,
      TALK_VIDEO_URL,
      `mailto:${EMAIL_ADDRESS}`,
    ]);
    expect(new Set(links.map(({ textContent }) => textContent)).size).toBe(links.length);
  });
});
