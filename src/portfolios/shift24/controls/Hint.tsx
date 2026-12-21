import type { ReactNode } from 'react';

/** Says something without being pressed: dark, where the buttons are white. Alone on its line. */
export default function Hint({ children, isGone = false }: { children: ReactNode; isGone?: boolean }) {
  return (
    <p
      className={`w-full text-center motion-safe:transition-[opacity,visibility] motion-safe:duration-500 ${isGone ? 'invisible opacity-0' : ''}`}
    >
      <span className="bg-night/85 inline-block rounded-lg px-3 py-1.5 text-balance">{children}</span>
    </p>
  );
}
