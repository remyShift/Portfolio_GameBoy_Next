import { type RefObject, useEffect, useRef } from 'react';

/**
 * Opens a dialog over the page and closes it. The browser keeps the focus in it, and gives it back. Returns what gets the
 * focus when it opens.
 */
export function useModal(dialogRef: RefObject<HTMLDialogElement | null>, { isOpen }: { isOpen: boolean }) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open === isOpen) return;
    if (!isOpen) {
      dialog.close();
      return;
    }
    dialog.showModal();
    // Why: the browser would choose the close button, and Safari draws its outline even for a finger.
    titleRef.current?.focus();
  }, [dialogRef, isOpen]);

  return titleRef;
}
