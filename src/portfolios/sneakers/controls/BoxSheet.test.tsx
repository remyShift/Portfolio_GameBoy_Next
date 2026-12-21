import { createRef } from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { BoxInThePile } from '../pile';
import { pileWordsIn } from '../pileWords';
import { scrollTo } from '../stops';
import { createTour } from '../tour';
import BoxSheet from './BoxSheet';
import OpenBox from './OpenBox';

const PILE_WORDS = pileWordsIn('fr');

// Why: jsdom has no modal dialogs. What the browser does with them, the focus and the Escape key, is checked by hand.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.open = true;
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  });
});

/** The button and the sheet of a pile that has landed, the visit at a box. */
function renderAt(box: BoxInThePile) {
  const tour = createTour();
  const onClosed = vi.fn();
  const buttonRef = createRef<HTMLButtonElement>();
  render(
    <>
      <OpenBox tour={tour} pile={PILE_WORDS} buttonRef={buttonRef} />
      <BoxSheet tour={tour} pile={PILE_WORDS} sheetRef={createRef()} onCover={vi.fn()} onClosed={onClosed} />
    </>,
  );
  const advance = (seconds: number) =>
    act(() => {
      for (let image = 0; image < seconds * 60; image += 1) tour.advance(1 / 60);
    });
  act(() => {
    tour.arrive();
    tour.followScroll(scrollTo(box));
  });
  advance(3);
  return { tour, advance, onClosed };
}

describe('the button that opens a box', () => {
  it('names the box in view, and opens it', async () => {
    const user = userEvent.setup();
    const { tour } = renderAt('e-commerce');

    await user.click(screen.getByRole('button', { name: "Ouvrir la boîte Oli's Lab" }));

    expect(tour.opening()).toMatchObject({ box: 'e-commerce', phase: 'opening' });
  });

  it('waits for the boxes to land', () => {
    const tour = createTour();
    render(<OpenBox tour={tour} pile={PILE_WORDS} buttonRef={createRef()} />);

    act(() => {
      tour.arrive();
      tour.followScroll(scrollTo('kasten'));
    });

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('is not there at the top of the pile', () => {
    const tour = createTour();
    render(<OpenBox tour={tour} pile={PILE_WORDS} buttonRef={createRef()} />);

    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('the sheet of an open box', () => {
  it('tells its name, its colourway and its story, with its link', async () => {
    const user = userEvent.setup();
    const { advance } = renderAt('kasten');
    await user.click(screen.getByRole('button', { name: /Kasten/ }));
    advance(3);

    const sheet = screen.getByRole('dialog', { name: 'Kasten' });
    const [kasten] = PILE_WORDS.boxes;
    for (const words of [kasten!.colourway, kasten!.story]) expect(sheet.textContent).toContain(words);
    expect(within(sheet).getByRole('link', { name: kasten!.link!.label })).toHaveAttribute('href', kasten!.link!.url);
  });

  it('has no link for KicksFolio, which is not online', async () => {
    const user = userEvent.setup();
    const { advance } = renderAt('kicksfolio');
    await user.click(screen.getByRole('button', { name: /KicksFolio/ }));
    advance(3);

    expect(within(screen.getByRole('dialog')).queryByRole('link')).toBeNull();
  });

  it('puts the box back with its button, then gives the focus back to the one that opened it', async () => {
    const user = userEvent.setup();
    const { tour, advance, onClosed } = renderAt('enigma');
    await user.click(screen.getByRole('button', { name: /Enigma/ }));
    advance(3);

    await user.click(screen.getByRole('button', { name: PILE_WORDS.controls.close }));

    expect(tour.opening()).toMatchObject({ phase: 'closing' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onClosed).toHaveBeenCalled();
  });

  it('puts the box back when the browser closes it by itself, for the Escape key', async () => {
    const user = userEvent.setup();
    const { tour, advance } = renderAt('enigma');
    await user.click(screen.getByRole('button', { name: /Enigma/ }));
    advance(3);

    fireEvent(screen.getByRole('dialog'), new Event('close'));

    expect(tour.opening()).toMatchObject({ phase: 'closing' });
  });
});
