import { describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { writeEachFloor } from '../floorCopy';
import { createTour } from '../tour';
import SpokenTour from './SpokenTour';

const FLOORS_COPY = writeEachFloor((floor, number) => ({
  name: floor,
  fullName: `Floor ${number}, ${floor}`,
  ring: `Ring at ${floor}`,
  opened: `${floor} opens`,
  slammed: `${floor} is slammed`,
}));

describe('SpokenTour', () => {
  it.each([
    ['maximo', 'maximo opens'],
    ['school-42', 'school-42 is slammed'],
  ] as const)('says what the door of %s did', (floor, spoken) => {
    const tour = createTour();
    render(<SpokenTour tour={tour} floors={FLOORS_COPY} />);
    expect(screen.getByRole('status')).toHaveTextContent('Floor 0, maximo');

    act(() => {
      tour.ring(floor);
      for (let frame = 0; frame < 900; frame += 1) tour.advance(1 / 60);
    });

    expect(screen.getByRole('status')).toHaveTextContent(spoken);
  });
});
