'use client';

import { useEffect, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { PMREMGenerator, type Scene, type Texture } from 'three';

interface Room {
  scene: Scene;
  /** Frees what the room is made of, once it is in the reflections. */
  dispose: () => void;
}

/** What a glossy surface or a metal reflects: a room that nobody sees, drawn once. The room is made by a stable function. */
export function useReflections(createRoom: () => Room): Texture | null {
  const renderer = useThree((state) => state.gl);
  const [reflections, setReflections] = useState<Texture | null>(null);

  useEffect(() => {
    const room = createRoom();
    const generator = new PMREMGenerator(renderer);
    const target = generator.fromScene(room.scene);
    room.dispose();
    generator.dispose();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the renderer draws them, and what it drew has to be freed here
    setReflections(target.texture);

    return () => {
      setReflections(null);
      target.dispose();
    };
  }, [renderer, createRoom]);

  return reflections;
}
