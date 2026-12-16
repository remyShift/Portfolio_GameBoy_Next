import { type MouseEvent, useRef } from 'react';

type DialogEvent = MouseEvent<HTMLDialogElement>;

/** Follows the presses around an open dialog, which the browser sends to the dialog itself. */
export function usePressAround(onPress: () => void) {
  const startedAroundRef = useRef(false);

  return {
    onPointerDown: (event: DialogEvent) => {
      startedAroundRef.current = isAround(event);
    },
    // Why: a selection of text that ends around the dialog is a click on it too, but it started inside.
    onClick: (event: DialogEvent) => {
      if (startedAroundRef.current && isAround(event)) onPress();
    },
  };
}

function isAround({ target, currentTarget, clientX, clientY }: DialogEvent): boolean {
  const { left, right, top, bottom } = currentTarget.getBoundingClientRect();
  const isInside = clientX >= left && clientX <= right && clientY >= top && clientY <= bottom;
  return target === currentTarget && !isInside;
}
