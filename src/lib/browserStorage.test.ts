import { afterEach, describe, expect, it, vi } from 'vitest';
import { keepsCookies } from './browserStorage';

describe('whether the browser keeps cookies', () => {
  afterEach(() => vi.restoreAllMocks());

  it('is tried for real, and the trial leaves nothing behind', () => {
    expect(keepsCookies()).toBe(true);
    expect(document.cookie).toBe('');
  });

  it('is no when the browser drops them in silence, even if it says that it keeps them', () => {
    // Why mocked: no browser of the tests can refuse a cookie.
    vi.spyOn(document, 'cookie', 'set').mockImplementation(() => undefined);

    expect(navigator.cookieEnabled).toBe(true);
    expect(keepsCookies()).toBe(false);
  });
});
