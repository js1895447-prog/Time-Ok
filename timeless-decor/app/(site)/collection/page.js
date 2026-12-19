import { Suspense } from 'react';
import Link from 'next/link';
import CollectionFilters from '@/components/CollectionFilters';
import ProductCard from '@/components/ProductCard';
import { getCategories, getSettings, listProducts } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ searchParams }) {
  const categories = searchParams?.category ? await getCategories() : [];
  const cat = categories.find((c) => c.slug === searchParams?.category);
  const title = cat ? cat.name : searchParams?.group === 'clocks' ? 'Wall Clocks' : searchParams?.group === 'decor' ? 'Wall Decor' : 'Our Collection';
  return {
    title,
    description: cat?.description || `Browse our ${title.toLowerCase()}: elegant wall clocks, wall art and decorative pieces for every home.`,
    alternates: { canonical: '/collection' + (cat ? `?category=${cat.slug}` : '') },
  };
}

function pageHref(searchParams, page) {
  const p = new URLSearchParams();
  ['q', 'category', 'group', 'sort', 'minPrice', 'maxPrice'].forEach((k) => searchParams?.[k] && p.set(k, searchParams[k]));
  if (page > 1) p.set('page', String(page));
  const qs = p.toString();
  return `/collection${qs ? `?${qs}` : ''}`;
}

const str = (v) => (typeof v === 'string' ? v : '');

export default async function CollectionPage({ searchParams }) {
  const [settings, categories, result] = await Promise.all([
    getSettings(),
    getCategories(),
    listProducts({
      q: str(searchParams?.q),
      category: str(searchParams?.category),
      group: str(searchParams?.group),
      sort: str(searchParams?.sort) || 'newest',
      page: str(searchParams?.page) || 1,
      limit: 12,
      minPrice: str(searchParams?.minPrice) ? Number(searchParams.minPrice) : undefined,
      maxPrice: str(searchParams?.maxPrice) ? Number(searchParams.maxPrice) : undefined,
    }),
  ]);

  const wa = { number: settings.whatsappNumber, businessName: settings.businessName, currency: settings.currency };
  const activeCat = categories.find((c) => c.slug === searchParams?.category);
  const heading = activeCat
    ? activeCat.name
    : searchParams?.group === 'clocks'
      ? 'Wall Clocks'
      : searchParams?.group === 'decor'
        ? 'Wall Decor'
        : 'Our Collection';

  return (
    <>
      <header className="relative overflow-hidden border-b border-sand bg-cream">
        <div className="container-x grid min-h-[300px] items-center sm:min-h-[360px] lg:grid-cols-[1fr_0.78fr]">
          <div className="py-14 lg:py-20">
            <p className="eyebrow">{settings.businessName} · The collection</p>
            <h1 className="mt-5 max-w-3xl text-5xl leading-[0.95] sm:text-7xl">{heading}</h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-charcoal-soft">
              {activeCat?.description || 'Explore considered wall clocks and decorative pieces chosen for expressive, beautifully lived-in interiors.'}
            </p>
          </div>
          {activeCat?.image?.url && (
            <div className="absolute inset-y-0 right-0 hidden w-[38%] lg:block">
              <img src={activeCat.image.url} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-cream via-cream/20 to-transparent" />
            </div>
          )}
        </div>
      </header>

      <section aria-label="Products" className="section !pt-10 sm:!pt-14">
        <div className="container-x">
          <Suspense fallback={<div className="h-28" />}>
            <CollectionFilters categories={categories} />
          </Suspense>

          <p className="mt-8 text-sm text-charcoal-soft" aria-live="polite">
            {result.total} {result.total === 1 ? 'product' : 'products'}
            {searchParams?.q ? ` for “${str(searchParams.q)}”` : ''}
          </p>

          {result.products.length === 0 ? (
            <div className="mt-6 border border-dashed border-sand bg-white/70 px-6 py-20 text-center">
              <h2 className="text-3xl">No products found</h2>
              <p className="mx-auto mt-3 max-w-md text-charcoal-soft">
                Try a different search or category. If you can’t find what you’re looking for, we’d be happy to help.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/collection" className="btn-outline">
                  Clear filters
                </Link>
                <Link href="/contact" className="btn-primary">
                  Contact us
                </Link>
              </div>
            </div>
          ) : (
            <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {result.products.map((p, i) => (
                <li key={p._id} className="flex">
                  <div className="flex w-full">
                    <ProductCard product={p} wa={wa} index={i} />
                  </div>
                </li>
              ))}
            </ul>
          )}

          {result.pages > 1 && (
            <nav aria-label="Pagination" className="mt-14 flex items-center justify-center gap-2">
              {result.page > 1 && (
                <Link href={pageHref(searchParams, result.page - 1)} className="btn-outline btn-sm">
                  Previous
                </Link>
              )}
              <span className="px-4 text-sm text-charcoal-soft">
                Page {result.page} of {result.pages}
              </span>
              {result.page < result.pages && (
                <Link href={pageHref(searchParams, result.page + 1)} className="btn-outline btn-sm">
                  Next
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
