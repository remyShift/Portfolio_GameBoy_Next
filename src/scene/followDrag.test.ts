import { fireEvent } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { type Drag, followDrag } from './followDrag';

type PointerType = 'mouse' | 'touch' | 'pen';

describe('dragging a scene', () => {
  let stage: HTMLElement;
  let canvas: HTMLElement;
  let button: HTMLElement;
  let happened: (Drag | 'held' | 'let go')[];
  let isDraggable: boolean;
  let stopFollowing: () => void;

  beforeEach(() => {
    // jsdom captures no pointer.
    Object.assign(HTMLElement.prototype, { setPointerCapture: () => {} });
    document.body.innerHTML = '<div><canvas></canvas><button></button><i data-keeps-pointer><b></b></i></div>';
    stage = find('div');
    canvas = find('canvas');
    button = find('button');
    happened = [];
    isDraggable = true;
    stopFollowing = followDrag(stage, {
      canDrag: () => isDraggable,
      onHold: () => happened.push('held'),
      onDrag: (drag) => happened.push(drag),
      onLetGo: () => happened.push('let go'),
    });
  });
  afterEach(() => stopFollowing());

  const find = (selector: string) => {
    const element = document.querySelector<HTMLElement>(selector);
    if (!element) throw new Error(`No ${selector}`);
    return element;
  };
  const pointer = (pointerType: PointerType) => ({ pointerId: 1, isPrimary: true, button: 0, pointerType });
  const press = (element: HTMLElement, type: PointerType) =>
    fireEvent.pointerDown(element, { ...pointer(type), clientX: 100, clientY: 100 });
  const moveTo = (x: number, y: number, type: PointerType) =>
    fireEvent.pointerMove(stage, { ...pointer(type), clientX: 100 + x, clientY: 100 + y });
  const letGo = (type: PointerType) => fireEvent.pointerUp(stage, pointer(type));

  /** Whether the browser may do what it wants with the finger that moves. */
  const canPageScroll = () => fireEvent.touchMove(stage);

  it('follows the mouse from the first pixel until it lets go', () => {
    press(canvas, 'mouse');
    moveTo(1, 2, 'mouse');
    moveTo(5, 2, 'mouse');
    letGo('mouse');
    moveTo(50, 50, 'mouse');

    expect(happened).toEqual(['held', { x: 1, y: 2 }, { x: 4, y: 0 }, 'let go']);
  });

  it.each(['touch', 'pen'] as const)('leaves the %s that starts up or down to the page', (type) => {
    press(canvas, type);
    moveTo(1, -1, type);
    moveTo(3, -8, type);
    moveTo(60, -8, type);
    letGo(type);

    expect(happened).toEqual(['held', 'let go']);
  });

  it('keeps the finger that starts sideways, wherever it goes then', () => {
    press(canvas, 'touch');
    moveTo(1, 0, 'touch');
    expect(canPageScroll()).toBe(true);
    moveTo(8, 2, 'touch');
    expect(canPageScroll()).toBe(false);
    moveTo(10, 60, 'touch');
    expect(canPageScroll()).toBe(false);
    letGo('touch');

    expect(happened).toEqual(['held', { x: 8, y: 2 }, { x: 2, y: 58 }, 'let go']);
    expect(canPageScroll()).toBe(true);
  });

  it.each(['mouse', 'touch'] as const)('waits on a button for the %s to slide further than a tap', (type) => {
    press(button, type);
    moveTo(6, 0, type);
    expect(happened).toEqual(['held']);
    moveTo(14, 0, type);

    expect(happened).toEqual(['held', { x: 14, y: 0 }]);
  });

  it('leaves the pointer to what keeps it', () => {
    press(find('b'), 'mouse');
    moveTo(50, 0, 'mouse');

    expect(happened).toEqual([]);
  });

  it('leaves a scene that cannot be dragged alone', () => {
    isDraggable = false;
    press(canvas, 'touch');
    moveTo(50, 0, 'touch');

    expect(happened).toEqual([]);
    expect(canPageScroll()).toBe(true);
  });

  it('lets go of the finger that the browser takes back', () => {
    press(canvas, 'touch');
    fireEvent.pointerCancel(canvas, pointer('touch'));
    moveTo(50, 0, 'touch');

    expect(happened).toEqual(['held', 'let go']);
  });
});
