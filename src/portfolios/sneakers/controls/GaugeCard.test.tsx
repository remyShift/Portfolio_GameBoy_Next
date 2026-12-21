import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TALK_VIDEO_URL } from '@/content/facts';
import { routing } from '@/i18n/routing';
import type { MeasuredStep } from '../gaugeCursor';
import { pileWordsIn } from '../pileWords';
import { scrollTo, type Stop } from '../stops';
import { createTour } from '../tour';
import GaugeCard from './GaugeCard';

const PILE_WORDS = pileWordsIn('fr');
const { controls } = PILE_WORDS;
// Why: the matcher reads the unbreakable spaces of French as plain ones.
const plain = (text: string) => text.replaceAll('\u00a0', ' ');

function renderAt(stop: Stop, pile = PILE_WORDS) {
  const tour = createTour();
  tour.followScroll(scrollTo(stop));
  render(<GaugeCard tour={tour} pile={pile} onCover={vi.fn()} />);
  return tour;
}

function wordsOf(step: MeasuredStep) {
  return PILE_WORDS.steps.find(({ id }) => id === step)!;
}

describe('the card of the gauge', () => {
  it('tells the step where the cursor stands: its dates, its title and its text', () => {
    const tour = renderAt('gauge');

    act(() => tour.gauge.touch(60));

    const { dates, title, text } = wordsOf('spash');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(plain(title));
    expect(screen.getByText(plain(dates))).toBeVisible();
    expect(screen.getByText(plain(text))).toBeVisible();
  });

  it('says the step aloud each time it changes', () => {
    const tour = renderAt('gauge');

    act(() => tour.gauge.goForward());

    const said = screen.getByText(plain(wordsOf('first-piscine').text)).closest('[aria-live="polite"]');
    expect(said).toHaveTextContent(plain(wordsOf('first-piscine').title));
  });

  it('goes to the next step and back with its arrows', async () => {
    const user = userEvent.setup();
    const tour = renderAt('gauge');

    await user.click(screen.getByRole('button', { name: controls.nextStep }));
    await user.click(screen.getByRole('button', { name: controls.nextStep }));
    await user.click(screen.getByRole('button', { name: controls.previousStep }));

    expect(tour.gauge.step.get()).toBe('first-piscine');
  });

  it('has no step before the first one', () => {
    renderAt('gauge');

    expect(screen.getByRole('button', { name: controls.previousStep })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('button', { name: controls.nextStep })).not.toHaveAttribute('aria-disabled', 'true');
  });

  it('has no step after the last one, the talk, which leads to its video instead of saying how to measure', () => {
    const tour = renderAt('gauge');

    act(() => tour.gauge.touch(100));

    expect(screen.getByRole('button', { name: controls.nextStep })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('link', { name: controls.watchTalk })).toHaveAttribute('href', TALK_VIDEO_URL);
    expect(screen.queryByText(controls.measure)).not.toBeInTheDocument();
  });

  it('keeps the focus on an arrow that leads nowhere any more, which does nothing', async () => {
    const user = userEvent.setup();
    const tour = renderAt('gauge');
    const next = screen.getByRole('button', { name: controls.nextStep });
    next.focus();

    for (let presses = 0; presses < 10; presses += 1) await user.keyboard('{Enter}');

    expect(tour.gauge.step.get()).toBe('talk');
    expect(next).toHaveFocus();
  });

  it('gives the focus to the arrow back when the link to the talk goes, as the cursor steps back from it', () => {
    const tour = renderAt('gauge');
    act(() => tour.gauge.touch(100));
    screen.getByRole('link', { name: controls.watchTalk }).focus();

    act(() => tour.gauge.goBack());

    expect(screen.getByRole('button', { name: controls.previousStep })).toHaveFocus();
  });

  it('says how to measure at every other step', () => {
    renderAt('gauge');

    expect(screen.getByText(controls.measure)).toBeVisible();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('is out of reach away from the gauge', () => {
    renderAt('empty-box');

    expect(screen.getByRole('region', { name: controls.career })).toHaveAttribute('inert');
  });

  it.each(routing.locales)('names its arrows in %s', (locale) => {
    const { controls: named } = pileWordsIn(locale);
    renderAt('gauge', pileWordsIn(locale));

    expect(screen.getByRole('button', { name: named.previousStep })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: named.nextStep })).toBeInTheDocument();
  });
});
