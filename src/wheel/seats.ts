// Fewer than this, and the wheel looks like a pie cut in halves.
const FEWEST_SEATS = 5;

/** Who sits where around the wheel, from the top and clockwise. Everybody comes as often as the others. */
export function seatsFor<Name>(names: readonly Name[]): Name[] {
  const rounds = Math.ceil(FEWEST_SEATS / names.length);
  return Array.from({ length: rounds }, () => names).flat();
}

// Fewer than this, and the pointer ticks too seldom.
const FEWEST_PEGS = 20;

/** Every seat has the same pegs, so the pointer always rests between two of them. */
export function pegCountFor(seatCount: number): number {
  return seatCount * Math.ceil(FEWEST_PEGS / seatCount);
}

/** 1 is clockwise. */
type Direction = 1 | -1;

interface TurnedSeats<Name> {
  /** From the top and clockwise, before the wheel has turned. */
  seats: readonly Name[];
  /** How far the wheel has turned clockwise since then, in turns. */
  turned: number;
}

/** Who sits at a place of the wheel, in turns and clockwise from the top. */
export function seatAt<Name>(place: number, { seats, turned }: TurnedSeats<Name>): Name | undefined {
  const seat = Math.round((place - turned) * seats.length);
  return seats.at(seat % seats.length);
}

/** How far the wheel has turned when it stops with this name at the top, after at least this many turns, clockwise. */
export function stopAfterSpin<Name>(name: Name, { turns, ...wheel }: TurnedSeats<Name> & { turns: number }): number {
  const direction = turns < 0 ? -1 : 1;
  const started = wheel.turned + turns;
  return started + direction * shortestWayTo(name, { ...wheel, turned: started, direction });
}

/** How far the wheel has turned once the nearest seat is at the top, whoever sits there. */
export function nearestSeat<Name>({ seats, turned }: TurnedSeats<Name>): number {
  return Math.round(turned * seats.length) / seats.length;
}

/** How far the wheel has turned once this name is at the top, by the shortest way. */
export function nearestStopOn<Name>(name: Name, wheel: TurnedSeats<Name>): number {
  const clockwise = shortestWayTo(name, { ...wheel, direction: 1 });
  const anticlockwise = shortestWayTo(name, { ...wheel, direction: -1 });
  return wheel.turned + (clockwise <= anticlockwise ? clockwise : -anticlockwise);
}

function shortestWayTo<Name>(
  name: Name,
  { seats, turned, direction }: TurnedSeats<Name> & { direction: Direction },
): number {
  const ways = seats.flatMap((seated, seat) =>
    seated === name ? [partOfATurn(direction * (-seat / seats.length - turned))] : [],
  );
  return Math.min(...ways);
}

/** From 0 up to 1, whatever the number of whole turns. */
function partOfATurn(turns: number): number {
  return turns - Math.floor(turns);
}
