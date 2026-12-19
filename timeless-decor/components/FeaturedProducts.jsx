import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';

export default function FeaturedProducts({ products, wa }) {
  return (
    <section aria-labelledby="featured-title" className="section bg-cream/60">
      <div className="container-x">
        <Reveal className="flex flex-col items-start justify-between gap-6 border-b border-sand pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Hand-picked for you</p>
            <h2 id="featured-title" className="section-title">
              Featured Products
            </h2>
          </div>
          <Link href="/collection" className="btn-outline btn-sm">
            View all products
          </Link>
        </Reveal>

        {products.length === 0 ? (
          <p className="mt-12 border border-dashed border-sand bg-white/60 p-10 text-center text-charcoal-soft">
            New pieces are on their way. Visit the{' '}
            <Link href="/collection" className="text-bronze underline underline-offset-4">
              collection
            </Link>{' '}
            soon.
          </p>
        ) : (
          <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p, i) => (
              <li key={p._id} className="flex">
                <div className="flex w-full">
                  <ProductCard product={p} wa={wa} index={i} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
