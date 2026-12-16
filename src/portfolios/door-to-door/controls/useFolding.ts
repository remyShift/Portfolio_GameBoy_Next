import { type FocusEvent, type RefObject, useEffect, useRef } from 'react';
import type { Tour } from '../tour';

interface Folding {
  menuRef: RefObject<HTMLDivElement | null>;
  buttonRef: RefObject<HTMLButtonElement | null>;
  onBlur: (event: FocusEvent) => void;
}

/** Folds the menu when the visitor is done with it, and gives the focus back to its button. */
export function useFolding({ foldMenu }: Pick<Tour, 'foldMenu'>, { isOpen }: { isOpen: boolean }): Folding {
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const [menu, button] = [menuRef.current, buttonRef.current];
    if (!isOpen || !menu || !button) return;

    const listening = new AbortController();
    const { signal } = listening;
    window.addEventListener('keydown', ({ key }) => key === 'Escape' && foldMenu(), { signal });
    // Why: a tablet turned on its side has the panel of the lift instead, and the page would stay held behind nothing.
    window.addEventListener('resize', () => button.offsetParent === null && foldMenu(), { signal });
    return () => {
      listening.abort();
      if (menu.contains(document.activeElement)) button.focus({ preventScroll: true });
    };
  }, [isOpen, foldMenu]);

  return {
    menuRef,
    buttonRef,
    onBlur: ({ currentTarget, relatedTarget }) => {
      const isGoingFurther = relatedTarget instanceof Node && !currentTarget.contains(relatedTarget);
      if (isGoingFurther) foldMenu();
    },
  };
}
