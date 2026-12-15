'use client';

import { type RefObject, useCallback, useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { followArrows } from '@/scene/followArrows';
import { followDrag } from '@/scene/followDrag';
import { followKeys } from '@/scene/followKeys';
import type { Buttons } from '../buttons';
import { type ConsoleMotion, followVisitor, turnConsole, type Visitor } from '../consoleMotion';
import { canPlayAt } from '../journey';
import { buttonUnder } from '../keys';

interface FollowedVisitor {
  visitorRef: RefObject<Visitor>;
  motionRef: RefObject<ConsoleMotion>;
}

/** Listens to the scroll, the pointer and the keyboard, and asks for a drawing when the visitor does something. */
export function useConsoleMotion(buttons: Buttons): FollowedVisitor {
  const visitorRef = useRef<Visitor>({ scrolled: 0, isHolding: false, steering: 0, prefersLessMotion: false });
  const motionRef = useRef<ConsoleMotion>({ scrolled: 0, turn: { sideways: 0, tilt: 0 } });
  const canvas = useThree((state) => state.gl.domElement);
  const screenHeight = useThree((state) => state.size.height);
  const invalidate = useThree((state) => state.invalidate);

  const updateVisitor = useCallback(
    (change: Partial<Visitor>) => {
      visitorRef.current = { ...visitorRef.current, ...change };
      invalidate();
    },
    [invalidate],
  );

  useEffect(() => {
    const stopFollowing = followScroll((scrollY, prefersLessMotion) =>
      updateVisitor({ scrolled: scrollY / screenHeight, prefersLessMotion }),
    );
    // Why: a page reloaded halfway, or a phone turned on its side, shows the console where it should be at once.
    motionRef.current = followVisitor(motionRef.current, visitorRef.current, Infinity);
    return stopFollowing;
  }, [screenHeight, updateVisitor]);

  useConsoleKeys({ buttons, motionRef, updateVisitor });

  useEffect(
    () =>
      followDrag(canvas, {
        onHold: () => updateVisitor({ isHolding: true }),
        onLetGo: () => updateVisitor({ isHolding: false }),
        onDrag: (drag) => {
          motionRef.current = turnConsole(motionRef.current, drag);
          invalidate();
        },
      }),
    [canvas, invalidate, updateVisitor],
  );

  return { visitorRef, motionRef };
}

interface ConsoleKeys {
  buttons: Buttons;
  motionRef: RefObject<ConsoleMotion>;
  updateVisitor: (change: Partial<Visitor>) => void;
}

/** The keyboard presses the buttons where one plays, and its arrows turn the console anywhere else. */
function useConsoleKeys({ buttons, motionRef, updateVisitor }: ConsoleKeys) {
  useEffect(
    () =>
      followArrows({
        // Why: turned away, the console takes its buttons out of reach, and the focus with them.
        canSteer: () => !canPlayAt(motionRef.current.scrolled) && document.activeElement === document.body,
        onSteer: (steering) => updateVisitor({ steering }),
      }),
    [motionRef, updateVisitor],
  );

  useEffect(() => {
    const pressedWith = (key: string) => buttonUnder(key, motionRef.current.scrolled);
    return followKeys({
      isUsed: (key) => pressedWith(key) !== null,
      onPress: (key) => buttons.hold(key, pressedWith(key)),
      onRelease: buttons.release,
    });
  }, [motionRef, buttons]);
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
