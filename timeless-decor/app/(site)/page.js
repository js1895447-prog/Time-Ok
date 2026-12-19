import Hero from '@/components/Hero';
import CategoryGrid from '@/components/CategoryGrid';
import FeaturedProducts from '@/components/FeaturedProducts';
import TimeOKExperience from '@/components/TimeOKExperience';
import WhyChooseUs from '@/components/WhyChooseUs';
import ContactSection from '@/components/ContactSection';
import CollectionShowcase from '@/components/CollectionShowcase';
import HomeReviews from '@/components/HomeReviews';
import HomeBanners from '@/components/HomeBanners';
import HomeFaqs from '@/components/HomeFaqs';
import Review from '@/models/Review';
import Banner from '@/models/Banner';
import Faq from '@/models/Faq';
import { connectDB } from '@/lib/db';
import { getCategories, getSettings, listProducts, plain } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: { absolute: `${process.env.NEXT_PUBLIC_BUSINESS_NAME || 'Timeless Decor'} | Elegant Wall Clocks & Home Decor` },
  description:
    'Shop modern, luxury and wooden wall clocks, wall art and decorative pieces from a trusted family-owned home decor business.',
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  await connectDB();
  const [settings, categories, featured, bestsellers, trending, newest, mostViewed, approvedReviews, banners, faqs] = await Promise.all([
    getSettings(),
    getCategories({ withCounts: true }),
    listProducts({ featured: true, limit: 8 }),
    listProducts({ bestseller: true, sort: 'popularity', limit: 8 }),
    listProducts({ trending: true, sort: 'popularity', limit: 8 }),
    listProducts({ sort: 'newest', limit: 8 }),
    listProducts({ sort: 'popularity', limit: 8 }),
    Review.find({ status: 'approved' }).sort({ createdAt: -1 }).limit(3).lean(),
    Banner.find({ active: true, placement: 'homepage' }).sort({ order: 1, createdAt: -1 }).limit(6).lean(),
    Faq.find({ active: true }).sort({ order: 1, createdAt: 1 }).limit(12).lean(),
  ]);

  let products = featured.products;
  if (products.length === 0) products = (await listProducts({ limit: 8 })).products; // nothing starred yet: show newest
  const heroImage = settings.heroImage?.url ? settings.heroImage : products[0]?.images?.[0] || null;
  const reviews = plain(approvedReviews);
  const activeSections = new Set(settings.homepageSections || ['categories', 'featured', 'bestsellers', 'trending', 'newArrivals', 'mostViewed', 'reviews', 'experience', 'whyChooseUs', 'contact', 'banners', 'faqs']);

  const wa = { number: settings.whatsappNumber, businessName: settings.businessName, currency: settings.currency };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: settings.businessName,
    description: settings.tagline,
    ...(settings.phone && { telephone: settings.phone }),
    ...(settings.email && { email: settings.email }),
    ...(settings.address && { address: settings.address }),
    ...(process.env.NEXT_PUBLIC_SITE_URL && { url: process.env.NEXT_PUBLIC_SITE_URL }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Hero image={heroImage} heading={settings.heroHeading} description={settings.heroDescription} />
      {settings.promotionalText && <p className="border-b border-sand bg-cream px-4 py-3 text-center text-sm text-charcoal-soft">{settings.promotionalText}</p>}
      {activeSections.has('banners') && <HomeBanners banners={plain(banners)} />}
      {activeSections.has('categories') && <CategoryGrid categories={categories.slice(0, 6)} />}
      {activeSections.has('featured') && <FeaturedProducts products={products} wa={wa} />}
      {activeSections.has('bestsellers') && bestsellers.products.length > 0 && (
        <CollectionShowcase id="bestsellers" eyebrow="Customer favourites" title="Best Sellers" products={bestsellers.products} wa={wa} />
      )}
      {activeSections.has('trending') && trending.products.length > 0 && (
        <CollectionShowcase id="trending" eyebrow="Popular right now" title="Trending Products" products={trending.products} wa={wa} />
      )}
      {activeSections.has('newArrivals') && newest.products.length > 0 && (
        <CollectionShowcase id="new-arrivals" eyebrow="Just added" title="Recently Added" products={newest.products} wa={wa} />
      )}
      {activeSections.has('mostViewed') && mostViewed.products.some((product) => (product.views || 0) > 0) && (
        <CollectionShowcase
          id="most-viewed"
          eyebrow="Based on real website views"
          title="Most Viewed"
          products={mostViewed.products.filter((product) => (product.views || 0) > 0).slice(0, 8)}
          wa={wa}
        />
      )}
      {activeSections.has('reviews') && <HomeReviews reviews={reviews} />}
      {activeSections.has('experience') && <TimeOKExperience />}
      {activeSections.has('whyChooseUs') && <WhyChooseUs />}
      {activeSections.has('contact') && <ContactSection settings={settings} />}
      {activeSections.has('faqs') && <HomeFaqs faqs={plain(faqs)} />}
    </>
  );
}
