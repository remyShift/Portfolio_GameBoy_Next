'use client';

import { type CSSProperties, useEffect, useState } from 'react';
import { isSceneDrawn } from '@/scene/sceneArrival';
import { useObservable } from '@/scene/useObservable';
import { PATIENCE } from './arrival';
import { VIEW_KEY } from './entrance';
import { FADE_MILLISECONDS, useFade } from './useFade';
import styles from './wheel.module.css';

const MILLISECONDS = 1000;

// Why a script of the page: the view has to be there with its first image, long before React.
const SHOW_THE_VIEW = `(() => {
  try {
    const view = sessionStorage.getItem('${VIEW_KEY}');
    if (!view) return;
    sessionStorage.removeItem('${VIEW_KEY}');
    const cover = document.currentScript.previousElementSibling;
    cover.style.backgroundImage = 'url(' + view + ')';
    cover.hidden = false;
  } catch {}
})()`;

/** The last image of the wheel, for who comes from the one of another page, until the scene of the portfolio is drawn. */
export default function WheelView() {
  const isDrawn = useObservable(isSceneDrawn);
  const isLate = useIsLate();
  const isOver = isDrawn || isLate;
  const { isGone } = useFade({ isOver });
  if (isGone) return null;

  return (
    <>
      <div
        hidden
        aria-hidden="true"
        suppressHydrationWarning
        data-over={isOver}
        className={styles.view}
        style={{ '--patience': `${PATIENCE}s`, '--fade': `${FADE_MILLISECONDS}ms` } as CSSProperties}
      />
      {/* eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml -- the script is written above, and React would escape its quotes */}
      <script dangerouslySetInnerHTML={{ __html: SHOW_THE_VIEW }} />
    </>
  );
}

function useIsLate(): boolean {
  const [isLate, setIsLate] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLate(true), PATIENCE * MILLISECONDS);
    return () => clearTimeout(timer);
  }, []);

  return isLate;
}
