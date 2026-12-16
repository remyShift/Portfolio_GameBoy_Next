import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { type Draw, SEATS } from '../draw';
import { launchOf, type Place } from '../hand';
import { seatAt } from '../seats';
import { followHand } from './followHand';
import { aroundTheWheel, seenWheelOn } from './places';

/** Lets a finger or a mouse launch the wheel, or pick a portfolio on it. */
export function useHand(draw: Draw) {
  const get = useThree((state) => state.get);
  const canvas = useThree((state) => state.gl.domElement);

  useEffect(() => {
    const screen = () => ({ camera: get().camera, ...get().size });
    const pick = (place: Place) => {
      const touched = aroundTheWheel(place, screen());
      const portfolio = touched === null ? undefined : seatAt(touched, { seats: SEATS, turned: draw.turned() });
      if (portfolio) draw.choose(portfolio);
    };

    return followHand(canvas, {
      seenWheel: () => seenWheelOn(screen()),
      onMove: (turns) => {
        draw.turnBy(turns);
        get().invalidate();
      },
      onLetGo: (hand, place) => {
        if (hand.isPressing()) pick(place);
        const launch = launchOf(hand, draw.stage.get());
        if (launch) draw.launch(launch);
      },
    });
  }, [draw, canvas, get]);
}
