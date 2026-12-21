/** A button of the pile, as dark as the ink of its labels, and large enough for a thumb. */
export const BUTTON =
  'inline-flex min-h-12 items-center justify-center rounded px-5 text-[1.0625rem] leading-none font-bold no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink';

/**
 * A link stuck on the page as a label is stuck on a box, a little askew, which straightens under the pointer, unless the
 * visitor asked for less motion. On one line, both of them side by side, down to a phone 320 pixels wide.
 */
export const STUCK_ON = `${BUTTON} text-ink gap-2.5 whitespace-nowrap max-[25rem]:gap-2 max-[25rem]:text-[0.9375rem] max-[22rem]:text-sm shadow-[0_2px_0_rgb(27_20_16/0.3)] motion-safe:hover:-translate-y-0.5 motion-safe:hover:rotate-0 motion-safe:transition-[rotate,translate] motion-safe:duration-200`;

/** What is written over the pile, at the bottom of a phone and on the right of a wide screen. */
export const CARD =
  'bg-paper text-ink lying:inset-x-auto lying:right-[max(4.375rem,6vw)] lying:bottom-1/2 lying:w-[min(25rem,40vw)] lying:translate-y-1/2 lying:p-7 absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] grid touch-pan-y gap-2.5 rounded-md p-5 motion-safe:transition-[opacity,translate] motion-safe:duration-500';
export const CARD_AWAY = 'pointer-events-none opacity-0 motion-safe:translate-y-10 motion-safe:lying:translate-x-10';
/** Of what a card says in small, above its title. */
export const CARD_NOTE = 'text-kraft text-[0.9375rem] font-bold';
