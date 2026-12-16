import type { ReactNode } from 'react';

interface LeafletProps {
  isOpen: boolean;
  /** What is written on each part of the sheet, between two creases, from the top. */
  parts: ReactNode[];
}

// In degrees. Folded, every part is seen from its edge: the first one lies flat, and the others are back against it.
const FIRST_PART_FOLDED = -90;
const NEXT_PART_FOLDED = 180;

// Why: the height of a part follows its angle like a sine, which already slows down at the end.
const UNFOLDING = 'motion-safe:duration-(--unfolding) motion-safe:ease-linear';
const PAPER = `border-ink relative border-x-4 bg-white last:border-b-4 after:pointer-events-none after:absolute after:inset-0 after:bg-ink motion-safe:after:transition-opacity motion-safe:after:duration-(--unfolding) motion-safe:after:ease-linear`;

/** A sheet of paper folded like an accordion, hanging from its top. */
export default function Leaflet({ isOpen, parts }: LeafletProps) {
  return (
    <div className="perspective-[40rem] perspective-origin-top">
      <Part isOpen={isOpen} parts={parts} folded={FIRST_PART_FOLDED} />
    </div>
  );
}

/** One part of the sheet, with the next ones hanging from its lower crease: they all follow when it turns. */
function Part({ isOpen, parts: [part, ...others], folded }: LeafletProps & { folded: number }) {
  // The light comes from above: a part that looks down is in the shade.
  const isLookingDown = folded < 0;
  const shade = isLookingDown ? 'after:opacity-40' : 'after:opacity-10';

  return (
    <div
      style={{ transform: `rotateX(${isOpen ? 0 : folded}deg)` }}
      className={`origin-top transform-3d motion-safe:transition-transform ${UNFOLDING}`}
    >
      <div
        className={`${PAPER} ${folded === FIRST_PART_FOLDED ? 'border-t-4' : ''} ${isOpen ? 'after:opacity-0' : shade}`}
      >
        {part}
      </div>
      {others.length > 0 && (
        <Part isOpen={isOpen} parts={others} folded={isLookingDown ? NEXT_PART_FOLDED : -NEXT_PART_FOLDED} />
      )}
    </div>
  );
}
