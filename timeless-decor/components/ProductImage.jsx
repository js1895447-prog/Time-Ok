import Image from 'next/image';

/** next/image with an elegant fallback when a product or category has no photo yet. */
export default function ProductImage({ src, alt, sizes, priority = false, className = '' }) {
  if (!src) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-cream" role="img" aria-label={alt}>
        <svg width="56" height="56" viewBox="0 0 32 32" fill="none" className="text-bronze/50" aria-hidden="true">
          <circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="1" />
          <path d="M16 8v8l5 3" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        </svg>
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes || '(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw'}
      priority={priority}
      className={`object-cover ${className}`}
    />
  );
}
