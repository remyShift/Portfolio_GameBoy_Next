import type { Tune } from '@/lib/music/loop';
import type { ConsoleVoice, Sounds } from './soundChip';

/** The music of the console, composed for it: a slow waltz in E minor, for a camp at the foot of a mountain. */
export const CAMP: Tune<ConsoleVoice> & Sounds = {
  secondsPerStep: 0.3125,
  echoDelay: 0.625,
  instruments: {
    pulse1: { duty: 0.5, volume: 0.16, attack: 0.02, decay: 1.4, release: 0.09, vibrato: 9 },
    pulse2: { duty: 0.25, volume: 0.12, attack: 0.006, decay: 0.42, release: 0.06 },
    wave: { volume: 0.2, attack: 0.02, decay: 1.6, release: 0.08 },
    noise: { volume: 0.14 },
  },
  sections: [
    {
      pulse2: 'E4 G4 B4 F#5 B4 G4 | C4 G4 B4 E5 B4 G4 | E4 G4 B4 F#5 B4 G4 | C4 G4 B4 E5 B4 G4',
      wave: '. . . . . . | . . . . . . | E2 - - - - - | C3 - - - - -',
    },
    {
      pulse1:
        '. . B4 - E5 - | G5 - - - F#5 E5 | E5 - - - - - | D5 - - - B4 - | . . B4 - E5 - | B5 - - - A5 G5 | A5 - - G5 - E5 | F#5 - - - - -',
      pulse2:
        'E4 G4 B4 F#5 B4 G4 | C4 G4 B4 E5 B4 G4 | A3 E4 G4 C5 G4 E4 | B3 F#4 A4 D5 A4 F#4 | E4 G4 B4 F#5 B4 G4 | C4 G4 B4 E5 B4 G4 | A3 E4 G4 C5 G4 E4 | D4 F#4 A4 E5 A4 F#4',
      wave: 'E2 - - - B2 - | C3 - - - G2 - | A2 - - - E3 - | B2 - - - F#2 - | E2 - - - B2 - | C3 - - - G2 - | A2 - - - E3 - | F#2 - - - A2 -',
    },
    {
      pulse1:
        'G5 - - F#5 - E5 | G5 - - - B5 - | C6 - - B5 - G5 | A5 - - - F#5 - | G5 - - E5 - G5 | F#5 - - A5 - D5 | E5 - - - - - | - - - . . .',
      pulse2:
        'E4 G4 B4 F#5 B4 G4 | C4 G4 B4 E5 B4 G4 | A3 E4 G4 C5 G4 E4 | B3 F#4 A4 D5 A4 F#4 | C4 G4 B4 E5 B4 G4 | D4 F#4 A4 E5 A4 F#4 | E4 G4 B4 F#5 B4 G4 | E4 G4 B4 F#5 B4 G4',
      wave: 'E2 - - - B2 - | C3 - - - G2 - | A2 - - - E3 - | B2 - - - F#2 - | C3 - - - G2 - | F#2 - - - A2 - | E2 - - - B2 - | E2 - - - B2 -',
      noise:
        '. . hat . hat . | . . hat . hat . | . . hat . hat . | . . hat . hat . | . . hat . hat . | . . hat . hat . | . . hat . hat . | . . hat . hat .',
    },
    {
      pulse1:
        'D5 - - G5 - A5 | B5 - A5 - F#5 - | G5 - - - B5 - | A5 - - F#5 - D5 | E5 - - G5 - C6 | B5 - - - G5 - | A5 - - C6 - E6 | D#6 - - - B5 -',
      pulse2:
        'G3 D4 G4 B4 G4 D4 | D4 F#4 A4 E5 A4 F#4 | E4 G4 B4 F#5 B4 G4 | B3 F#4 A4 D5 A4 F#4 | C4 G4 B4 E5 B4 G4 | B3 D4 G4 D5 G4 D4 | A3 E4 G4 C5 G4 E4 | B3 D#4 A4 B4 A4 D#4',
      wave: 'G2 - - - D3 - | F#2 - - - A2 - | E2 - - - B2 - | B2 - - - F#2 - | C3 - - - G2 - | B2 - - - D3 - | A2 - - - E3 - | B2 - - - F#2 -',
      noise:
        'kick . hat . hat . | kick . hat . hat . | kick . hat . hat . | kick . hat . hat . | kick . hat . hat . | kick . hat . hat . | kick . hat . hat . | kick . hat . hat .',
    },
    {
      pulse1:
        '. . B4 - E5 - | G5 - - - F#5 E5 | C5 - - E5 - - | D5 - - F#5 - - | E5 - - G5 - B5 | A5 - - - - G5 | F#5 - - D#5 - - | E5 - - - - -',
      pulse2:
        'E4 G4 B4 F#5 B4 G4 | C4 G4 B4 E5 B4 G4 | A3 E4 G4 C5 G4 E4 | B3 F#4 A4 D5 A4 F#4 | C4 G4 B4 E5 B4 G4 | A3 E4 G4 C5 G4 E4 | B3 D#4 A4 B4 A4 D#4 | E4 G4 B4 F#5 B4 G4',
      wave: 'E2 - - - B2 - | C3 - - - G2 - | A2 - - - E3 - | B2 - - - F#2 - | C3 - - - G2 - | A2 - - - E3 - | B2 - - - F#2 - | E2 - - - B2 -',
    },
    {
      pulse1: '. . . . . . | . . . . . . | . . . . . . | . . . . . .',
      pulse2: 'E4 G4 B4 F#5 B4 G4 | C4 G4 B4 E5 B4 G4 | A3 E4 G4 C5 G4 E4 | B3 E4 F#4 B4 F#4 E4',
      wave: 'E2 - - - - - | C3 - - - - - | A2 - - - - - | B2 - - - - -',
    },
  ],
};
