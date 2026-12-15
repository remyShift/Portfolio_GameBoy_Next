import type { PointerEvent } from 'react';
import type { Buttons, Direction } from '../buttons';
import { directionUnder } from '../dpad';
import { holdWithPointer } from './holdWithPointer';
import { FOCUS_RING, TOUCH_ZONE } from './styles';

interface DPadProps {
  buttons: Buttons;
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
export default function DPad({ buttons, labels, style }: DPadProps) {
  return (
    <div
      className={`${TOUCH_ZONE} cursor-pointer`}
      style={style}
      {...holdWithPointer(buttons, (event) => directionUnder(thumbOn(event)))}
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

function thumbOn({ currentTarget, clientX, clientY }: PointerEvent<HTMLElement>): { x: number; y: number } {
  const { left, top, width, height } = currentTarget.getBoundingClientRect();
  return { x: (clientX - left) / width - MIDDLE, y: (clientY - top) / height - MIDDLE };
}
