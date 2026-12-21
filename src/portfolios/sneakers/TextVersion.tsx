import { EMAIL_ADDRESS } from '@/content/facts';
import { type LinkFocus, useLinkFocus } from '@/scene/useLinkFocus';
import { BUTTON } from './controls/styles';
import { BOX_LOOKS, EMPTY_BOX_LOOK } from './looks';
import type { Box, EmptyBox, PileWords, Step } from './pileWords';

interface TextVersionProps {
  pile: PileWords;
  /** On the page when the pile cannot be. Otherwise read only by screen readers, and on a page without JavaScript. */
  isShown: boolean;
}

const LINK = `${BUTTON} bg-ink text-paper mt-1 justify-self-start`;
const HIDDEN_BY_THE_PILE = 'sr-only noscript:not-sr-only';

/** Everything that the pile tells, in the same words and in its order: the boxes, the gauge, then the empty box. */
export default function TextVersion({ pile, isShown }: TextVersionProps) {
  const { boxes, steps, emptyBox, label } = pile;
  // Why: each link is on the pile, on the sheet of a box or on a card.
  const focus = useLinkFocus({ isShown });
  return (
    <div className={isShown ? '' : HIDDEN_BY_THE_PILE}>
      <div className="mx-auto grid max-w-xl gap-6 px-4 pb-16 text-lg leading-snug">
        <ol className="grid gap-5">
          {boxes.map((box) => (
            <li key={box.project}>
              <BoxLabel box={box} label={label} colour={BOX_LOOKS[box.project].box} focus={focus} />
            </li>
          ))}
        </ol>
        <ol className="border-ink grid gap-6 border-l-4 py-2 pl-5">
          {steps.map((step) => (
            <li key={step.title}>
              <StepOfTheGauge step={step} focus={focus} />
            </li>
          ))}
        </ol>
        <EmptyBoxLabel box={emptyBox} label={label} write={pile.controls.write} focus={focus} />
      </div>
    </div>
  );
}

interface LabelProps {
  label: PileWords['label'];
  colour: string;
}

function BoxLabel({ box, label, colour, focus }: LabelProps & { box: Box; focus: LinkFocus }) {
  const { name, line, story, colourway, size, link } = box;
  return (
    <article className="bg-paper border-ink overflow-hidden rounded-md border-2">
      <div aria-hidden="true" className="border-ink h-4 border-b-2" style={{ background: colour }} />
      <div className="grid gap-3 p-5">
        <Heading name={name} line={line} size={size} label={label} />
        <p className="text-sm">
          <span className="font-bold">{label.colourway}</span> {colourway}
        </p>
        <p>{story}</p>
        {link && (
          <a href={link.url} className={LINK} {...focus}>
            {link.label}
          </a>
        )}
      </div>
    </article>
  );
}

function Heading({ name, line, size, label }: Pick<Box, 'name' | 'line' | 'size'> & Pick<LabelProps, 'label'>) {
  return (
    <div className="border-ink flex items-start justify-between gap-4 border-b-2 pb-3">
      <div>
        <h2 className="font-figure text-2xl leading-tight">{name}</h2>
        <p className="mt-1">{line}</p>
      </div>
      <dl className="text-right">
        <dt className="text-sm font-bold">{label.size}</dt>
        <dd className="font-figure text-4xl leading-none whitespace-nowrap">{size}</dd>
      </dl>
    </div>
  );
}

function StepOfTheGauge({ step, focus }: { step: Step; focus: LinkFocus }) {
  const { title, dates, text, link } = step;
  return (
    <article className="grid gap-1">
      <h2 className="font-figure text-xl leading-tight">{title}</h2>
      <p className="text-sm font-bold tracking-wide uppercase">{dates}</p>
      <p>{text}</p>
      {link && (
        <a href={link.url} className={LINK} {...focus}>
          {link.label}
        </a>
      )}
    </article>
  );
}

interface EmptyBoxLabelProps extends Pick<LabelProps, 'label'> {
  box: EmptyBox;
  write: string;
  focus: LinkFocus;
}

function EmptyBoxLabel({ box, label, write, focus }: EmptyBoxLabelProps) {
  const { name, line, text, size, volvic } = box;
  return (
    <article
      className="border-ink grid gap-3 rounded-md border-2 border-dashed p-5"
      style={{ background: EMPTY_BOX_LOOK.box }}
    >
      <Heading name={name} line={line} size={size} label={label} />
      <p>{text}</p>
      <a href={`mailto:${EMAIL_ADDRESS}`} className={LINK} {...focus}>
        {write}
      </a>
      <p className="text-sm">{volvic}</p>
    </article>
  );
}
