import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EMAIL_ADDRESS, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { routing } from '@/i18n/routing';
import LanguageProvider from '@/language/LanguageProvider';
import { mountainCopyIn } from './mountain/copy';
import { SHOWN_PROJECTS } from './mountain/mountainScreen';
import { textOf } from './mountain/pages';
import TextVersion from './TextVersion';

describe.each(routing.locales)('the game told in plain text in %s', (locale) => {
  const copy = mountainCopyIn(locale);
  const textVersion = (place: 'behind the console' | 'on the page') => (
    <LanguageProvider locale={locale}>
      <TextVersion copy={copy} isShown={place === 'on the page'} />
    </LanguageProvider>
  );
  const renderText = (place: 'behind the console' | 'on the page') => render(textVersion(place));
  const addresses = () => screen.getAllByRole('link').map((link) => link.getAttribute('href'));

  it('says everything that the screen of the console can say', () => {
    const { container } = renderText('behind the console');

    for (const { title, subtitle, pages } of Object.values(copy.entries)) {
      expect(container).toHaveTextContent(title);
      expect(container).toHaveTextContent(subtitle);
      expect(container).toHaveTextContent(textOf(pages).replaceAll('\u00a0', ' '));
    }
    for (const project of SHOWN_PROJECTS) {
      expect(container).toHaveTextContent(copy.stacks[project]);
      expect(container).toHaveTextContent(textOf(copy.cartridges[project]));
    }
  });

  it('names Volvic, the cat who naps by the tent', () => {
    const { container } = renderText('behind the console');

    expect(container).toHaveTextContent(copy.volvic);
  });

  it('links to the projects, the talk and the email address', () => {
    renderText('behind the console');

    const projectLinks = SHOWN_PROJECTS.flatMap((project) => PROJECTS[project].link ?? []);
    expect(addresses()).toEqual(expect.arrayContaining([...projectLinks, TALK_VIDEO_URL, `mailto:${EMAIL_ADDRESS}`]));
  });

  it('names each link, so that one read alone still tells where it goes', () => {
    renderText('behind the console');

    const names = screen.getAllByRole('link').map((link) => link.textContent);
    expect(new Set(names).size).toBe(names.length);
  });

  it('keeps the keyboard away from its links while the console hides them', () => {
    renderText('behind the console');

    for (const link of screen.getAllByRole('link')) expect(link).toHaveAttribute('tabindex', '-1');
  });

  it('leaves its links to the keyboard in the HTML, which is all that a browser without JavaScript gets', () => {
    expect(renderToString(textVersion('behind the console'))).not.toContain('tabindex');
  });

  it('gives its links back to the keyboard once it is on the page', () => {
    renderText('on the page');

    for (const link of screen.getAllByRole('link')) expect(link).not.toHaveAttribute('tabindex');
  });

  it('leaves the main heading to the page', () => {
    renderText('on the page');

    expect(screen.queryByRole('heading', { level: 1 })).toBeNull();
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(5);
  });
});
