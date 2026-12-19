import Image from 'next/image';
import Link from 'next/link';

export default function HomeBanners({ banners }) {
  if (!banners.length) return null;
  return (
    <section aria-label="Featured collections" className="container-x grid gap-5 py-12 md:grid-cols-2">
      {banners.map((banner) => {
        const content = (
          <>
            <div className="relative aspect-[2/1] overflow-hidden bg-cream">
              <Image src={banner.image.url} alt={banner.title} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
            </div>
            <div className="border border-t-0 border-sand bg-ivory px-5 py-4">
              <h2 className="font-serif text-xl">{banner.title}</h2>
              {banner.description && <p className="mt-1 text-sm leading-6 text-charcoal-soft">{banner.description}</p>}
            </div>
          </>
        );
        return banner.href.startsWith('/') && !banner.href.startsWith('//') ? (
          <Link key={banner._id} href={banner.href} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-bronze">{content}</Link>
        ) : /^https?:\/\//i.test(banner.href) ? (
          <a key={banner._id} href={banner.href} target="_blank" rel="noopener noreferrer" className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-bronze">{content}</a>
        ) : (
          <article key={banner._id} className="group">{content}</article>
        );
      })}
    </section>
  );
}
