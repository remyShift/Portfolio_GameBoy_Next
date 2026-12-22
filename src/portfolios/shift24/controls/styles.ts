/** Something to press, large enough for a thumb. */
export const BUTTON =
  'inline-flex min-h-12 items-center justify-center rounded-lg px-5 text-base leading-none font-bold no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-shop';

/** Two of them stay on one line, down to a phone 320 pixels wide. */
export const BUTTON_IN_A_PAIR = `${BUTTON} whitespace-nowrap max-[25rem]:px-2.5 max-[25rem]:text-sm`;

/** A label of the shop, white on the night. */
export const LABEL = `${BUTTON_IN_A_PAIR} bg-white text-ink gap-2 px-3 focus-visible:outline-white`;
