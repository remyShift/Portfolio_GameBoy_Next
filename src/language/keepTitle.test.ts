import { describe, expect, it, vi } from 'vitest';
import { keepTitle } from './keepTitle';

describe('the title of the tab', () => {
  it('is the one of what the visitor looks at', () => {
    const stopKeeping = keepTitle('La GameBoy');

    expect(document.title).toBe('La GameBoy');
    stopKeeping();
  });

  it('stays when the page writes the one that it came with again, as it may while it opens', async () => {
    const stopKeeping = keepTitle('La GameBoy');

    document.head.innerHTML = '<title>The wheel</title>';

    await vi.waitFor(() => expect(document.title).toBe('La GameBoy'));
    stopKeeping();
  });

  it('is free again once nothing keeps it, for the one of another language', async () => {
    keepTitle('La GameBoy')();

    document.title = 'The GameBoy';
    await Promise.resolve();

    expect(document.title).toBe('The GameBoy');
  });
});
