import ContactSection from '@/components/ContactSection';
import { getSettings } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contact Us',
  description: 'Enquire about our wall clocks and home decor on WhatsApp, by phone, email or with our enquiry form.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage({ searchParams }) {
  const [settings, query] = await Promise.all([getSettings(), searchParams]);
  const productName = typeof query?.product === 'string' ? query.product.slice(0, 150) : '';
  const pid = typeof query?.pid === 'string' && /^[a-f\d]{24}$/i.test(query.pid) ? query.pid : '';

  return (
    <>
      <header className="bg-cream py-14 sm:py-20">
        <div className="container-x">
          <p className="eyebrow">Personal assistance</p>
          <h1 className="mt-5 max-w-3xl text-5xl leading-[0.95] sm:text-7xl">Let’s find the right piece.</h1>
        </div>
      </header>
      <ContactSection
        settings={settings}
        headingTag="h2"
        productId={pid}
        productName={productName}
        defaultMessage={productName ? `Hello, I would like to know more about "${productName}".` : ''}
      />
    </>
  );
}
