import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { followHistory, showInstead } from './followHistory';

describe('the buttons of the browser, back and forward', () => {
  const openAgain = vi.fn();
  let stopFollowing = () => {};

  beforeEach(() => openAgain.mockReset());
  afterEach(() => stopFollowing());

  const open = (address: string) => {
    history.replaceState(null, '', address);
    stopFollowing = followHistory(openAgain);
  };
  const goTo = (address: string) => {
    history.replaceState(null, '', address);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };
  const comeBackTo = (address: string, { persisted }: { persisted: boolean }) => {
    history.replaceState(null, '', address);
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted }));
  };

  it('open the wheel again from the portfolio that was under it', () => {
    open('/fr');
    showInstead('gameboy');
    goTo('/fr');

    expect(openAgain).toHaveBeenCalledOnce();
  });

  it('open the wheel again from a portfolio that was reloaded since', () => {
    open('/fr/gameboy');
    goTo('/fr');

    expect(openAgain).toHaveBeenCalledOnce();
  });

  it('open the portfolio again from the wheel', () => {
    open('/fr');
    goTo('/fr/gameboy');

    expect(openAgain).toHaveBeenCalledOnce();
  });

  it('open the wheel again when the browser kept the page as the camera went into another portfolio', () => {
    open('/fr');
    showInstead('door-to-door');
    comeBackTo('/fr', { persisted: true });

    expect(openAgain).toHaveBeenCalledOnce();
  });

  it('leave the page alone when it shows what its address says', () => {
    open('/fr');
    showInstead('gameboy');
    goTo('/en/gameboy');
    goTo('/en/gameboy#top');
    comeBackTo('/fr/gameboy', { persisted: true });

    expect(openAgain).not.toHaveBeenCalled();
  });

  it('have nothing to do with a page that opens', () => {
    open('/fr');
    showInstead('gameboy');
    comeBackTo('/fr', { persisted: false });

    expect(openAgain).not.toHaveBeenCalled();
  });
});
