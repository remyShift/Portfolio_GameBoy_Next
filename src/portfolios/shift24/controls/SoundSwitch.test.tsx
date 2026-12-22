import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { createShopMusic } from '../sound/shopMusic';
import { shopSound } from '../sound/shopSound';
import { createTour } from '../tour';
import SoundSwitch from './SoundSwitch';

it('comes with the scene, and silences the shop', async () => {
  const user = userEvent.setup();
  const tour = createTour();
  render(<SoundSwitch tour={tour} music={createShopMusic(tour, shopSound)} label="Son" />);
  expect(screen.queryByRole('switch')).toBeNull();

  act(() => tour.advance(0));
  expect(screen.getByRole('switch', { name: 'Son' })).toBeChecked();
  await user.click(screen.getByRole('switch', { name: 'Son' }));

  expect(screen.getByRole('switch', { name: 'Son' })).not.toBeChecked();
  expect(shopSound.isOn()).toBe(false);
});

it('comes before the scene too, for who has opened the doors and hears the music', () => {
  const tour = createTour();
  render(<SoundSwitch tour={tour} music={createShopMusic(tour, shopSound)} label="Son" />);

  act(tour.enter);

  expect(screen.getByRole('switch', { name: 'Son' })).toBeInTheDocument();
});
