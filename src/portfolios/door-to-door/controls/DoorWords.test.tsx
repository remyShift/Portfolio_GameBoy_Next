import { beforeAll, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FLOORS_COPY } from '../floorCopy.fixture';
import type { Floor } from '../looks';
import { createTour } from '../tour';
import DoorWords from './DoorWords';

const LABELS = {
  readMore: 'Read more',
  closeStory: 'Close',
  invitation: { write: 'Write to me', copy: 'Copy', copied: 'Copied' },
};

// Why: jsdom lays nothing out, so a sheet has no size there: it is a point at the top left of the screen.
const ON_THE_SHEET = { clientX: 0, clientY: 0 };
const AROUND_THE_SHEET = { clientX: 50, clientY: 50 };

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

function renderWords() {
  const tour = createTour();
  render(<DoorWords tour={tour} floors={FLOORS_COPY} labels={LABELS} />);
  const ringAt = (floor: Floor, seconds = 12) =>
    act(() => {
      tour.ring(floor);
      for (let frame = 0; frame < seconds * 60; frame += 1) tour.advance(1 / 60);
    });
  return { tour, ringAt };
}

describe('the words of a door', () => {
  it.each(['maximo', 'school-42', 'your-place'] as const)('show the hook of %s once it has answered', (floor) => {
    const { tour, ringAt } = renderWords();
    ringAt(floor, 0.5);
    expect(screen.queryByText(FLOORS_COPY[floor].story.hook)).toBeNull();

    ringAt(floor);
    expect(screen.getByText(FLOORS_COPY[floor].story.hook)).toBeVisible();

    act(() => tour.goTo('kasten'));
    expect(screen.queryByText(FLOORS_COPY[floor].story.hook)).toBeNull();
  });

  it('open the whole story on a sheet, with its link', async () => {
    const user = userEvent.setup();
    const { ringAt } = renderWords();
    ringAt('kasten');
    expect(screen.queryByRole('dialog')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Read more, kasten' }));

    const sheet = screen.getByRole('dialog', { name: 'kasten' });
    const { paragraphs, link, stack } = FLOORS_COPY.kasten.story;
    for (const words of [...paragraphs, stack]) expect(sheet).toHaveTextContent(words ?? '');
    expect(within(sheet).getByRole('link')).toHaveAttribute('href', link?.url);
  });

  it('close the sheet with its button, and from around it, but not from what is written there', async () => {
    const user = userEvent.setup();
    const { tour, ringAt } = renderWords();
    ringAt('ada');

    act(tour.openSheet);
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();

    act(tour.openSheet);
    await user.click(within(screen.getByRole('dialog')).getByRole('heading'));
    expect(tour.reading.get()?.isSheetOpen).toBe(true);

    await user.pointer({ keys: '[MouseLeft]', target: screen.getByRole('dialog'), coords: AROUND_THE_SHEET });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('keep the sheet open when a selection of its text ends around it, or when its edge is pressed', async () => {
    const user = userEvent.setup();
    const { tour, ringAt } = renderWords();
    ringAt('ada');
    act(tour.openSheet);
    const sheet = screen.getByRole('dialog');

    await user.pointer([
      { keys: '[MouseLeft>]', target: within(sheet).getByRole('heading'), coords: ON_THE_SHEET },
      { keys: '[/MouseLeft]', target: sheet, coords: AROUND_THE_SHEET },
    ]);
    fireEvent.click(sheet, AROUND_THE_SHEET);
    expect(tour.reading.get()?.isSheetOpen).toBe(true);

    await user.pointer({ keys: '[MouseLeft]', target: sheet, coords: ON_THE_SHEET });
    expect(tour.reading.get()?.isSheetOpen).toBe(true);
  });

  it('know when the browser closes the sheet by itself, for the Escape key', () => {
    const { tour, ringAt } = renderWords();
    ringAt('ada');
    act(tour.openSheet);

    fireEvent(screen.getByRole('dialog'), new Event('close'));

    expect(tour.reading.get()).toEqual({ floor: 'ada', isSheetOpen: false });
  });
});

describe('the words of the last door', () => {
  it('are the only ones with the address of Rémy', () => {
    const { tour, ringAt } = renderWords();
    ringAt('maximo');
    expect(screen.queryByRole('link')).toBeNull();

    ringAt('your-place');
    expect(screen.getByRole('link', { name: 'Write to me' })).toHaveAttribute('href', 'mailto:contact@remy-shift.dev');

    act(() => tour.goDown());
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('have nothing more to read than their hook', () => {
    const { ringAt } = renderWords();
    ringAt('your-place');

    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.getByRole('button')).toHaveAccessibleName('Copy');
  });

  it('show the address, and copy it for who has no mail app', async () => {
    const user = userEvent.setup();
    const { ringAt } = renderWords();
    ringAt('your-place');
    expect(screen.getByText('contact@remy-shift.dev')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Copy' }));

    expect(await navigator.clipboard.readText()).toBe('contact@remy-shift.dev');
    expect(screen.getByRole('button', { name: 'Copied' })).toBeVisible();
  });
});
