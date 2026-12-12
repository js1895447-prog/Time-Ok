import { Cormorant_Garamond, Inter } from 'next/font/google';
import './globals.css';

const serif = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-serif',
  display: 'swap',
});
const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const name = process.env.NEXT_PUBLIC_BUSINESS_NAME || 'Timeless Decor';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${name} | Elegant Wall Clocks & Home Decor`,
    template: `%s | ${name}`,
  },
  description:
    'Discover elegant wall clocks, wall art and decorative pieces from a family-owned home decor business. Browse the collection and enquire on WhatsApp.',
  openGraph: {
    type: 'website',
    siteName: name,
    title: `${name} | Elegant Wall Clocks & Home Decor`,
    description: 'Elegant wall clocks and decorative pieces that transform your living spaces.',
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: '#FAF7F2',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
