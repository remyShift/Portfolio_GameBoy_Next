'use client';

import { type CSSProperties, useCallback, useState } from 'react';
import { useObservable } from '@/scene/useObservable';
import type { Draw } from './draw';
import type { SeenWheel } from './hand';
import { wheelAtRest } from './scene/places';
import styles from './wheel.module.css';

/** Where the fingertip slides, as a part of the radius of the wheel. */
const REACH = 0.68;

// The way of the fingertip, clockwise around the center, from the same angle as in the style sheet.
const WAY = 'M32.1 -38.3 A50 50 0 0 1 42.4 26.5';

/** A hand that shows how to throw the wheel, until a real one takes it. Who uses a keyboard has a button instead. */
export default function ThrowHint({ draw }: { draw: Draw }) {
  const { wheel, boxRef } = useWheelAtRest();
  const isHeld = useObservable(draw.isHeld);

  return (
    <div ref={boxRef} aria-hidden="true" data-held={isHeld} className={styles.hint}>
      {wheel && (
        <div className={styles.throw} style={placeOver(wheel)}>
          <svg viewBox="-50 -50 100 100" className={styles.way}>
            <path pathLength={1} d={WAY} />
            <path pathLength={1} d={WAY} />
          </svg>
          <div className={styles.arm}>
            <svg viewBox="0 0 40 46" className={styles.hand}>
              <path d="M11 22V6a3.5 3.5 0 0 1 7 0v11.5a3.3 3.3 0 0 1 6.4-.6 3.3 3.3 0 0 1 6 1.4 3.1 3.1 0 0 1 5.6 2V30c0 8-5 14-12.5 14H21c-5 0-8-2.4-10.5-6.5L4.6 28.5a3.3 3.3 0 0 1 5.2-4Z" />
              <path d="M18 17.5V25M24.5 18V25M30.5 19.5V25" />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}

function placeOver({ center, radius }: SeenWheel): CSSProperties {
  return { left: center.x, top: center.y, '--reach': `${radius * REACH}px` } as CSSProperties;
}

/** Where the wheel stands in this box while it waits, whatever the size of the screen. */
function useWheelAtRest() {
  const [wheel, setWheel] = useState<SeenWheel | null>(null);

  const boxRef = useCallback((box: HTMLElement | null) => {
    if (!box) return;
    const observer = new ResizeObserver(() =>
      setWheel(wheelAtRest({ width: box.clientWidth, height: box.clientHeight })),
    );
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return { wheel, boxRef };
}
