import ContactSection from '@/components/ContactSection';
import { getSettings } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contact Us',
  description: 'Enquire about our wall clocks and home decor on WhatsApp, by phone, email or with our enquiry form.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage({ searchParams }) {
  const settings = await getSettings();
  const productName = typeof searchParams?.product === 'string' ? searchParams.product.slice(0, 150) : '';
  const pid = typeof searchParams?.pid === 'string' && /^[a-f\d]{24}$/i.test(searchParams.pid) ? searchParams.pid : '';

  return (
    <>
      <header className="bg-cream/60 py-14 text-center sm:py-20">
        <div className="container-x">
          <p className="eyebrow">We’d love to hear from you</p>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl leading-tight sm:text-5xl">Contact Us</h1>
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
