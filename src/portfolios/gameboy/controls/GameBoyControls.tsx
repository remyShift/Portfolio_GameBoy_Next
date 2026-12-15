'use client';

import { useEffect } from 'react';
import { playNavClickBlip, unlockAudioContext } from '@/lib/retroAudio';
import { followAbsence } from '@/scene/followAbsence';
import { useObservable } from '@/scene/useObservable';
import type { Button, Buttons } from '../buttons';
import type { GameBoy, TouchZones } from '../gameBoy';
import DPad from './DPad';
import PushButton from './PushButton';
import VolumeWheel from './VolumeWheel';

export type ControlLabels = Record<Button | 'console' | 'volume', string>;

interface GameBoyControlsProps {
  gameBoy: GameBoy;
  labels: ControlLabels;
}

/** Real buttons, transparent, laid over those of the console for as long as it is shown to be played. */
export default function GameBoyControls({ gameBoy, labels }: GameBoyControlsProps) {
  const zones = useObservable(gameBoy.touchZones);
  return zones && <ControlsIn zones={zones} gameBoy={gameBoy} labels={labels} />;
}

function ControlsIn({ zones, gameBoy, labels }: GameBoyControlsProps & { zones: TouchZones }) {
  const { buttons, volumeWheel } = gameBoy;
  const { isLit } = useObservable(gameBoy.screen);
  useReleaseInTime(buttons);
  useClickSound(buttons);

  return (
    <div role="group" aria-label={labels.console}>
      <DPad buttons={buttons} labels={labels} style={zones.dpad} />
      <PushButton button="a" buttons={buttons} label={labels.a} style={zones.a} />
      <PushButton button="b" buttons={buttons} label={labels.b} style={zones.b} />
      <PushButton button="start" buttons={buttons} label={labels.start} style={zones.start} />
      <PushButton button="select" buttons={buttons} label={labels.select} style={zones.select} />
      <PushButton button="light" buttons={buttons} label={labels.light} style={zones.light} isOn={isLit} />
      <VolumeWheel wheel={volumeWheel} label={labels.volume} style={zones.volumeWheel} />
    </div>
  );
}

/** No button stays down when the visitor looks elsewhere, or scrolls away from the console. */
function useReleaseInTime(buttons: Buttons) {
  useEffect(() => {
    const stopFollowing = followAbsence(buttons.releaseAll);
    return () => {
      stopFollowing();
      buttons.releaseAll();
    };
  }, [buttons]);
}

function useClickSound(buttons: Buttons) {
  useEffect(
    () =>
      buttons.onPress(({ isRepeated }) => {
        if (!isRepeated) playNavClickBlip(unlockAudioContext());
      }),
    [buttons],
  );
}
