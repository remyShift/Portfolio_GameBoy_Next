import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keepInTab } from './tab';

const WHEEL_HEAD = '<title>The wheel</title><link rel="icon" href="/assets/icons/wheel.ico">';
const GAMEBOY = { title: 'The GameBoy', icon: '/assets/icons/gameboy.ico' };

describe('the tab of a page once the visitor has gone in', () => {
  let stopKeeping: () => void;

  beforeEach(() => {
    document.head.innerHTML = WHEEL_HEAD;
    stopKeeping = keepInTab(GAMEBOY);
  });

  afterEach(() => stopKeeping());

  it('takes the title and the icon of the portfolio', () => {
    expect(shownInTab()).toEqual(GAMEBOY);
  });

  it('keeps them when the page writes those of the wheel again, as it does when it opens at once', async () => {
    document.head.innerHTML = WHEEL_HEAD;

    await vi.waitFor(() => expect(shownInTab()).toEqual(GAMEBOY));
  });

  it('lets the next page have its own, such as the one in the other language', async () => {
    document.title = 'La GameBoy';
    await Promise.resolve();

    expect(document.title).toBe('La GameBoy');
  });
});

function shownInTab() {
  return { title: document.title, icon: document.querySelector('link[rel="icon"]')?.getAttribute('href') };
}
