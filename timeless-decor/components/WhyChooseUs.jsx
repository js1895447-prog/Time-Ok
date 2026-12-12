import { Gem, HeartHandshake, Home, Palette, Wallet } from 'lucide-react';
import Reveal from '@/components/Reveal';

const REASONS = [
  { Icon: Gem, title: 'Quality Products', text: 'Every piece is inspected for finish, durability and accurate movement before it reaches you.' },
  { Icon: Palette, title: 'Unique Designs', text: 'Distinctive clocks and wall pieces you won’t find in every other home.' },
  { Icon: Wallet, title: 'Affordable Pricing', text: 'Premium looks at honest prices, because good design should be accessible.' },
  { Icon: HeartHandshake, title: 'Customer Satisfaction', text: 'Friendly, personal help before and after you buy, directly on WhatsApp.' },
  { Icon: Home, title: 'Family-Owned Business', text: 'We are a family, not a faceless brand, and we treat every customer like one of our own.' },
];

export default function WhyChooseUs() {
  return (
    <section aria-labelledby="why-title" className="section bg-cream/60">
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">The difference</p>
          <h2 id="why-title" className="section-title">
            Why Choose Us?
          </h2>
        </Reveal>

        <ul className="mt-14 grid gap-px bg-sand sm:grid-cols-2 lg:grid-cols-6">
          {REASONS.map(({ Icon, title, text }, i) => (
            <li
              key={title}
              className={`bg-ivory ${i < 3 ? 'lg:col-span-2' : 'lg:col-span-3'}`}
            >
              <Reveal delay={(i % 3) * 0.08} className="h-full p-8 sm:p-10">
                <Icon size={30} strokeWidth={1.25} className="text-bronze" aria-hidden="true" />
                <h3 className="mt-5 text-2xl">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-charcoal-soft">{text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
