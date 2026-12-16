export interface Point {
  x: number;
  y: number;
}

/** A drawing seen as squares, each with ink on it or not. */
export interface Sheet {
  width: number;
  height: number;
  isInked: (x: number, y: number) => boolean;
}

/** The way the scissors go, as steps along the sides of the squares. */
type Heading = Point;

const RIGHT: Heading = { x: 1, y: 0 };

/**
 * Where to cut a drawing out, clockwise, with the ink always on the right of the scissors. They never cut a hole, and
 * cut straight through any detail smaller than `tolerance`. The drawing is in one part, or only the first is cut.
 */
export function traceOutline(sheet: Sheet, tolerance: number): Point[] {
  const start = firstInkedSquare(sheet);
  return start ? straighten(cornersFrom(start, sheet), tolerance) : [];
}

function firstInkedSquare({ width, height, isInked }: Sheet): Point | null {
  const squares = width * height;
  for (let square = 0; square < squares; square += 1) {
    const [x, y] = [square % width, Math.floor(square / width)];
    if (isInked(x, y)) return { x, y };
  }
  return null;
}

function cornersFrom(start: Point, sheet: Sheet): Point[] {
  const corners: Point[] = [];
  let position = start;
  let heading = RIGHT;

  do {
    const next = turnAt(position, heading, sheet);
    if (next !== heading || position === start) corners.push(position);
    heading = next;
    position = { x: position.x + heading.x, y: position.y + heading.y };
  } while (position.x !== start.x || position.y !== start.y);

  return corners;
}

function turnAt(position: Point, heading: Heading, sheet: Sheet): Heading {
  const left = { x: heading.y, y: -heading.x };
  const right = { x: -heading.y, y: heading.x };
  if (hasInkBetween(position, [heading, left], sheet)) return left;
  return hasInkBetween(position, [heading, right], sheet) ? heading : right;
}

/** Whether the square that touches a corner in both of these directions is inked. */
function hasInkBetween({ x, y }: Point, [ahead, side]: [Heading, Heading], { isInked }: Sheet): boolean {
  const isOnTheRight = ahead.x + side.x > 0;
  const isBelow = ahead.y + side.y > 0;
  return isInked(isOnTheRight ? x : x - 1, isBelow ? y : y - 1);
}

/** Drops the corners that stay within `tolerance` of a straight cut (Ramer, Douglas and Peucker). */
function straighten(corners: Point[], tolerance: number): Point[] {
  const [start] = corners;
  if (!start) return [];
  const farthest = farthestFrom(corners, (corner) => Math.hypot(corner.x - start.x, corner.y - start.y));
  const there = corners.slice(0, farthest.index + 1);
  const back = [...corners.slice(farthest.index), start];
  return [...straightenSection(there, tolerance), ...straightenSection(back, tolerance)];
}

/** The corners kept on the way from the first to the last one, which is left out. */
function straightenSection(corners: Point[], tolerance: number): Point[] {
  const first = corners.at(0);
  const last = corners.at(-1);
  if (!first || !last) return [];

  const farthest = farthestFrom(corners, (corner) => distanceToCut(corner, first, last));
  if (farthest.distance <= tolerance) return [first];
  return [
    ...straightenSection(corners.slice(0, farthest.index + 1), tolerance),
    ...straightenSection(corners.slice(farthest.index), tolerance),
  ];
}

function farthestFrom(corners: Point[], distanceOf: (corner: Point) => number): { index: number; distance: number } {
  const distances = corners.map(distanceOf);
  const distance = distances.reduce((longest, candidate) => Math.max(longest, candidate), 0);
  return { index: distances.indexOf(distance), distance };
}

function distanceToCut(corner: Point, from: Point, to: Point): number {
  const [across, down] = [to.x - from.x, to.y - from.y];
  const length = Math.hypot(across, down);
  if (length === 0) return Math.hypot(corner.x - from.x, corner.y - from.y);
  return Math.abs(across * (corner.y - from.y) - down * (corner.x - from.x)) / length;
}
