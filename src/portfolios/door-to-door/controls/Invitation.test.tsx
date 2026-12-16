import { describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type Floor } from '../looks';
import { createTour } from '../tour';
import Invitation from './Invitation';

const LABELS = { write: 'Write to me', copy: 'Copy', copied: 'Copied' };

function renderInvitation() {
  const tour = createTour();
  render(<Invitation tour={tour} labels={LABELS} />);
  const ringAt = (floor: Floor, seconds = 10) =>
    act(() => {
      tour.ring(floor);
      for (let frame = 0; frame < seconds * 60; frame += 1) tour.advance(1 / 60);
    });
  return { tour, ringAt };
}

describe('Invitation', () => {
  it('only lets the visitor write once the last door is open', () => {
    const { tour, ringAt } = renderInvitation();
    expect(screen.queryByRole('link')).toBeNull();

    ringAt('maximo');
    expect(screen.queryByRole('link')).toBeNull();

    ringAt('your-place', 1);
    expect(screen.queryByRole('link')).toBeNull();

    ringAt('your-place');
    expect(screen.getByRole('link', { name: 'Write to me' })).toHaveAttribute('href', 'mailto:contact@remy-shift.dev');

    act(() => tour.goDown());
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('shows the address, and copies it for who has no mail app', async () => {
    const user = userEvent.setup();
    const { ringAt } = renderInvitation();
    ringAt('your-place');
    expect(screen.getByText('contact@remy-shift.dev')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Copy' }));

    expect(await navigator.clipboard.readText()).toBe('contact@remy-shift.dev');
    expect(screen.getByRole('button')).toHaveAccessibleName('Copied');
  });
});
