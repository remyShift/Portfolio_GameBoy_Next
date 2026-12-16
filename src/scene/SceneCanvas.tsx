'use client';

import { type RefObject, useEffect, useRef, useState } from 'react';
import { createRoot, type RenderProps } from '@react-three/fiber';
import { NeutralToneMapping } from 'three';
import { followContextLoss } from './followContextLoss';

type SceneRoot = ReturnType<typeof createRoot<HTMLCanvasElement>>;
type SceneOptions = Required<Pick<RenderProps<HTMLCanvasElement>, 'camera' | 'scene'>> &
  Pick<RenderProps<HTMLCanvasElement>, 'shadows'>;

interface SceneCanvasProps {
  /** The camera and the scene at the start. A new object opens the scene again. */
  options: SceneOptions;
  children: React.ReactNode;
  /** The browser refused WebGL: nothing will ever be drawn. */
  onUnavailable: (reason: unknown) => void;
}

// Sharper than this costs a phone its battery for a difference nobody sees.
const MAX_PIXEL_RATIO = 2;

/** Draws three.js objects in the box of its parent, and follows its size. Redraws only when something changes. */
export default function SceneCanvas({ options, children, onUnavailable }: SceneCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const root = useSceneRoot(containerRef, { options, onUnavailable });

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !root) return;

    const store = root.render(children);
    const observer = new ResizeObserver(() => {
      const { width, height } = sizeOf(container);
      store.getState().setSize(width, height);
    });
    observer.observe(container);

    return () => observer.disconnect();
  }, [root, children]);

  return <div ref={containerRef} className="h-full w-full overflow-hidden" />;
}

/** Opens the scene in a canvas of its own, and again in a new one each time the browser throws its drawings away. */
function useSceneRoot(
  containerRef: RefObject<HTMLDivElement | null>,
  { options, onUnavailable }: Omit<SceneCanvasProps, 'children'>,
): SceneRoot | null {
  const [root, setRoot] = useState<SceneRoot | null>(null);
  const [openings, setOpenings] = useState(1);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Why: a canvas whose root was closed has lost its WebGL context for good. Each root gets a new one.
    const canvas = document.createElement('canvas');
    canvas.style.display = 'block';
    container.append(canvas);

    const openedRoot = createRoot(canvas);
    openedRoot
      .configure({
        ...options,
        // Why: the default one washes out the light colours of a model and reddens the dark ones.
        gl: { toneMapping: NeutralToneMapping },
        dpr: [1, MAX_PIXEL_RATIO],
        frameloop: 'demand',
        size: sizeOf(container),
      })
      .then(() => setRoot(openedRoot), onUnavailable);
    // Why: the browser may never give the context back, and what the scene drew for itself, its reflections, is lost.
    const stopFollowing = followContextLoss(canvas, () => setOpenings((count) => count + 1));

    return () => {
      stopFollowing();
      setRoot(null);
      openedRoot.unmount();
      canvas.remove();
    };
  }, [containerRef, options, onUnavailable, openings]);

  return root;
}

function sizeOf(container: HTMLElement) {
  return { width: container.clientWidth, height: container.clientHeight, top: 0, left: 0 };
}
