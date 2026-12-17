import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { keepTabIcon } from './tabIcon';

const WHEEL_HEAD = '<link rel="icon" href="/assets/icons/wheel.ico">';
const GAMEBOY = '/assets/icons/gameboy.ico';

describe('the icon of the tab once the visitor has gone in', () => {
  let stopKeeping: () => void;

  beforeEach(() => {
    document.head.innerHTML = WHEEL_HEAD;
    stopKeeping = keepTabIcon(GAMEBOY);
  });

  afterEach(() => stopKeeping());

  const shownIcon = () => document.querySelector('link[rel="icon"]')?.getAttribute('href');

  it('is the one of the portfolio', () => {
    expect(shownIcon()).toBe(GAMEBOY);
  });

  it('stays when the page writes the one of the wheel again, as it does when it opens at once', async () => {
    document.head.innerHTML = WHEEL_HEAD;

    await vi.waitFor(() => expect(shownIcon()).toBe(GAMEBOY));
  });
});
