import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { COVERED_AT_FIRST, useCovered } from './useCovering';

describe('what the cards cover', () => {
  it('is what the mock-up has, until a card is measured', () => {
    const { result } = renderHook(() => useCovered());

    expect(result.current.covered.get()).toEqual(COVERED_AT_FIRST);
  });

  it('tells the scene each time a card covers another part of the screen, for it to frame the pile again', () => {
    const { result } = renderHook(() => useCovered());
    const reframe = vi.fn();
    result.current.covered.subscribe(reframe);

    act(() => {
      result.current.cover.gauge(0.4);
      result.current.cover.gauge(0.4);
      result.current.cover.story(0.5);
    });

    expect(result.current.covered.get()).toEqual({ ...COVERED_AT_FIRST, gauge: 0.4, story: 0.5 });
    expect(reframe).toHaveBeenCalledTimes(2);
  });
});
