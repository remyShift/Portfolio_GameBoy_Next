import { useState } from 'react';
import { EMAIL_ADDRESS } from './facts';

/** What became of the copy, as the button says it. */
export type AddressCopy = 'not-yet' | 'copied' | 'refused';

/** Copies the address of Rémy, and says whether the browser let it: it never pretends. */
export function useAddressCopy() {
  const [copy, setCopy] = useState<AddressCopy>('not-yet');
  const copyAddress = () =>
    writeToTheClipboard(EMAIL_ADDRESS).then(
      () => setCopy('copied'),
      // The browser refused: the address is still there, to be selected.
      () => setCopy('refused'),
    );
  return { copy, copyAddress };
}

function writeToTheClipboard(text: string): Promise<void> {
  // Why: a page served without HTTPS has no clipboard, whatever the types of the browser say.
  const clipboard: Clipboard | undefined = navigator.clipboard;
  return clipboard ? clipboard.writeText(text) : Promise.reject(new Error('This browser has no clipboard'));
}
