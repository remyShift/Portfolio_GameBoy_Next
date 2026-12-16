'use client';

import { useCallback, useRef } from 'react';
import { type Object3D, Quaternion, Vector3 } from 'three';
import { type Charm, hangCharm, type Hook, isCharmStill, swingCharm, type Vector } from '../charm';
import { nodeOf } from './nodes';

/** Returns what swings the charm as the console and its lid move, `elapsed` seconds later, and tells whether it still does. */
export function useCharm(model: Object3D): (elapsed: number) => boolean {
  const charmRef = useRef<Charm | null>(null);

  return useCallback(
    (elapsed) => {
      const hook = hookOn(model);
      const charm = charmRef.current ? swingCharm(charmRef.current, hook, elapsed) : hangCharm(hook);
      charmRef.current = charm;
      turnCharm(model, charm.direction);
      return !isCharmStill(charm);
    },
    [model],
  );
}

function hookOn(model: Object3D): Hook {
  return {
    at: nodeOf(model, 'Charm').position.clone().applyMatrix4(lidOf(model).matrixWorld),
    outwards: new Vector3(1, 0, 0).applyQuaternion(model.quaternion),
  };
}

/** Its chain is joined to the lid by a ring: it swings along the side of the console, then away from it. */
function turnCharm(model: Object3D, { x, y, z }: Vector) {
  const seenFromTheLid = lidOf(model).getWorldQuaternion(new Quaternion()).invert();
  const direction = new Vector3(x, y, z).applyQuaternion(seenFromTheLid);
  nodeOf(model, 'Charm').rotation.set(Math.atan2(-direction.z, -direction.y), 0, Math.asin(direction.x));
}

function lidOf(model: Object3D): Object3D {
  const lid = nodeOf(model, 'Lid');
  lid.updateWorldMatrix(true, false);
  return lid;
}
