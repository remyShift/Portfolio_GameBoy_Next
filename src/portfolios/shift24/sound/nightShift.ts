import type { Tune } from '@/lib/music/loop';

/** A zither like the gayageum, its low strings, a soft bass and an hourglass drum. */
export type ShopVoice = 'melody' | 'strings' | 'bass' | 'drum';

/** The music of the shop, composed for it: slow, in twelve beats as many Korean songs, for a night without customers. */
export const NIGHT_SHIFT: Tune<ShopVoice> = {
  secondsPerStep: 0.29,
  sections: [
    {
      strings:
        'G3 - D4 G4 - D4 A4 - G4 D4 - - | C4 - G4 C5 - G4 E4 - G4 C4 - - | A3 - E4 A4 - E4 C5 - A4 E4 - - | D4 - A4 D5 - A4 G4 - A4 D4 - -',
      bass: 'G2 - - - - - - - - - - - | C3 - - - - - - - - - - - | A2 - - - - - - - - - - - | D3 - - - - - - - - - - -',
    },
    {
      melody:
        'D5 - - E5 - D5 G5 - - - - - | E5 - D5 C5 - - G4 - - - - - | A4 - - C5 - D5 E5 - - D5 - C5 | D5 - - - - - - - - . . .',
      strings:
        'G3 - D4 G4 - D4 A4 - G4 D4 - - | C4 - G4 C5 - G4 E4 - G4 C4 - - | A3 - E4 A4 - E4 C5 - A4 E4 - - | D4 - A4 D5 - A4 G4 - A4 D4 - -',
      bass: 'G2 - - - - - D3 - - - - - | C3 - - - - - G2 - - - - - | A2 - - - - - E3 - - - - - | D3 - - - - - A2 - - - - -',
      drum: 'kung . . . . . deok . . . . . | kung . . . . . deok . . deok . . | kung . . . . . deok . . . . . | kung . . . . . deok . . deok . .',
    },
    {
      melody:
        'G5 - - A5 - G5 E5 - - D5 - - | E5 - - G5 - E5 D5 - - C5 - - | A4 - C5 D5 - C5 A4 - - G4 - - | G4 - - - - - - - - . . .',
      strings:
        'G3 - D4 G4 - D4 A4 - G4 D4 - - | C4 - G4 C5 - G4 E4 - G4 C4 - - | A3 - E4 A4 - E4 D4 - A4 D4 - - | G3 - D4 G4 - D4 A4 - G4 D4 - -',
      bass: 'G2 - - - - - D3 - - - - - | C3 - - - - - G2 - - - - - | A2 - - - - - D3 - - - - - | G2 - - - - - D3 - - - - -',
      drum: 'kung . . deok . . kung . deok deok . . | kung . . deok . . kung . . deok . . | kung . . deok . . kung . deok deok . . | kung . . deok . . kung . . . . .',
    },
    {
      melody:
        'C5 - - D5 - E5 G5 - - E5 - - | D5 - E5 D5 - C5 A4 - - - - - | C5 - - A4 - G4 A4 - - C5 - - | D5 - - - - - E5 - D5 - - -',
      strings:
        'C4 - G4 C5 - G4 E4 - G4 C4 - - | D4 - A4 D5 - A4 A3 - E4 A4 - - | C4 - G4 C5 - G4 A3 - E4 A4 - - | D4 - A4 D5 - A4 G4 - A4 D4 - -',
      bass: 'C3 - - - - - G2 - - - - - | D3 - - - - - A2 - - - - - | C3 - - - - - A2 - - - - - | D3 - - - - - A2 - - - - -',
      drum: 'kung . . deok . . kung . deok deok . . | kung . . deok . . kung . . deok . . | kung . . deok . . kung . deok deok . . | kung . . deok . . kung . . deok . .',
    },
    {
      melody:
        'G5 - - - - - E5 - D5 - - - | C5 - - D5 - C5 A4 - - - - - | G4 - A4 C5 - A4 D5 - - C5 - A4 | G4 - - - - - - - - - - -',
      strings:
        'G3 - D4 G4 - D4 A4 - G4 D4 - - | C4 - G4 C5 - G4 A3 - E4 A4 - - | C4 - G4 C5 - G4 D4 - A4 D4 - - | G3 - D4 G4 - D4 A4 - G4 D4 - -',
      bass: 'G2 - - - - - D3 - - - - - | C3 - - - - - A2 - - - - - | C3 - - - - - D3 - - - - - | G2 - - - - - - - - - - -',
      drum: 'kung . . . . . deok . . . . . | kung . . . . . deok . . deok . . | kung . . . . . deok . . . . . | kung . . . . . . . . . . .',
    },
  ],
};
