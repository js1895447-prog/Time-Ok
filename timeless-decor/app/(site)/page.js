import Hero from '@/components/Hero';
import CategoryGrid from '@/components/CategoryGrid';
import FeaturedProducts from '@/components/FeaturedProducts';
import AboutSection from '@/components/AboutSection';
import WhyChooseUs from '@/components/WhyChooseUs';
import ContactSection from '@/components/ContactSection';
import { getCategories, getSettings, listProducts } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: { absolute: `${process.env.NEXT_PUBLIC_BUSINESS_NAME || 'Timeless Decor'} | Elegant Wall Clocks & Home Decor` },
  description:
    'Shop modern, luxury and wooden wall clocks, wall art and decorative pieces from a trusted family-owned home decor business.',
  alternates: { canonical: '/' },
};

export default async function HomePage() {
  const [settings, categories, featured] = await Promise.all([
    getSettings(),
    getCategories({ withCounts: true }),
    listProducts({ featured: true, limit: 8 }),
  ]);

  let products = featured.products;
  if (products.length === 0) products = (await listProducts({ limit: 8 })).products; // nothing starred yet: show newest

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
      <Hero image={settings.heroImage} />
      <CategoryGrid categories={categories.slice(0, 6)} />
      <FeaturedProducts products={products} wa={wa} />
      <AboutSection settings={settings} />
      <WhyChooseUs />
      <ContactSection settings={settings} />
    </>
  );
}
