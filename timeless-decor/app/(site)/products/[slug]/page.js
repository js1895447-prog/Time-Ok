import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProductGallery from '@/components/ProductGallery';
import ProductInfo from '@/components/ProductInfo';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';
import ProductViewTracker from '@/components/ProductViewTracker';
import ProductReviews from '@/components/ProductReviews';
import WallPreview from '@/components/WallPreview';
import { getProductBySlug, getRelatedProducts, getSettings } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: 'Product not found' };
  const description = (product.shortDescription || product.description).replace(/\s+/g, ' ').slice(0, 155);
  const image = product.images?.[0]?.url;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: { title: product.name, description, type: 'website', ...(image && { images: [{ url: image, alt: product.name }] }) },
    twitter: { card: 'summary_large_image', title: product.name, description, ...(image && { images: [image] }) },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [settings, related] = await Promise.all([getSettings(), getRelatedProducts(product, 4)]);
  const wa = { number: settings.whatsappNumber, businessName: settings.businessName, currency: settings.currency };
  const site = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.images?.map((i) => i.url),
    category: product.category?.name,
    brand: { '@type': 'Brand', name: settings.businessName },
    ...(product.price != null && {
      offers: {
        '@type': 'Offer',
        price: product.price,
        priceCurrency: settings.currency === '₹' ? 'INR' : settings.currency === '$' ? 'USD' : undefined,
        url: `${site}/products/${product.slug}`,
        availability: 'https://schema.org/InStock',
      },
    }),
  };

  return (
    <article>
      <ProductViewTracker productId={String(product._id)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <nav aria-label="Breadcrumb" className="container-x pt-7 text-[0.62rem] uppercase tracking-[0.16em] text-charcoal-soft">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-bronze">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/collection" className="hover:text-bronze">
              Collection
            </Link>
          </li>
          {product.category && (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={`/collection?category=${product.category.slug}`} className="hover:text-bronze">
                  {product.category.name}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden="true">/</li>
          <li className="text-charcoal" aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="container-x grid gap-10 border-b border-sand py-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16 lg:py-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <ProductGallery images={product.images} name={product.name} />
        </div>
        <ProductInfo product={product} wa={wa} />
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="section bg-cream/60">
          <div className="container-x">
            <Reveal className="text-center">
              <p className="eyebrow">You may also like</p>
              <h2 id="related-title" className="section-title">
                Related Products
              </h2>
            </Reveal>
            <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p, i) => (
                <li key={p._id} className="flex">
                  <div className="flex w-full">
                    <ProductCard product={p} wa={wa} index={i} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <ProductReviews product={product} />
      <WallPreview product={product} />
    </article>
  );
}
