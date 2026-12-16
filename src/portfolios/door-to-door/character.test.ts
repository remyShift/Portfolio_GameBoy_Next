import { describe, expect, it } from 'vitest';
import {
  type Character,
  characterAfter,
  characterAt,
  foldOf,
  isAtDoor,
  isAtRest,
  poseOf,
  stepsMadeBy,
  type Wish,
} from './character';

const FRAME = 1 / 60;

function wishFor(position: number): Wish {
  return { position, prefersLessMotion: false };
}

/** Every state the character goes through, one per frame. */
function film(character: Character, wish: Wish, seconds: number): Character[] {
  const frames: Character[] = [];
  let current = character;
  for (let frame = 0; frame < seconds / FRAME; frame += 1) {
    current = characterAfter(current, wish, FRAME);
    frames.push(current);
  }
  return frames;
}

const last = (frames: Character[]) => frames.at(-1) ?? characterAt('maximo');
const posesOf = (frames: Character[]) =>
  frames.map((frame) => poseOf(frame)).filter((pose, index, poses) => pose !== poses[index - 1]);
const sidesOf = (frames: Character[]) =>
  frames.map((frame) => foldOf(frame).side).filter((side, index, sides) => side !== sides[index - 1]);

describe('a character at a door', () => {
  it('stands there, turned to the bell on their left, until asked to go somewhere', () => {
    const frames = film(characterAt('ada'), wishFor(2), 1);

    expect(posesOf(frames)).toEqual(['standing']);
    expect(foldOf(last(frames))).toEqual({ side: 'left', angle: 0 });
    expect(isAtDoor(last(frames), 'ada')).toBe(true);
    expect(isAtDoor(last(frames), 'maximo')).toBe(false);
  });

  it('raises a finger when they ring', () => {
    expect(poseOf(characterAt('ada'), { isRinging: true })).toBe('ringing');
  });
});

describe('a character who climbs', () => {
  const climb = film(characterAt('maximo'), wishFor(1), 5);

  it('puts one foot in front of the other, then stands at the next door', () => {
    expect(posesOf(climb).slice(0, 3)).toEqual(['striding', 'passing', 'striding']);
    expect(posesOf(climb).at(-1)).toBe('standing');
    expect(isAtDoor(last(climb), 'school-42')).toBe(true);
  });

  it('takes long enough to be seen, but does not keep the visitor waiting', () => {
    const seconds = climb.findIndex((frame) => isAtDoor(frame, 'school-42')) * FRAME;

    expect(seconds).toBeGreaterThan(1.2);
    expect(seconds).toBeLessThan(3);
  });

  it('never moves their legs too fast to be seen', () => {
    const paces = climb
      .slice(1)
      .map((frame, index) => stepsMadeBy(frame) - stepsMadeBy(climb[index] ?? frame))
      .filter((pace) => pace > 0);

    expect(Math.max(...paces)).toBeLessThanOrEqual(10 * FRAME);
  });

  it('is never more than a floor away from where the page is', () => {
    expect(characterAfter(characterAt('maximo'), wishFor(7), FRAME).position).toBeGreaterThanOrEqual(6);
    expect(characterAfter(characterAt('kasten'), wishFor(2), FRAME).position).toBeLessThanOrEqual(3);
  });

  it('stands on the stairs when the visitor stops halfway', () => {
    const stopped = last(film(characterAt('maximo'), wishFor(0.3), 4));

    expect(stopped.position).toBe(0.3);
    expect(poseOf(stopped)).toBe('standing');
  });
});

describe('a character made of paper', () => {
  const up = film(characterAt('maximo'), wishFor(1), 5);
  const down = film(characterAt('school-42'), wishFor(0), 5);

  it('flips like a card to go to the stairs, and once more to come back by the second flight', () => {
    expect(sidesOf(up)).toEqual(['left', 'right', 'left']);
    expect(sidesOf(down)).toEqual(['left', 'right', 'left']);
  });

  it('only shows its other side once seen from the edge', () => {
    const folds = up.map(foldOf);
    const flip = folds.findIndex(({ side }) => side === 'right');

    expect(Math.abs(folds[flip - 1]?.angle ?? 0)).toBeGreaterThan(Math.PI / 3);
    expect(Math.abs(folds[flip]?.angle ?? 0)).toBeGreaterThan(Math.PI / 3);
  });

  it.each([
    ['up', up, 'school-42'],
    ['down', down, 'maximo'],
  ] as const)(
    'changes clothes in the middle of the stairs on the way %s, while seen from the edge',
    (_, way, floor) => {
      const change = way.findIndex(({ wears }) => wears === floor);
      const { position } = way[change] ?? last(way);

      expect(Math.abs(foldOf(way[change] ?? last(way)).angle)).toBeGreaterThan(Math.PI / 3);
      expect(position).toBeGreaterThan(0.1);
      expect(position).toBeLessThan(0.9);
    },
  );

  it('wears the clothes of the floor they end up on, when many are crossed at once', () => {
    const hurried = last(film(characterAt('maximo'), wishFor(3), 0.25));

    expect(last(film(hurried, wishFor(8), 5)).wears).toBe('kasten');
  });
});

describe('a character whose visitor prefers less motion', () => {
  const wish: Wish = { position: 2.3, prefersLessMotion: true };

  it('is at the closest door at once, dressed for it', () => {
    const character = characterAfter(characterAt('maximo'), wish, FRAME);

    expect(isAtDoor(character, 'ada')).toBe(true);
    expect(character.wears).toBe('ada');
    expect(poseOf(character)).toBe('standing');
    expect(isAtRest(character, wish)).toBe(true);
  });
});

describe('a character at rest', () => {
  it('needs no drawing until the visitor asks for something', () => {
    expect(isAtRest(characterAt('maximo'), wishFor(0))).toBe(true);
    expect(isAtRest(characterAt('maximo'), wishFor(0.2))).toBe(false);
  });

  it('rests again once arrived and turned', () => {
    expect(isAtRest(last(film(characterAt('maximo'), wishFor(1), 5)), wishFor(1))).toBe(true);
    expect(isAtRest(last(film(characterAt('maximo'), wishFor(0.6), 5)), wishFor(0.6))).toBe(true);
  });
});
