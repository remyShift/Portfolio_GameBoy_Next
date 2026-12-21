import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EMAIL_ADDRESS } from '@/content/facts';
import { pileWordsIn } from '../pileWords';
import { scrollTo, type Stop } from '../stops';
import { createTour } from '../tour';
import EmptyBoxCard from './EmptyBoxCard';

const PILE_WORDS = pileWordsIn('fr');
const { controls, emptyBox } = PILE_WORDS;
// Why: the matcher reads the unbreakable spaces of French as plain ones.
const plain = (text: string) => text.replaceAll('\u00a0', ' ');

function renderAt(stop: Stop) {
  const tour = createTour();
  tour.followScroll(scrollTo(stop));
  render(<EmptyBoxCard tour={tour} pile={PILE_WORDS} onCover={vi.fn()} />);
}

/**
 * The clipboard of the browser, which a test cannot reach: it is the boundary of the page. Why after `userEvent.setup`:
 * it puts its own clipboard in the browser.
 */
function giveTheBrowserAClipboard(clipboard: Pick<Clipboard, 'writeText'> | undefined) {
  Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true });
}

afterEach(() => {
  Reflect.deleteProperty(navigator, 'clipboard');
});

describe('the card of the empty box', () => {
  it('says that the box is for the visitor, from when Rémy is available, and where to write', () => {
    renderAt('empty-box');

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(emptyBox.title);
    expect(screen.getByRole('region', { name: emptyBox.title })).toHaveTextContent(plain(emptyBox.text));
  });

  it('gives the address whole, to be selected', () => {
    renderAt('empty-box');

    expect(screen.getByText(EMAIL_ADDRESS)).toHaveClass('select-all');
  });

  it('opens an email to Rémy', () => {
    renderAt('empty-box');

    expect(screen.getByRole('link', { name: controls.write })).toHaveAttribute('href', `mailto:${EMAIL_ADDRESS}`);
  });

  it('copies the address, and says so', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    const user = userEvent.setup();
    giveTheBrowserAClipboard({ writeText });
    renderAt('empty-box');

    await user.click(screen.getByRole('button', { name: controls.copy }));

    expect(writeText).toHaveBeenCalledWith(EMAIL_ADDRESS);
    expect(screen.getByRole('button', { name: controls.copied })).toBeInTheDocument();
  });

  it('says that the browser refused to copy, rather than pretend', async () => {
    const user = userEvent.setup();
    giveTheBrowserAClipboard({ writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')) });
    renderAt('empty-box');

    await user.click(screen.getByRole('button', { name: controls.copy }));

    expect(screen.getByRole('button', { name: controls.copyRefused })).toBeInTheDocument();
  });

  it('says the same in a browser without a clipboard', async () => {
    const user = userEvent.setup();
    giveTheBrowserAClipboard(undefined);
    renderAt('empty-box');

    await user.click(screen.getByRole('button', { name: controls.copy }));

    expect(screen.getByRole('button', { name: controls.copyRefused })).toBeInTheDocument();
  });

  it('is out of reach anywhere else', () => {
    renderAt('gauge');

    expect(screen.getByRole('region', { name: emptyBox.title })).toHaveAttribute('inert');
  });
});
