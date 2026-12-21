import { BUTTON } from './controls/styles';
import type { Product } from './shopWords';

/** Every product of the shop, in the words that its door tells and in the order of the fridges. */
export default function TextVersion({ products }: { products: Product[] }) {
  return (
    <ol className="mx-auto grid max-w-xl gap-4 px-4 pb-10 leading-normal">
      {products.map((product) => (
        <li key={product.project}>
          <ProductWords product={product} />
        </li>
      ))}
    </ol>
  );
}

function ProductWords({ product }: { product: Product }) {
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
        <a href={link.url} className={`${BUTTON} bg-shop justify-self-start text-white`}>
          {link.label}
        </a>
      )}
    </article>
  );
}
