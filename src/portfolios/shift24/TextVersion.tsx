import { type LinkFocus, useLinkFocus } from '@/scene/useLinkFocus';
import { BUTTON } from './controls/styles';
import type { Product } from './shopWords';

interface TextVersionProps {
  products: Product[];
  /** On the page when the shop cannot be. Otherwise read only by screen readers, and on a page without JavaScript. */
  isShown: boolean;
}

const HIDDEN_BY_THE_SHOP = 'sr-only noscript:not-sr-only';

/** Every product of the shop, in the words that its door tells and in the order of the fridges. */
export default function TextVersion({ products, isShown }: TextVersionProps) {
  // Why: each link is behind the door of its fridge.
  const focus = useLinkFocus({ isShown });
  return (
    <div className={isShown ? '' : HIDDEN_BY_THE_SHOP}>
      <ol className="mx-auto grid max-w-xl gap-4 px-4 pb-10 leading-normal">
        {products.map((product) => (
          <li key={product.project}>
            <ProductWords product={product} focus={focus} />
          </li>
        ))}
      </ol>
    </div>
  );
}

function ProductWords({ product, focus }: { product: Product; focus: LinkFocus }) {
  const { name, kind, koreanKind, story, stacks, link } = product;
  return (
    <article className="text-ink border-shop grid gap-2.5 rounded-lg border-t-8 bg-white p-5">
      <h2 className="font-logo text-2xl leading-tight font-extrabold">{name}</h2>
      <p>
        {kind}, <span lang="ko">{koreanKind}</span>
      </p>
      <p>{story}</p>
      <p className="font-bold">{stacks}</p>
      {link && (
        <a href={link.url} className={`${BUTTON} bg-shop justify-self-start text-white`} {...focus}>
          {link.label}
        </a>
      )}
    </article>
  );
}
