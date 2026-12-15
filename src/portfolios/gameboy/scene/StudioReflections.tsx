'use client';

import { useEffect, useState } from 'react';
import { useThree } from '@react-three/fiber';
import { PMREMGenerator, type Texture } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/** Soft light from every side, and something for the metal and the glossy plastic to reflect. Drawn, not downloaded. */
export default function StudioReflections() {
  const renderer = useThree((state) => state.gl);
  const [reflections, setReflections] = useState<Texture | null>(null);

  useEffect(() => {
    const room = new RoomEnvironment();
    const generator = new PMREMGenerator(renderer);
    const target = generator.fromScene(room);
    room.dispose();
    generator.dispose();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the renderer draws them, and what it drew has to be freed here
    setReflections(target.texture);

    return () => {
      setReflections(null);
      target.dispose();
    };
  }, [renderer]);

  return reflections && <primitive object={reflections} attach="environment" />;
}
