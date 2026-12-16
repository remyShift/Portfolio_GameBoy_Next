import { describe, expect, it } from 'vitest';
import {
  type Character,
  characterAfter,
  characterOn,
  foldOf,
  isAtRest,
  poseOf,
  ringBell,
  type Wish,
} from './character';

const FRAME = 1 / 60;
const STANDING: Wish = { floor: 'maximo', steering: 0, prefersLessMotion: false };
const WALKING_RIGHT: Wish = { ...STANDING, steering: 1 };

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

const last = (frames: Character[]) => frames.at(-1) ?? characterOn('maximo');
const posesOf = (frames: Character[]) => frames.map(poseOf).filter((pose, index, poses) => pose !== poses[index - 1]);

describe('a character who walks', () => {
  it('stands still until asked to go somewhere', () => {
    expect(film(characterOn('maximo'), STANDING, 1).map(poseOf)).not.toContain('striding');
  });

  it('puts one foot in front of the other', () => {
    expect(posesOf(film(characterOn('maximo'), WALKING_RIGHT, 0.6)).slice(0, 3)).toEqual([
      'striding',
      'passing',
      'striding',
    ]);
  });

  it('stands again as soon as they stop', () => {
    const walked = last(film(characterOn('maximo'), WALKING_RIGHT, 0.5));

    expect(poseOf(characterAfter(walked, STANDING, FRAME))).toBe('standing');
  });

  it('stops at the end of the landing, and stands there', () => {
    const [before, after] = film(characterOn('maximo'), WALKING_RIGHT, 10).slice(-2);

    expect(after?.place).toBe(before?.place);
    expect(after && poseOf(after)).toBe('standing');
  });
});

describe('a character made of paper', () => {
  const WALKING_LEFT: Wish = { ...STANDING, steering: -1 };
  const ON_THE_NEXT_FLOOR: Wish = { ...STANDING, floor: 'school-42' };

  it('flips like a card to go the other way', () => {
    expect(foldOf(characterOn('maximo'))).toEqual({ side: 'right', angle: 0 });
    expect(foldOf(last(film(characterOn('maximo'), WALKING_LEFT, 2)))).toEqual({ side: 'left', angle: 0 });
  });

  it('only shows its other side once seen from the edge', () => {
    const folds = film(characterOn('maximo'), WALKING_LEFT, 2).map(foldOf);
    const flip = folds.findIndex(({ side }) => side === 'left');

    expect(folds[flip - 1]?.angle).toBeGreaterThan(Math.PI / 3);
    expect(folds[flip]?.angle).toBeLessThan(-Math.PI / 3);
  });

  it('stays turned the way they went', () => {
    const gone = last(film(characterOn('maximo'), WALKING_LEFT, 1));

    expect(foldOf(last(film(gone, STANDING, 1))).side).toBe('left');
  });

  it('changes clothes while seen from the edge, and ends up on the same side', () => {
    const frames = film(characterOn('maximo'), ON_THE_NEXT_FLOOR, 2);
    const change = frames.findIndex(({ wears }) => wears === 'school-42');

    expect(Math.abs(foldOf(frames[change] ?? last(frames)).angle)).toBeGreaterThan(Math.PI / 3);
    expect(foldOf(last(frames))).toEqual({ side: 'right', angle: 0 });
  });

  it('wears the clothes of the last floor asked for, when many are crossed at once', () => {
    const turning = last(film(characterOn('maximo'), ON_THE_NEXT_FLOOR, 0.25));

    expect(last(film(turning, { ...STANDING, floor: 'spash' }, 2)).wears).toBe('spash');
  });

  it('turns and changes at once for a visitor who prefers less motion', () => {
    const wish: Wish = { floor: 'ada', steering: -1, prefersLessMotion: true };
    const character = characterAfter(characterOn('maximo'), wish, FRAME);

    expect(character.wears).toBe('ada');
    expect(foldOf(character)).toEqual({ side: 'left', angle: 0 });
  });
});

describe('a character who rings', () => {
  it('raises a finger to the bell, then stands', () => {
    const poses = posesOf(film(ringBell(characterOn('maximo')), STANDING, 2));

    expect(poses).toEqual(['ringing', 'standing']);
  });

  it('walks away at once when asked to', () => {
    const leaving = characterAfter(ringBell(characterOn('maximo')), WALKING_RIGHT, FRAME);

    expect(poseOf(leaving)).toBe('striding');
    expect(poseOf(characterAfter(leaving, STANDING, FRAME))).toBe('standing');
  });
});

describe('a character at rest', () => {
  it('needs no drawing until the visitor asks for something', () => {
    expect(isAtRest(characterOn('maximo'), STANDING)).toBe(true);
    expect(isAtRest(characterOn('maximo'), WALKING_RIGHT)).toBe(false);
    expect(isAtRest(characterOn('maximo'), { ...STANDING, floor: 'ada' })).toBe(false);
    expect(isAtRest(ringBell(characterOn('maximo')), STANDING)).toBe(false);
  });

  it('rests again once everything is done', () => {
    const wish: Wish = { ...STANDING, floor: 'ada' };

    expect(isAtRest(last(film(ringBell(characterOn('maximo')), wish, 3)), wish)).toBe(true);
  });

  it('rests at the end of the landing, even when pushed further', () => {
    expect(isAtRest(last(film(characterOn('maximo'), WALKING_RIGHT, 5)), WALKING_RIGHT)).toBe(true);
  });
});
