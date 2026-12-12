import AboutSection from '@/components/AboutSection';
import WhyChooseUs from '@/components/WhyChooseUs';
import ContactSection from '@/components/ContactSection';
import { getSettings } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'About Us',
  description: 'Meet the family behind our wall clock and home decor collection, and learn what we stand for.',
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  const settings = await getSettings();
  return (
    <>
      <header className="bg-cream/60 py-16 text-center sm:py-24">
        <div className="container-x">
          <p className="eyebrow">About us</p>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl leading-tight sm:text-5xl lg:text-6xl">
            Designs that stay beautiful, season after season
          </h1>
        </div>
      </header>
      <AboutSection settings={settings} showLink={false} />
      <WhyChooseUs />
      <ContactSection settings={settings} />
    </>
  );
}
