import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { pileWordsIn } from '../pileWords';
import { scrollTo } from '../stops';
import { createTour } from '../tour';
import StopPile from './StopPile';

const pile = pileWordsIn('fr');

function createScrolledTour() {
  const tour = createTour();
  tour.onScrollRequest(tour.followScroll);
  return tour;
}

describe('the little pile that leads to each stop', () => {
  it('names each stop, from the top of the pile to the empty box', () => {
    render(<StopPile tour={createTour()} pile={pile} />);

    const navigation = screen.getByRole('navigation', { name: pile.controls.stops });
    expect(navigation).toBeInTheDocument();
    expect(screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual([
      pile.controls.top,
      ...pile.boxes.map(({ name }) => name),
      pile.controls.career,
      pile.emptyBox.name,
    ]);
  });

  it('takes the visit to the stop that is pressed', async () => {
    const user = userEvent.setup();
    const tour = createScrolledTour();
    render(<StopPile tour={tour} pile={pile} />);

    await user.click(screen.getByRole('button', { name: 'Enigma' }));

    expect(tour.stop.get()).toBe('enigma');
  });

  it('marks the stop in view', () => {
    const tour = createTour();
    tour.followScroll(scrollTo('kicksfolio'));
    render(<StopPile tour={tour} pile={pile} />);

    expect(screen.getByRole('button', { name: 'KicksFolio' })).toHaveAttribute('aria-current', 'location');
    expect(screen.getByRole('button', { name: 'Kasten' })).not.toHaveAttribute('aria-current');
  });
});
