'use client';

import { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import type { Object3D } from 'three';
import { useObservable } from '@/scene/useObservable';
import type { Button } from '../buttons';
import type { GameBoy } from '../gameBoy';
import { LOUDEST_NOTCH } from '../volumeWheel';
import { nodeOf } from './nodes';

const PRESS_DEPTH = 0.05;
const DPAD_TILT = 0.09;
// As far as the rim of the wheel goes under a finger.
const WHEEL_TURN = 5;

const PUSHED_NODES: Partial<Record<Button, string>> = {
  a: 'Button_A',
  b: 'Button_B',
  start: 'Button_Start',
  select: 'Button_Select',
  light: 'Button_Light',
};

/** Moves the buttons of the model as the visitor holds them. */
export function usePressedButtons(model: Object3D, { buttons, volumeWheel }: GameBoy) {
  const held = useObservable(buttons.held);
  const notch = useObservable(volumeWheel.notch);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    const pushedNodes = held.flatMap((button) => PUSHED_NODES[button] ?? []).map((name) => nodeOf(model, name));
    pushedNodes.forEach((node) => node.translateY(-PRESS_DEPTH));
    tiltDPad(nodeOf(model, 'DPad'), held);
    invalidate();

    return () => pushedNodes.forEach((node) => node.translateY(PRESS_DEPTH));
  }, [model, held, invalidate]);

  useLayoutEffect(() => {
    nodeOf(model, 'Volume_Wheel').rotation.y = (-notch / LOUDEST_NOTCH) * WHEEL_TURN;
    invalidate();
  }, [model, notch, invalidate]);
}

function tiltDPad(dpad: Object3D, held: readonly Button[]) {
  const pushOf = (button: Button) => (held.includes(button) ? DPAD_TILT : 0);
  dpad.rotation.set(pushOf('down') - pushOf('up'), 0, pushOf('left') - pushOf('right'));
}
