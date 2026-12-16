'use client';

import { useCallback, useLayoutEffect, useMemo, useRef } from 'react';
import { type Object3D, Quaternion, Vector3 } from 'three';
import { type Charm, hangCharm, type Hook, isCharmStill, linksOf, swingCharm } from '../charm';
import { rigCharm } from './charmRig';
import { nodeOf } from './nodes';

/** Returns what swings the charm as the console and its lid move, `elapsed` seconds later, and tells whether it still does. */
export function useCharm(model: Object3D): (elapsed: number) => boolean {
  const charmRef = useRef<Charm | null>(null);
  const rig = useMemo(() => rigCharm(nodeOf(model, 'Charm_Shell')), [model]);

  useLayoutEffect(() => {
    const shell = nodeOf(model, 'Charm_Shell');
    shell.visible = false;
    nodeOf(model, 'Charm').add(rig.object);
    return () => {
      shell.visible = true;
      rig.object.removeFromParent();
      rig.free();
    };
  }, [model, rig]);

  return useCallback(
    (elapsed) => {
      const hook = hookOn(model, rig.hook);
      const charm = charmRef.current ? swingCharm(charmRef.current, hook, elapsed) : hangCharm(hook);
      charmRef.current = charm;

      const seenFromTheLid = lidOf(model).getWorldQuaternion(new Quaternion()).invert();
      rig.bend(linksOf(charm).map(({ x, y, z }) => new Vector3(x, y, z).applyQuaternion(seenFromTheLid)));
      return !isCharmStill(charm);
    },
    [model, rig],
  );
}

function hookOn(model: Object3D, hook: Vector3): Hook {
  return {
    at: hook.clone().add(nodeOf(model, 'Charm').position).applyMatrix4(lidOf(model).matrixWorld),
    outwards: new Vector3(1, 0, 0).applyQuaternion(model.quaternion),
  };
}

function lidOf(model: Object3D): Object3D {
  const lid = nodeOf(model, 'Lid');
  lid.updateWorldMatrix(true, false);
  return lid;
}
