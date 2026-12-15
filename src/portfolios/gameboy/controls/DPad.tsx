import type { MouseEvent } from 'react';
import type { Buttons, Direction } from '../buttons';
import { directionUnder } from '../dpad';
import { holdWithPointer, WITHOUT_FOCUS_NOR_MENU } from './holdWithPointer';
import { FOCUS_RING, HELD, SCROLLED_OVER, TOUCH_ZONE } from './styles';

interface DPadProps {
  buttons: Buttons;
  isReadyToPlay: boolean;
  labels: Record<Direction, string>;
  style: React.CSSProperties;
}

const MIDDLE = 0.5;
const ARMS: [Direction, string][] = [
  ['up', 'inset-x-1/3 top-0'],
  ['left', 'inset-y-1/3 left-0'],
  ['right', 'inset-y-1/3 right-0'],
  ['down', 'inset-x-1/3 bottom-0'],
];

/** One zone for the thumb, which slides from one direction to another, and one button per direction for the keyboard. */
export default function DPad({ buttons, isReadyToPlay, labels, style }: DPadProps) {
  const tap = (event: MouseEvent<HTMLElement>) => {
    const direction = directionUnder(thumbOn(event));
    // Why: 0 is a click without a pointer, on one of the buttons below, which answers it.
    if (event.detail > 0 && direction) buttons.tap(direction);
  };

  return (
    <div
      className={`${TOUCH_ZONE} ${isReadyToPlay ? HELD : SCROLLED_OVER} cursor-pointer`}
      style={style}
      {...(isReadyToPlay
        ? holdWithPointer(buttons, (event) => directionUnder(thumbOn(event)))
        : { onClick: tap, ...WITHOUT_FOCUS_NOR_MENU })}
    >
      {ARMS.map(([direction, place]) => (
        <button
          key={direction}
          type="button"
          aria-label={labels[direction]}
          className={`pointer-events-none absolute h-1/3 w-1/3 rounded-sm ${FOCUS_RING} ${place}`}
          onClick={() => buttons.tap(direction)}
        />
      ))}
    </div>
  );
}

function thumbOn({ currentTarget, clientX, clientY }: MouseEvent<HTMLElement>): { x: number; y: number } {
  const { left, top, width, height } = currentTarget.getBoundingClientRect();
  return { x: (clientX - left) / width - MIDDLE, y: (clientY - top) / height - MIDDLE };
}
