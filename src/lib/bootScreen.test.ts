import { afterEach, describe, expect, it, vi } from 'vitest';
import { hasSeenBoot, rememberBootSeen } from './bootScreen';

function blockStorage(): void {
  vi.spyOn(window, 'sessionStorage', 'get').mockImplementation(() => {
    throw new DOMException('Access is denied', 'SecurityError');
  });
}

describe('the boot screen', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  it('has not been seen on the first page of a visit', () => {
    expect(hasSeenBoot()).toBe(false);
  });

  it('stays seen for the rest of the visit', () => {
    rememberBootSeen();
    expect(hasSeenBoot()).toBe(true);
  });

  it('counts as not seen when the browser blocks storage', () => {
    blockStorage();
    expect(hasSeenBoot()).toBe(false);
  });

  it('lets the visitor in even when it cannot be remembered', () => {
    blockStorage();
    expect(() => rememberBootSeen()).not.toThrow();
  });
});
