/**
 * The plan of the building, in the units of the figure, who is about 480 high. Every floor is the same: its door in the
 * middle of the landing at x = 0, its wall at z = 0, its ground at y = 0, and the stairs on the right.
 */
export const STOREY = 800;

export const LANDING = { left: -340, right: 490, depth: 370 };

export const DOOR = { width: 330, height: 565 };

/** On the wall, within reach of a finger. */
export const BELL = { x: 240, y: 360 };

/** Where the character stands to ring, turned to the left: their finger reaches the bell. */
export const DOORSTEP = { x: 375, z: 95 };

/** A first flight at the front goes up to a small landing, and a second one comes back behind it. */
export const STAIRS = { left: LANDING.right, run: 400, steps: 8, width: 160, frontLane: 280, backLane: 95 };

export const TURNING = { left: STAIRS.left + STAIRS.run, right: 1060, height: 400 };
