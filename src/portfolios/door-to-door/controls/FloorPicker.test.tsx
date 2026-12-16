import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FLOORS } from '../looks';
import { createTour } from '../tour';
import FloorPicker from './FloorPicker';

const LABELS = { up: 'Up', down: 'Down', left: 'Left', right: 'Right', ring: 'Ring' };

describe('FloorPicker', () => {
  it('keeps the focus on the button that led to the last floor', async () => {
    const user = userEvent.setup();
    render(<FloorPicker tour={createTour()} floorNames={[...FLOORS]} labels={LABELS} />);
    const up = screen.getByRole('button', { name: 'Up' });

    up.focus();
    for (let climbs = 0; climbs < FLOORS.length; climbs += 1) await user.keyboard('{Enter}');

    expect(screen.getByRole('status')).toHaveTextContent('9 your-place');
    expect(up).toHaveFocus();
    expect(up).toHaveAttribute('aria-disabled', 'true');
  });
});
