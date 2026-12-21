import { EMAIL_ADDRESS } from '@/content/facts';
import { type AddressCopy, useAddressCopy } from '@/content/useAddressCopy';
import { BUTTON } from './controls/styles';
import type { Product, ShopWords, Step } from './shopWords';

const HEADING = 'border-seam mt-5 mb-2.5 border-t-2 border-dashed pt-4 text-[1.0625rem] font-bold';
const LINE = 'flex justify-between gap-3.5';
const WIDE_BUTTON = `${BUTTON} border-ink mt-2.5 w-full cursor-pointer border-2 font-sans`;
const LOGO = 'SHIFT24';

/** What the till prints: the career, the projects, from when Rémy is available and where to write. Plain HTML (ADR 0013). */
export default function Ticket({ shop }: { shop: ShopWords }) {
  const { ticket, products, controls } = shop;
  return (
    <article className="torn bg-receipt text-ink font-receipt w-full max-w-100 px-5.5 pt-8.5 pb-11 text-[0.9375rem] leading-normal">
      <p className="font-logo text-center text-[2.375rem] leading-tight font-extrabold italic">{LOGO}</p>
      <p className="text-center">{ticket.customer}</p>
      <p className="text-center">{ticket.place}</p>
      <h2 className={HEADING}>{ticket.career}</h2>
      <Career steps={ticket.steps} />
      <h2 className={HEADING}>{ticket.projects}</h2>
      <Projects products={products} />
      <p className={`${HEADING} ${LINE} text-xl`}>
        <span>{ticket.total}</span> <span>{ticket.sum}</span>
      </p>
      <p className="font-sans">{ticket.availability}</p>
      <a href={`mailto:${EMAIL_ADDRESS}`} className={`${WIDE_BUTTON} bg-ink text-white`}>
        {controls.write}
      </a>
      <CopyAddress controls={controls} />
      <div aria-hidden="true" className="barcode mt-4.5 mb-2 h-13.5" />
      <p className="text-center select-all">{EMAIL_ADDRESS}</p>
      <p className="mt-4 text-center font-sans">{ticket.volvic}</p>
      <p className="text-center">
        <span lang="ko">감사합니다</span>, {ticket.thanks}
      </p>
    </article>
  );
}

function Career({ steps }: { steps: Step[] }) {
  return (
    <ol className="grid gap-4">
      {steps.map(({ id, title, years, text, link }) => (
        <li key={id}>
          <h3 className={`${LINE} font-bold`}>
            <span>{title}</span> <span className="shrink-0">{years}</span>
          </h3>
          <p className="mt-0.5 font-sans">{text}</p>
          {link && (
            <a
              href={link.url}
              target="_blank"
              rel="noopener"
              className="text-shop focus-visible:outline-shop inline-block py-2.5 font-sans font-bold underline focus-visible:outline-3"
            >
              {link.label}
            </a>
          )}
        </li>
      ))}
    </ol>
  );
}

function Projects({ products }: { products: Product[] }) {
  return (
    <ul>
      {products.map(({ project, name, years }) => (
        <li key={project} className={`${LINE} py-0.5`}>
          <span>{name}</span> <span className="shrink-0">{years}</span>
        </li>
      ))}
    </ul>
  );
}

/** Copies the address, and says whether the browser let it. */
function CopyAddress({ controls }: { controls: ShopWords['controls'] }) {
  const { copy, copyAddress } = useAddressCopy();
  const labels: Record<AddressCopy, string> = {
    'not-yet': controls.copy,
    copied: controls.copied,
    refused: controls.copyRefused,
  };
  return (
    <button type="button" aria-live="polite" onClick={() => void copyAddress()} className={WIDE_BUTTON}>
      {labels[copy]}
    </button>
  );
}
