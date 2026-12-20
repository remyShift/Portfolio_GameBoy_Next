import { useEffect } from 'react';

interface MovingScene {
  preferLessMotion: (prefersLessMotion: boolean) => void;
}

/** Tells whether the visitor asked their device for less motion, now and each time it changes. */
export function useMotionPreference(scene: MovingScene) {
  useEffect(() => {
    const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const tell = () => scene.preferLessMotion(lessMotion.matches);

    lessMotion.addEventListener('change', tell);
    tell();
    return () => lessMotion.removeEventListener('change', tell);
  }, [scene]);
}
