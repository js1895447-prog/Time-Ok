import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';

export default function CollectionShowcase({ id, eyebrow, title, products, wa }) {
  if (!products?.length) return null;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="section border-t border-sand/60 bg-ivory">
      <div className="container-x">
        <Reveal className="flex flex-col items-start justify-between gap-6 border-b border-sand pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h2 id={`${id}-title`} className="section-title">{title}</h2>
          </div>
          <Link href="/collection" className="btn-outline btn-sm">View collection</Link>
        </Reveal>
        <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product, index) => (
            <li key={product._id} className="flex">
              <div className="flex w-full">
                <ProductCard product={product} wa={wa} index={index} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
