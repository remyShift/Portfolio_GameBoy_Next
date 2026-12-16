import { useEffect } from 'react';
import type { Tour } from '../tour';

/** Tells whether the visitor asked their device for less motion, now and each time it changes. */
export function useMotionPreference(tour: Tour) {
  useEffect(() => {
    const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const tell = () => tour.preferLessMotion(lessMotion.matches);

    lessMotion.addEventListener('change', tell);
    tell();
    return () => lessMotion.removeEventListener('change', tell);
  }, [tour]);
}
