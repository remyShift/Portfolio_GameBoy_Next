/** A part of the sheet the figure is drawn on, which is 300 units wide and 520 high, with y going down. */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** The figure stands in the middle of its sheet, with its soles at this height. */
export const FIGURE_MIDDLE = 150;
export const GROUND = 496;
