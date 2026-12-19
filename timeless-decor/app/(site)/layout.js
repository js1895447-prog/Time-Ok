import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';
import DecorAssistant from '@/components/DecorAssistant';
import { getSettings } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }) {
  const settings = await getSettings();
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-charcoal focus:px-4 focus:py-2 focus:text-ivory"
      >
        Skip to content
      </a>
      <Navbar businessName={settings.businessName} />
      <main id="main">{children}</main>
      <Footer settings={settings} />
      <FloatingWhatsApp number={settings.whatsappNumber} businessName={settings.businessName} />
      <DecorAssistant />
    </>
  );
}
