import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FLOORS_COPY } from '../floorCopy.fixture';
import { createTour } from '../tour';
import FloorPanel from './FloorPanel';

const LABELS = { panel: 'Étages', otherLanguage: 'English version', wheel: 'Relancer la roue' };

function renderPanel() {
  const tour = createTour();
  render(
    <NextIntlClientProvider locale="fr" messages={null}>
      <FloorPanel tour={tour} floors={FLOORS_COPY} labels={LABELS} />
    </NextIntlClientProvider>,
  );
  return tour;
}

describe('FloorPanel', () => {
  it('goes straight to a floor from the keyboard, and tells which one it is', async () => {
    const user = userEvent.setup();
    const tour = renderPanel();
    expect(screen.getByRole('button', { current: 'location' })).toHaveAccessibleName('Floor 0, maximo');

    screen.getByRole('button', { name: 'Floor 8, kasten' }).focus();
    await user.keyboard('{Enter}');

    expect(tour.floor.get()).toBe('kasten');
    expect(screen.getByRole('button', { current: 'location' })).toHaveAccessibleName('Floor 8, kasten');
  });

  it('leads to the other language of this portfolio', () => {
    renderPanel();

    const link = screen.getByRole('link', { name: 'English version' });
    expect(link).toHaveAttribute('href', '/en?portfolio=door-to-door');
    expect(link).toHaveAttribute('lang', 'en');
  });

  it('leads to the wheel, and says which portfolio the visitor leaves', () => {
    renderPanel();

    expect(screen.getByRole('link', { name: 'Relancer la roue' })).toHaveAttribute('href', '?leaving=door-to-door');
  });
});
