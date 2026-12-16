import { describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createListeners } from '@/scene/listeners';
import { writeEachFloor } from '../floorCopy';
import { type FLOORS } from '../looks';
import type { DoorZones } from '../scene/doorZones';
import { createTour } from '../tour';
import DoorButtons from './DoorButtons';

const FLOORS_COPY = writeEachFloor((floor, number) => ({
  name: floor,
  fullName: `Floor ${number}, ${floor}`,
  ring: `Ring at ${floor}`,
  opened: `${floor} opens`,
  slammed: `${floor} is slammed`,
}));
const ZONE = { left: 10, top: 20, width: 100, height: 200 };

function renderDoors() {
  const tour = createTour();
  const doorZones = createListeners<DoorZones>();
  render(<DoorButtons tour={tour} floors={FLOORS_COPY} closeLabel="Close the door" doorZones={doorZones} />);
  const show = (...floors: (typeof FLOORS)[number][]) =>
    act(() => doorZones.tell(new Map(floors.map((floor) => [floor, ZONE]))));
  return { tour, show };
}

describe('DoorButtons', () => {
  it('only offers the doors that are in view', () => {
    const { show } = renderDoors();
    show('maximo', 'school-42');
    expect(screen.getAllByRole('button')).toHaveLength(2);

    show('ada');
    expect(screen.getByRole('button')).toHaveAccessibleName('Ring at ada');
  });

  it('rings, then offers to close the door once it is open', async () => {
    const user = userEvent.setup();
    const { tour, show } = renderDoors();
    show('maximo');
    await user.click(screen.getByRole('button', { name: 'Ring at maximo' }));

    act(() => {
      for (let frame = 0; frame < 120; frame += 1) tour.advance(1 / 60);
    });

    expect(screen.getByRole('button')).toHaveAccessibleName('Close the door');
  });

  it('rings at the last door as at the others', () => {
    const { tour, show } = renderDoors();
    show('your-place');
    act(() => screen.getByRole('button', { name: 'Ring at your-place' }).click());

    expect(tour.floor.get()).toBe('your-place');
    expect(screen.queryByRole('link')).toBeNull();
  });
});
