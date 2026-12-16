import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { writeEachFloor } from '../floorCopy';
import { createTour } from '../tour';
import FloorPanel from './FloorPanel';

const FLOORS_COPY = writeEachFloor((floor, number) => ({
  name: floor,
  fullName: `Floor ${number}, ${floor}`,
  ring: `Ring at ${floor}`,
  opened: `${floor} opens`,
  slammed: `${floor} is slammed`,
}));

describe('FloorPanel', () => {
  it('goes straight to a floor from the keyboard, and tells which one it is', async () => {
    const user = userEvent.setup();
    const tour = createTour();
    render(<FloorPanel tour={tour} floors={FLOORS_COPY} label="Floors" />);
    expect(screen.getByRole('button', { current: 'location' })).toHaveAccessibleName('Floor 0, maximo');

    screen.getByRole('button', { name: 'Floor 8, kasten' }).focus();
    await user.keyboard('{Enter}');

    expect(tour.floor.get()).toBe('kasten');
    expect(screen.getByRole('button', { current: 'location' })).toHaveAccessibleName('Floor 8, kasten');
  });
});
