import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import EnquiryForm from '@/components/EnquiryForm';
import Reveal from '@/components/Reveal';
import { whatsappLink } from '@/lib/whatsapp';

export default function ContactSection({ settings, defaultMessage = '', productId = '', productName = '', headingTag = 'h2' }) {
  const { businessName, whatsappNumber, phone, email, address } = settings;
  const wa = whatsappLink(whatsappNumber, `Hello ${businessName}, I would like to make an enquiry.`);
  const Heading = headingTag;
  const mapHref = address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : null;

  const items = [
    phone && { Icon: Phone, label: 'Call us', value: phone, href: `tel:${phone.replace(/[^\d+]/g, '')}` },
    email && { Icon: Mail, label: 'Email us', value: email, href: `mailto:${email}` },
    address && { Icon: MapPin, label: 'Visit us', value: address, href: mapHref },
  ].filter(Boolean);

  return (
    <section id="contact" aria-labelledby="contact-title" className="section bg-ivory">
      <div className="container-x grid gap-12 lg:grid-cols-5 lg:gap-16">
        <Reveal className="lg:col-span-2">
          <p className="eyebrow">Get in touch</p>
          <Heading id="contact-title" className="section-title">
            Let’s find the perfect piece for your home
          </Heading>
          <p className="mt-5 leading-relaxed text-charcoal-soft">
            Have a question about a product, a custom size or availability? Message us on WhatsApp for the quickest reply,
            or send an enquiry and we’ll respond personally.
          </p>

          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-bronze mt-8 w-full sm:w-auto">
              <MessageCircle size={17} /> Chat on WhatsApp
            </a>
          )}

          {items.length > 0 && (
            <ul className="mt-10 space-y-6 border-t border-sand pt-8">
              {items.map(({ Icon, label, value, href }) => (
                <li key={label} className="flex gap-4">
                  <Icon size={20} strokeWidth={1.4} className="mt-0.5 shrink-0 text-bronze" aria-hidden="true" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-charcoal-soft">{label}</p>
                    {href ? (
                      <a
                        href={href}
                        {...(label === 'Visit us' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        className="mt-1 block break-words transition-colors hover:text-bronze"
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="mt-1">{value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-3">
          <EnquiryForm defaultMessage={defaultMessage} productId={productId} productName={productName} />
        </Reveal>
      </div>
    </section>
  );
}
