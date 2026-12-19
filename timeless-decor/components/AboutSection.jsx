import Image from 'next/image';
import Link from 'next/link';
import Reveal from '@/components/Reveal';

export default function AboutSection({ settings, showLink = true }) {
  const { businessName, aboutText, aboutImage, foundedYear } = settings;
  const years = foundedYear ? new Date().getFullYear() - foundedYear : null;

  return (
    <section id="about" aria-labelledby="about-title" className="section bg-ivory">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative aspect-[4/5] overflow-hidden border border-sand bg-cream">
          {aboutImage?.url ? (
            <Image
              src={aboutImage.url}
              alt={`The ${businessName} family business and our craftsmanship`}
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center p-10 text-center">
              <div>
                <p className="font-serif text-6xl text-bronze/60">{years ? `${years}+` : '∞'}</p>
                <p className="mt-3 text-xs uppercase tracking-[0.3em] text-charcoal-soft">
                  {years ? 'Years of experience' : 'Passion for decor'}
                </p>
              </div>
            </div>
          )}
        </Reveal>

        <Reveal delay={0.1}>
          <p className="eyebrow">Our story</p>
          <h2 id="about-title" className="section-title">
            A family business, built on trust and good taste
          </h2>
          <p className="mt-6 whitespace-pre-line leading-relaxed text-charcoal-soft">{aboutText}</p>

          <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-sand pt-8">
            {years ? (
              <div>
                <dt className="text-xs uppercase tracking-[0.2em] text-charcoal-soft">Experience</dt>
                <dd className="mt-1 font-serif text-3xl text-bronze">{years}+ years</dd>
              </div>
            ) : (
              <div>
                <dt className="text-xs uppercase tracking-[0.2em] text-charcoal-soft">Ownership</dt>
                <dd className="mt-1 font-serif text-3xl text-bronze">Family-run</dd>
              </div>
            )}
            <div>
              <dt className="text-xs uppercase tracking-[0.2em] text-charcoal-soft">Promise</dt>
              <dd className="mt-1 font-serif text-3xl text-bronze">Quality first</dd>
            </div>
          </dl>

          {showLink && (
            <Link href="/about" className="btn-outline mt-10">
              Learn more about us
            </Link>
          )}
        </Reveal>
      </div>
    </section>
  );
}
