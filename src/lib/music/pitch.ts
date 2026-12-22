const KEYS_OF_AN_OCTAVE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const TUNING_FORK = { frequency: 440, octave: 4, key: KEYS_OF_AN_OCTAVE.indexOf('A') };
const OCTAVE = 2;

/** In hertz, for a key and its octave, like `F#5`. */
export function frequencyOf(name: string): number {
  const key = KEYS_OF_AN_OCTAVE.indexOf(name.slice(0, -1));
  const octave = Number(name.slice(-1));
  if (key === -1 || Number.isNaN(octave)) throw new Error(`Not a key: ${name}`);
  const octavesAway = octave - TUNING_FORK.octave + (key - TUNING_FORK.key) / KEYS_OF_AN_OCTAVE.length;
  return TUNING_FORK.frequency * OCTAVE ** octavesAway;
}
