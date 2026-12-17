import { describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LanguageProvider from '@/language/LanguageProvider';
import { FLOORS_COPY } from '../floorCopy.fixture';
import { FLOORS } from '../looks';
import { createTour } from '../tour';
import BuildingMenu from './BuildingMenu';

const LABELS = { menu: 'Menu', otherLanguage: 'Version française', wheel: 'Spin the wheel' };

function renderMenu() {
  const user = userEvent.setup();
  const tour = createTour();
  render(
    <LanguageProvider locale="en">
      <BuildingMenu tour={tour} floors={FLOORS_COPY} labels={LABELS} />
      <button type="button">Ring</button>
    </LanguageProvider>,
  );
  return { user, tour, button: screen.getByRole('button', { name: /^Menu/ }) };
}

describe('the menu of the building', () => {
  it('tells the floor, and keeps the others folded until it is opened', async () => {
    const { user, tour, button } = renderMenu();
    expect(button).toHaveAccessibleName('Menu, Floor 0, maximo');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('navigation')).toBeNull();

    act(() => tour.goTo('ada'));
    expect(button).toHaveAccessibleName('Menu, Floor 2, ada');

    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('navigation', { name: 'Menu' })).toBeVisible();
    expect(screen.getByRole('button', { current: 'location' })).toHaveAccessibleName('Floor 2, ada');
  });

  it('lists every floor, the lowest at the bottom, like a lift', async () => {
    const { user, button } = renderMenu();
    await user.click(button);

    const names = screen.getAllByRole('button', { name: /^Floor/ }).map((floor) => floor.getAttribute('aria-label'));
    expect(names).toEqual(FLOORS.map((floor) => FLOORS_COPY[floor].fullName).toReversed());
  });

  it('goes to a floor from the keyboard, folds, and gives the focus back', async () => {
    const { user, tour, button } = renderMenu();
    await user.tab();
    await user.keyboard('{Enter}{Tab}{Tab}{Enter}');

    expect(tour.floor.get()).toBe('kasten');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();
  });

  it('folds with the Escape key, and gives the focus back', async () => {
    const { user, tour, button } = renderMenu();
    await user.click(button);
    await user.tab();
    expect(button).not.toHaveFocus();

    await user.keyboard('{Escape}');

    expect(tour.isMenuOpen.get()).toBe(false);
    expect(button).toHaveFocus();
  });

  it('folds when what is around it is pressed', async () => {
    const { user, tour, button } = renderMenu();
    await user.click(button);

    await user.click(screen.getByTestId('around-the-menu'));

    expect(tour.isMenuOpen.get()).toBe(false);
  });

  it('folds when the focus goes further, and does not hold it back', async () => {
    const { user, tour, button } = renderMenu();
    await user.click(button);

    act(() => screen.getByRole('link', { name: 'Spin the wheel' }).focus());
    await user.tab();

    expect(tour.isMenuOpen.get()).toBe(false);
    expect(screen.getByRole('button', { name: 'Ring' })).toHaveFocus();
  });

  it('leads to the other language of this portfolio, even when the browser keeps no cookie', async () => {
    const { user, button } = renderMenu();
    await user.click(button);

    const link = screen.getByRole('link', { name: 'Version française' });
    expect(link).toHaveAttribute('href', '/fr?portfolio=door-to-door');
    expect(link).toHaveAttribute('lang', 'fr');
  });

  it('changes the language without folding, and leaves the focus on the link, which now leads back', async () => {
    const { user, tour, button } = renderMenu();
    await user.click(button);
    const link = screen.getByRole('link', { name: 'Version française' });

    await user.click(link);

    expect(tour.isMenuOpen.get()).toBe(true);
    expect(link).toHaveFocus();
    expect(link).toHaveAttribute('lang', 'en');
    expect(link).toHaveAttribute('href', '/en?portfolio=door-to-door');
  });

  it('leads to the wheel, and says which portfolio the visitor leaves', async () => {
    const { user, button } = renderMenu();
    await user.click(button);

    expect(screen.getByRole('link', { name: 'Spin the wheel' })).toHaveAttribute('href', '?leaving=door-to-door');
  });
});
