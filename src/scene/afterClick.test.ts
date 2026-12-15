import { fireEvent } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type AfterClick, createAfterClick } from './afterClick';

describe('what a browser only allows once a click is over', () => {
  let afterClick: AfterClick;
  const open = vi.fn();

  beforeEach(() => {
    open.mockClear();
    afterClick = createAfterClick();
  });
  afterEach(() => afterClick.stop());

  it('waits for the click of the finger that is down', () => {
    fireEvent.pointerDown(document.body);
    afterClick.run(open);
    fireEvent.pointerUp(document.body);
    expect(open).not.toHaveBeenCalled();

    fireEvent.click(document.body);
    expect(open).toHaveBeenCalledTimes(1);
  });

  it('is done at once for a key, which needs no click', () => {
    afterClick.run(open);

    expect(open).toHaveBeenCalledTimes(1);
  });

  it('is done at once again after a click', () => {
    fireEvent.pointerDown(document.body);
    fireEvent.pointerUp(document.body);
    afterClick.run(open);

    expect(open).toHaveBeenCalledTimes(1);
  });

  it('is forgotten when the finger slid away without a click, whatever is touched next', () => {
    fireEvent.pointerDown(document.body);
    afterClick.run(open);
    fireEvent.pointerUp(document.body);

    fireEvent.pointerDown(document.body);
    fireEvent.pointerUp(document.body);
    fireEvent.click(document.body);

    expect(open).not.toHaveBeenCalled();
  });

  it('is forgotten when the finger starts to scroll', () => {
    fireEvent.pointerDown(document.body);
    afterClick.run(open);
    fireEvent.pointerCancel(document.body);
    fireEvent.click(document.body);

    expect(open).not.toHaveBeenCalled();
  });

  it('is forgotten with the page that asked for it', () => {
    fireEvent.pointerDown(document.body);
    afterClick.run(open);
    afterClick.stop();
    fireEvent.click(document.body);

    expect(open).not.toHaveBeenCalled();
  });
});
