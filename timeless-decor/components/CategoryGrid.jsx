import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import ProductImage from '@/components/ProductImage';
import Reveal from '@/components/Reveal';

export default function CategoryGrid({ categories }) {
  if (!categories?.length) return null;
  return (
    <section aria-labelledby="collections-title" className="section bg-ivory">
      <div className="container-x">
        <Reveal className="flex items-end justify-between border-b border-sand pb-6">
          <div>
            <p className="eyebrow">Shop by atmosphere</p>
            <h2 id="collections-title" className="section-title max-w-xl">Collections for every room</h2>
          </div>
          <Link href="/collection" className="hidden text-[0.68rem] uppercase tracking-[0.18em] text-cocoa underline decoration-sand underline-offset-8 hover:text-bronze sm:block">
            View all
          </Link>
        </Reveal>

        <ul className="mt-10 grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-12">
          {categories.map((c, i) => (
            <li key={c._id} className={`${i === 0 ? 'lg:col-span-5' : i === 1 ? 'lg:col-span-3' : 'lg:col-span-4'} ${i > 2 ? 'lg:col-span-4' : ''}`}>
              <Reveal delay={(i % 3) * 0.08}>
                <Link
                  href={`/collection?category=${c.slug}`}
                  className={`group relative block overflow-hidden bg-cream ${i === 0 ? 'aspect-[4/5]' : i === 1 ? 'aspect-[3/4] lg:mt-16' : 'aspect-[4/5]'}`}
                >
                  <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105">
                    <ProductImage src={c.image?.url} alt={`${c.name} collection`} />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-cocoa/70 via-cocoa/5 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-ivory sm:p-7">
                    <div>
                      <h3 className="text-3xl leading-none sm:text-[2rem]">{c.name}</h3>
                      <p className="mt-2 text-[0.62rem] uppercase tracking-[0.2em] text-ivory/75">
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
