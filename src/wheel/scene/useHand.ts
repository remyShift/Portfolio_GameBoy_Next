import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { type Draw, SEATS } from '../draw';
import { type Hand, launchOf, type LettingGo, type Place } from '../hand';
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

    const throwWith = (hand: Hand, lettingGo: LettingGo) => {
      const launch = launchOf(hand, draw.stage.get(), lettingGo);
      if (launch) draw.launch(launch);
    };

    return followHand(canvas, {
      seenWheel: () => seenWheelOn(screen()),
      onMove: (turns) => {
        draw.turnBy(turns);
        get().invalidate();
      },
      onLetGo: (hand, place) => {
        if (hand.isPressing()) pick(place);
        throwWith(hand, { isTakenAway: false });
      },
      onTakenAway: (hand) => throwWith(hand, { isTakenAway: true }),
    });
  }, [draw, canvas, get]);
}
