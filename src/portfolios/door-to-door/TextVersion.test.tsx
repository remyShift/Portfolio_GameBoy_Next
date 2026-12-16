import { render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EMAIL_ADDRESS } from '@/content/facts';
import { routing } from '@/i18n/routing';
import { FLOORS_COPY } from './floorCopy.fixture';
import { FLOORS } from './looks';
import { storiesIn } from './stories';
import TextVersion from './TextVersion';

describe.each(routing.locales)('the building told in plain text in %s', (locale) => {
  const stories = storiesIn(locale);
  const floors = { ...FLOORS_COPY };
  for (const floor of FLOORS) floors[floor] = { ...floors[floor], story: stories[floor] };
  const textVersion = (place: 'behind the building' | 'on the page') => (
    <NextIntlClientProvider locale={locale} messages={null}>
      <TextVersion floors={floors} otherLanguage="Other language" isShown={place === 'on the page'} />
    </NextIntlClientProvider>
  );
  const plain = (text: string) => text.replaceAll(' ', ' ');

  it('says everything that the doors can say, from the first to the last', () => {
    const { container } = render(textVersion('behind the building'));

    const said = Object.values(stories).flatMap(({ dates, hook, paragraphs, stack }) => [
      dates,
      hook,
      ...paragraphs,
      ...(stack ? [stack] : []),
    ]);
    for (const words of said) expect(container).toHaveTextContent(plain(words));
    expect(screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) => textContent)).toEqual(FLOORS);
    expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
  });

  it('links to the work, to the other language and to the address of Rémy, each by its own name', () => {
    render(textVersion('behind the building'));

    const links = screen.getAllByRole('link');
    const works = FLOORS.flatMap((floor) => stories[floor].link?.url ?? []);
    // The prefix is there even for English, which tells the site to change the language it remembers.
    const otherPage = `${locale === 'fr' ? '/en' : '/fr'}?portfolio=door-to-door`;
    expect(links.map((link) => link.getAttribute('href'))).toEqual([...works, `mailto:${EMAIL_ADDRESS}`, otherPage]);
    expect(new Set(links.map(({ textContent }) => textContent)).size).toBe(links.length);
  });

  it('keeps the keyboard away from its links only while the building hides them', () => {
    const { rerender } = render(textVersion('behind the building'));
    for (const link of screen.getAllByRole('link')) expect(link).toHaveAttribute('tabindex', '-1');

    rerender(textVersion('on the page'));
    for (const link of screen.getAllByRole('link')) expect(link).not.toHaveAttribute('tabindex');

    expect(renderToString(textVersion('behind the building'))).not.toContain('tabindex');
  });
});
