import { createRef } from 'react';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { PROJECTS } from '@/content/facts';
import { shopWordsIn } from '../shopWords';
import { createTourOfTheOpenShop } from '../openShop.fixture';
import { scrollTo, type Stop } from '../stops';
import FridgeControls from './FridgeControls';
import ProductSheet from './ProductSheet';

const SHOP = shopWordsIn('fr');
const [kasten] = SHOP.products;
// Why: the matcher reads the unbreakable spaces of French as plain ones.
const plain = (text: string) => text.replaceAll('\u00a0', ' ');

// Why: jsdom has no modal dialogs. What the browser does with them, the focus and the Escape key, is checked by hand.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.open = true;
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  });
});

/** The buttons and the sheet of the shop, the visit at a stop. */
function renderAt(stop: Stop) {
  const visit = renderBeforeTheSceneAt(stop);
  act(() => visit.tour.advance(0));
  return visit;
}

function renderBeforeTheSceneAt(stop: Stop) {
  const tour = createTourOfTheOpenShop();
  const onClosed = vi.fn();
  render(
    <>
      <FridgeControls tour={tour} shop={SHOP} buttonRef={createRef()} />
      <ProductSheet tour={tour} shop={SHOP} sheetRef={createRef()} onClosed={onClosed} />
    </>,
  );
  const letItMove = () => act(() => Array.from({ length: 90 }).forEach(() => tour.advance(1 / 60)));
  act(() => tour.followScroll(scrollTo(stop)));
  return { tour, letItMove, onClosed };
}

const openButton = () => screen.queryByRole('button', { name: /^Ouvrir la porte/ });

describe('in front of a fridge', () => {
  it('says to rub the glass, then what is behind it', () => {
    const { tour } = renderAt('kasten');
    expect(screen.getByText(SHOP.controls.wipe)).toBeInTheDocument();

    act(() => tour.wipe('kasten', 2));

    expect(screen.queryByText(SHOP.controls.wipe)).toBeNull();
    expect(screen.getByText(kasten!.koreanKind)).toBeInTheDocument();
  });

  it('has a button that opens it, with the name of its project', async () => {
    const { tour } = renderAt('kasten');

    await userEvent.click(screen.getByRole('button', { name: 'Ouvrir la porte (Kasten)' }));

    expect(tour.opening()).toMatchObject({ project: 'kasten', phase: 'opening' });
  });

  it('has nothing to rub or to open until the scene is there', () => {
    renderBeforeTheSceneAt('kasten');

    expect(openButton()).toBeNull();
    expect(screen.queryByText(SHOP.controls.wipe)).toBeNull();
  });

  it('has nothing to rub or to open while the visitor is still going in', () => {
    const { tour } = renderAt('street');

    act(() => tour.followScroll(scrollTo('kasten') * 0.7));

    expect(openButton()).toBeNull();
    expect(screen.queryByText(SHOP.controls.wipe)).toBeNull();
  });

  it.each(['street', 'till'] as const)('has nothing to open at %s', (stop) => {
    renderAt(stop);

    expect(openButton()).toBeNull();
  });
});

describe('the sheet of a product', () => {
  it('tells the story of the project, with its link', async () => {
    const { letItMove } = renderAt('kasten');

    await userEvent.click(openButton()!);
    letItMove();

    const sheet = screen.getByRole('dialog', { name: 'Kasten' });
    expect(sheet).toHaveTextContent(plain(kasten!.story));
    expect(sheet).toHaveTextContent(kasten!.stacks);
    const link = within(sheet).getByRole('link', { name: 'Voir le code de Kasten' });
    expect(link).toHaveAttribute('href', PROJECTS.kasten.link);
    expect(link).toHaveTextContent(/^Voir le code$/);
  });

  it('puts the product back, and gives the focus back once', async () => {
    const { tour, letItMove, onClosed } = renderAt('kasten');
    await userEvent.click(openButton()!);
    letItMove();

    await userEvent.click(screen.getByRole('button', { name: SHOP.controls.close }));
    letItMove();

    expect(tour.opening()).toEqual({ phase: 'shut' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onClosed).toHaveBeenCalledTimes(1);
  });
});
