'use client';

import { useEffect, useState } from 'react';
import { fontReady } from '@/scene/fontReady';
import { KOREAN_KINDS, SIGNS } from '../signs';
import type { Lettering } from './lettering';
import { FINGER, HANGUL } from './signFonts';

const LOGO = '--font-archivo';
const SCREEN = '--font-plex-sans';

/** Once every font of the shop can be drawn on a canvas, or the browser gave up on it. */
export function useLettering(): Lettering | null {
  const [lettering, setLettering] = useState<Lettering | null>(null);

  useEffect(() => {
    let isDiscarded = false;
    const style = getComputedStyle(document.documentElement);
    const familiesOf = (variable: string) => style.getPropertyValue(variable);
    const text = [...Object.values(SIGNS), ...Object.values(KOREAN_KINDS)].join('');
    void Promise.all([
      fontReady({ families: HANGUL, weight: 400, text }),
      fontReady({ families: familiesOf(LOGO), weight: 800 }),
      fontReady({ families: familiesOf(LOGO), weight: 800, style: 'italic' }),
      fontReady({ families: familiesOf(SCREEN), weight: 700 }),
      fontReady({ families: FINGER, weight: 700, text }),
    ]).then(() => {
      if (isDiscarded) return;
      setLettering({
        hangul: (size) => `400 ${size}px ${HANGUL}`,
        logo: (size) => `italic 800 ${size}px ${familiesOf(LOGO)}`,
        sign: (size) => `800 ${size}px ${familiesOf(LOGO)}`,
        screen: (size) => `700 ${size}px ${familiesOf(SCREEN)}`,
        finger: (size) => `700 ${size}px ${FINGER}, ${HANGUL}`,
      });
    });
    return () => {
      isDiscarded = true;
    };
  }, []);

  return lettering;
}
