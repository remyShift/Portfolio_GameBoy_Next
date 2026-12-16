import { type RefObject, useEffect, useRef } from 'react';

interface Modal {
  dialogRef: RefObject<HTMLDialogElement | null>;
  /** Gets the focus when the dialog opens. */
  titleRef: RefObject<HTMLHeadingElement | null>;
}

/** Opens a dialog over the page and closes it. The browser keeps the focus in it, and gives it back. */
export function useModal({ isOpen }: { isOpen: boolean }): Modal {
  const dialogRef = useRef<HTMLDialogElement>(null);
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
  }, [isOpen]);

  return { dialogRef, titleRef };
}
