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
      <header className="bg-cream py-16 sm:py-24">
        <div className="container-x grid items-end gap-8 lg:grid-cols-[1fr_0.45fr]">
          <div>
            <p className="eyebrow">The Time OK story</p>
            <h1 className="mt-5 max-w-4xl text-5xl leading-[0.95] sm:text-7xl lg:text-[6.5rem]">
              Good taste has a lasting presence.
            </h1>
          </div>
          <p className="mb-2 max-w-md text-base leading-7 text-charcoal-soft">
            A family-led collection shaped by craftsmanship, meaningful detail and the quiet confidence of a well-appointed home.
          </p>
        </div>
      </header>
      <AboutSection settings={settings} showLink={false} />
      <WhyChooseUs />
      <ContactSection settings={settings} />
    </>
  );
}
