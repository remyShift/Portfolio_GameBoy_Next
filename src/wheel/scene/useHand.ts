import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { type Draw, SEATS } from '../draw';
import { launchOf } from '../hand';
import { seatAt } from '../seats';
import { type EndOfGesture, followHand } from './followHand';
import { aroundTheWheel, seenWheelOn } from './places';

/** Lets a finger or a mouse launch the wheel, or pick a portfolio on it. */
export function useHand(draw: Draw) {
  const get = useThree((state) => state.get);
  const canvas = useThree((state) => state.gl.domElement);

  useEffect(() => {
    const screen = () => ({ camera: get().camera, ...get().size });

    const letGo = ({ hand, place, at, isTakenAway }: EndOfGesture) => {
      const touched = aroundTheWheel(place, screen());
      const launch = launchOf({ hand, at }, draw.stage.get(), { isTakenAway, isOnTheWheel: touched !== null });
      const picked = touched === null ? undefined : seatAt(touched, { seats: SEATS, turned: draw.turned() });

      if (launch) draw.launch(launch);
      else draw.putDown();
      if (picked && hand.isPressing() && !isTakenAway) draw.choose(picked);
      get().invalidate();
    };

    return followHand(canvas, {
      seenWheel: () => seenWheelOn(screen()),
      onHold: draw.hold,
      onMove: (turns) => {
        draw.turnBy(turns);
        get().invalidate();
      },
      onLetGo: letGo,
    });
  }, [draw, canvas, get]);
}
