import { type Lettering, type Mark, PAPER, strokesOf, type Tint } from './marks';

// The paper left around a drawing when it is cut out: it keeps two black clothes apart.
const CUT_MARGIN = 3.5;

/** Which part of the figure a canvas shows, and how many pixels each of its units takes. */
interface View {
  left: number;
  top: number;
  scale: number;
}

/** Draws on a canvas in the units of the figure. */
export function createPen(canvas: HTMLCanvasElement, view: View) {
  const context = openView(canvas, view);

  const stroke = (path: Path2D, width: number, tint: Tint) => {
    context.lineWidth = width;
    context.strokeStyle = tint;
    context.stroke(path);
  };
  const fill = (path: Path2D, tint: Tint) => {
    context.fillStyle = tint;
    context.fill(path);
  };
  const draw = (mark: Mark) => {
    const path = new Path2D(mark.path);
    if (!('thickness' in mark) && mark.fill) fill(path, mark.fill);
    for (const { width, tint } of strokesOf(mark)) stroke(path, width, tint);
  };

  return {
    draw,
    /** A piece of paper: its marks, with a thin white margin all around. */
    drawPiece: (marks: readonly Mark[]) => {
      for (const mark of marks) stroke(new Path2D(mark.path), reachOf(mark) * 2, PAPER);
      marks.forEach(draw);
    },
    write: ({ text, size, x, y, ink }: Lettering, fontFamily: string) => {
      context.font = `900 ${size}px ${fontFamily}`;
      context.fillStyle = ink;
      context.fillText(text, x, y);
    },
    /** Keeps the rest of the drawing inside an outline. */
    stayWithin: (outline: string) => context.clip(new Path2D(outline)),
    /** Makes white what is still empty, behind the drawing. */
    whiten: () => {
      context.globalCompositeOperation = 'destination-over';
      context.fillStyle = PAPER;
      context.fillRect(view.left, view.top, canvas.width, canvas.height);
    },
    /** Red, green, blue and opacity of each pixel. */
    readPixels: () => context.getImageData(0, 0, canvas.width, canvas.height).data,
  };
}

function openView(canvas: HTMLCanvasElement, { left, top, scale }: View): CanvasRenderingContext2D {
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('This browser draws nothing on a canvas');
  context.scale(scale, scale);
  context.translate(-left, -top);
  context.lineJoin = 'round';
  context.lineCap = 'round';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  return context;
}

/** How far a piece of paper goes on each side of the path of a mark. */
export function reachOf(mark: Mark): number {
  const widest = Math.max(0, ...strokesOf(mark).map(({ width }) => width));
  return widest / 2 + CUT_MARGIN;
}
