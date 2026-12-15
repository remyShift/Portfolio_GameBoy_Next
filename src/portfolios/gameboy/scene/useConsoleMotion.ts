'use client';

import { type RefObject, useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { followDrag } from '@/scene/followDrag';
import { type ConsoleMotion, followVisitor, turnConsole, type Visitor } from '../consoleMotion';

interface FollowedVisitor {
  visitorRef: RefObject<Visitor>;
  motionRef: RefObject<ConsoleMotion>;
}

/** Listens to the scroll of the page and to the pointer on the canvas, and asks for a drawing when they change. */
export function useConsoleMotion(): FollowedVisitor {
  const visitorRef = useRef<Visitor>({ scrolled: 0, isHolding: false, prefersLessMotion: false });
  const motionRef = useRef<ConsoleMotion>({ scrolled: 0, turn: { sideways: 0, tilt: 0 } });
  const canvas = useThree((state) => state.gl.domElement);
  const screenHeight = useThree((state) => state.size.height);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const stopFollowing = followScroll((scrollY, prefersLessMotion) => {
      visitorRef.current = { ...visitorRef.current, scrolled: scrollY / screenHeight, prefersLessMotion };
      invalidate();
    });
    // Why: a page reloaded halfway, or a phone turned on its side, shows the console where it should be at once.
    motionRef.current = followVisitor(motionRef.current, visitorRef.current, Infinity);
    return stopFollowing;
  }, [screenHeight, invalidate]);

  useEffect(() => {
    const update = (change: Pick<Visitor, 'isHolding'>) => {
      visitorRef.current = { ...visitorRef.current, ...change };
      invalidate();
    };
    return followDrag(canvas, {
      onHold: () => update({ isHolding: true }),
      onLetGo: () => update({ isHolding: false }),
      onDrag: (drag) => {
        motionRef.current = turnConsole(motionRef.current, drag);
        invalidate();
      },
    });
  }, [canvas, invalidate]);

  return { visitorRef, motionRef };
}

/** Tells where the page is scrolled, now and at each change, and whether the visitor asked for less motion. */
function followScroll(onScroll: (scrollY: number, prefersLessMotion: boolean) => void): () => void {
  const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const listening = new AbortController();
  const tell = () => onScroll(window.scrollY, lessMotion.matches);

  window.addEventListener('scroll', tell, { passive: true, signal: listening.signal });
  lessMotion.addEventListener('change', tell, { signal: listening.signal });
  tell();
  return () => listening.abort();
}
