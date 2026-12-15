import { afterEach, describe, expect, it, vi } from 'vitest';
import { followAbsence } from './followAbsence';

describe('a visitor who looks elsewhere', () => {
  afterEach(() => vi.restoreAllMocks());

  function countAbsences() {
    const absences = { count: 0 };
    const stopFollowing = followAbsence(() => {
      absences.count += 1;
    });
    return { absences, stopFollowing };
  }

  it('is noticed when the window loses the focus', () => {
    const { absences, stopFollowing } = countAbsences();
    window.dispatchEvent(new Event('blur'));
    stopFollowing();
    window.dispatchEvent(new Event('blur'));

    expect(absences.count).toBe(1);
  });

  it('is noticed when the tab is hidden, not when it comes back', () => {
    const { absences, stopFollowing } = countAbsences();
    const visibility = vi.spyOn(document, 'visibilityState', 'get');

    visibility.mockReturnValue('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    visibility.mockReturnValue('visible');
    document.dispatchEvent(new Event('visibilitychange'));
    stopFollowing();

    expect(absences.count).toBe(1);
  });
});
