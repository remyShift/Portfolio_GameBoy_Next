/** The fonts of the shop, as the canvases write with them: each one takes a size in pixels. */
export interface Lettering {
  /** Korean signs. */
  hangul: (size: number) => string;
  /** The logo of the shop, leaning. */
  logo: (size: number) => string;
  /** The names of the projects over their fridges. */
  sign: (size: number) => string;
  /** The screen of the till. */
  screen: (size: number) => string;
  /** What a finger wrote in the fog. */
  finger: (size: number) => string;
}
