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

/** Real buttons, transparent, laid over those of the console for as long as they can be reached. */
export default function GameBoyControls({ gameBoy, labels }: GameBoyControlsProps) {
  const zones = useObservable(gameBoy.touchZones);
  return zones && <ControlsIn zones={zones} gameBoy={gameBoy} labels={labels} />;
}

function ControlsIn({ zones, gameBoy, labels }: GameBoyControlsProps & { zones: TouchZones }) {
  const { buttons, volumeWheel } = gameBoy;
  const { isLit } = useObservable(gameBoy.screen);
  const isReadyToPlay = useObservable(gameBoy.isReadyToPlay);
  const pressed = { buttons, isReadyToPlay };
  useReleaseInTime(pressed);
  useClickSound(buttons);

  return (
    <div role="group" aria-label={labels.console} className="pointer-events-none absolute inset-0 overflow-clip">
      {zones.dpad && <DPad {...pressed} labels={labels} style={zones.dpad} />}
      {zones.a && <PushButton button="a" {...pressed} label={labels.a} style={zones.a} />}
      {zones.b && <PushButton button="b" {...pressed} label={labels.b} style={zones.b} />}
      {zones.start && <PushButton button="start" {...pressed} label={labels.start} style={zones.start} />}
      {zones.select && <PushButton button="select" {...pressed} label={labels.select} style={zones.select} />}
      {zones.light && <PushButton button="light" {...pressed} label={labels.light} style={zones.light} isOn={isLit} />}
      {/* Only where one plays: it is dragged up and down, like the page is scrolled on the way there. */}
      {isReadyToPlay && zones.volumeWheel && (
        <VolumeWheel wheel={volumeWheel} label={labels.volume} style={zones.volumeWheel} />
      )}
    </div>
  );
}

/** No button stays down when the visitor looks elsewhere, or scrolls away from the console. */
function useReleaseInTime({ buttons, isReadyToPlay }: { buttons: Buttons; isReadyToPlay: boolean }) {
  useEffect(() => {
    const stopFollowing = followAbsence(buttons.releaseAll);
    return () => {
      stopFollowing();
      buttons.releaseAll();
    };
  }, [buttons, isReadyToPlay]);
}

function useClickSound(buttons: Buttons) {
  useEffect(
    () =>
      buttons.onPress(({ button }) => {
        if (button === 'a' || button === 'b') playNavClickBlip(unlockAudioContext());
      }),
    [buttons],
  );
}
