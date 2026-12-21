'use client';

import { useEffect, useState } from 'react';
import { fontReady } from '@/scene/fontReady';

/** The name that next/font gives to the font of the page, once it can be drawn on a canvas. */
export function useHandFont(): string | null {
  const [fontFamily, setFontFamily] = useState<string | null>(null);

  useEffect(() => {
    let isDiscarded = false;
    const name = getComputedStyle(document.documentElement).getPropertyValue('--font-londrina');
    void fontReady({ families: name, weight: 900 }).then(() => {
      if (!isDiscarded) setFontFamily(name);
    });
    return () => {
      isDiscarded = true;
    };
  }, []);

  return fontFamily;
}
