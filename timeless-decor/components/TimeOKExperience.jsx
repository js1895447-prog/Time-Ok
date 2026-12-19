import { Clock3, House, LampDesk } from 'lucide-react';
import Reveal from '@/components/Reveal';

const FEATURES = [
  {
    Icon: Clock3,
    number: '01',
    title: 'Timeless Style',
    text: 'Classic forms and considered details that bring enduring elegance to every wall.',
  },
  {
    Icon: LampDesk,
    number: '02',
    title: 'A Touch of Warmth',
    text: 'Rich finishes and gentle lighting that create comfort, calm and a welcoming atmosphere.',
  },
  {
    Icon: House,
    number: '03',
    title: 'Made for Your Space',
    text: 'Thoughtfully selected decor that complements your room, your taste and the way you live.',
  },
];

export default function TimeOKExperience() {
  return (
    <section aria-labelledby="experience-title" className="section overflow-hidden bg-cream/55">
      <div className="container-x">
        <Reveal className="grid items-end gap-6 border-b border-champagne/70 pb-7 sm:grid-cols-[1fr_auto]">
          <div>
            <p className="eyebrow">Designed around you</p>
            <h2 id="experience-title" className="section-title max-w-3xl">
              The Time OK Experience
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-6 text-charcoal-soft sm:text-right">
            More than decor—pieces that shape how a space feels.
          </p>
        </Reveal>

        <ul className="mt-8 grid gap-4 lg:grid-cols-3">
          {FEATURES.map(({ Icon, number, title, text }, index) => (
            <li key={title} className="group">
              <Reveal delay={index * 0.1} className="relative h-full min-h-[280px] overflow-hidden border border-sand bg-ivory p-7 transition-all duration-500 hover:-translate-y-1 hover:border-champagne hover:shadow-[0_24px_60px_-38px_rgba(58,48,40,0.55)] sm:p-9">
                <div className="flex items-start justify-between">
                  <span className="flex h-14 w-14 items-center justify-center border border-champagne/80 rounded-full text-bronze transition-colors duration-500 group-hover:border-bronze group-hover:bg-bronze group-hover:text-ivory">
                    <Icon size={24} strokeWidth={1.25} aria-hidden="true" />
                  </span>
                  <span className="font-serif text-xl text-champagne transition-colors duration-500 group-hover:text-bronze">
                    {number}
                  </span>
                </div>

                <div className="mt-16">
                  <h3 className="text-3xl leading-tight">{title}</h3>
                  <p className="mt-4 max-w-sm text-sm leading-7 text-charcoal-soft">{text}</p>
                </div>

                <span className="absolute bottom-0 left-0 h-px w-0 bg-bronze transition-all duration-500 group-hover:w-full" aria-hidden="true" />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
