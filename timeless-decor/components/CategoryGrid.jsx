import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import ProductImage from '@/components/ProductImage';
import Reveal from '@/components/Reveal';

export default function CategoryGrid({ categories }) {
  if (!categories?.length) return null;
  return (
    <section aria-labelledby="collections-title" className="section bg-ivory">
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Shop by style</p>
          <h2 id="collections-title" className="section-title">
            Featured Collections
          </h2>
        </Reveal>

        <ul className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <li key={c._id}>
              <Reveal delay={(i % 3) * 0.08}>
                <Link
                  href={`/collection?category=${c.slug}`}
                  className="group relative block aspect-[4/5] overflow-hidden bg-cream sm:aspect-[5/6]"
                >
                  <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105">
                    <ProductImage src={c.image?.url} alt={`${c.name} collection`} />
                  </div>
                  <div className="absolute inset-0 bg-charcoal/25 transition-colors duration-500 group-hover:bg-charcoal/40" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-6 text-white">
                    <div>
                      <h3 className="text-2xl sm:text-[1.7rem]">{c.name}</h3>
                      <p className="mt-1 text-xs uppercase tracking-[0.2em] text-white/80">
                        {c.productCount} {c.productCount === 1 ? 'piece' : 'pieces'}
                      </p>
                    </div>
                    <ArrowUpRight
                      size={22}
                      strokeWidth={1.5}
                      className="shrink-0 transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                    />
                  </div>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
