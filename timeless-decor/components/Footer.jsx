import Link from 'next/link';
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import Logo from '@/components/Logo';

const QUICK = [
  { href: '/', label: 'Home' },
  { href: '/collection', label: 'Our Collection' },
  { href: '/collection?group=clocks', label: 'Wall Clocks' },
  { href: '/collection?group=decor', label: 'Wall Decor' },
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact Us' },
];

function PinterestIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M10.5 20.5 12.4 11M9.2 12.6c-.6-2.6 1.2-4.6 3.4-4.4 2.1.2 3 2.1 2.4 4.1-.5 1.7-1.7 2.8-3 2.6" strokeLinecap="round" />
    </svg>
  );
}

export default function Footer({ settings }) {
  const { businessName, tagline, phone, email, address, social } = settings;
  const socials = [
    { key: 'instagram', label: 'Instagram', Icon: Instagram },
    { key: 'facebook', label: 'Facebook', Icon: Facebook },
    { key: 'pinterest', label: 'Pinterest', Icon: PinterestIcon },
    { key: 'youtube', label: 'YouTube', Icon: Youtube },
  ].filter((s) => social?.[s.key]);

  return (
    <footer className="bg-cocoa text-ivory/80">
      <div className="container-x grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.7fr_1fr_1fr]">
        <div className="lg:col-span-1">
          <Link href="/" aria-label={`${businessName} home`}>
            <Logo name={businessName} light />
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-ivory/60">{tagline}</p>
          {socials.length > 0 && (
            <ul className="mt-6 flex gap-3" aria-label="Social media">
              {socials.map(({ key, label, Icon }) => (
                <li key={key}>
                  <a
                    href={social[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${businessName} on ${label}`}
                    className="flex h-10 w-10 items-center justify-center border border-ivory/20 transition-colors hover:border-bronze-light hover:text-bronze-light"
                  >
                    <Icon size={18} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label="Footer">
          <h2 className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-bronze-light">Quick Links</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {QUICK.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="transition-colors hover:text-bronze-light">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-bronze-light">Visit & Contact</h2>
          <ul className="mt-5 space-y-4 text-sm">
            {address && (
              <li className="flex gap-3">
                <MapPin size={17} className="mt-0.5 shrink-0 text-bronze-light" strokeWidth={1.5} />
                <span>{address}</span>
              </li>
            )}
            {phone && (
              <li className="flex gap-3">
                <Phone size={17} className="mt-0.5 shrink-0 text-bronze-light" strokeWidth={1.5} />
                <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="hover:text-bronze-light">
                  {phone}
                </a>
              </li>
            )}
            {email && (
              <li className="flex gap-3">
                <Mail size={17} className="mt-0.5 shrink-0 text-bronze-light" strokeWidth={1.5} />
                <a href={`mailto:${email}`} className="break-all hover:text-bronze-light">
                  {email}
                </a>
              </li>
            )}
            {!address && !phone && !email && (
              <li>
                <Link href="/contact" className="hover:text-bronze-light">
                  Send us an enquiry
                </Link>
              </li>
            )}
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-bronze-light">Our Promise</h2>
          <p className="mt-5 text-sm leading-relaxed text-ivory/60">{settings.footerText || 'Quality pieces, honest prices and personal service from our family to yours.'}</p>
          <Link href="/collection" className="btn-outline btn-sm mt-6 border-ivory/40 text-ivory">
            Browse collection
          </Link>
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-xs text-ivory/50 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {businessName}. All rights reserved.
          </p>
          <p>Family-owned. Crafted with care.</p>
        </div>
      </div>
    </footer>
  );
}
