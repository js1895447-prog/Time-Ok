'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { formatPrice } from '@/lib/format';
import { enquiryHref } from '@/lib/whatsapp';
import WishlistButton from '@/components/WishlistButton';

function Chips({ label, options, value, onChange }) {
  if (!options?.length) return null;
  return (
    <div className="lg:pt-2">
      <p className="label">
        {label}
        {value && <span className="ml-2 normal-case tracking-normal text-charcoal">{value}</span>}
      </p>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={value === o}
            onClick={() => onChange(value === o ? '' : o)}
            className={`border px-4 py-2 text-sm transition-colors ${
              value === o ? 'border-charcoal bg-charcoal text-ivory' : 'border-sand bg-white hover:border-bronze'
            }`}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ProductInfo({ product, wa }) {
  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const price = formatPrice(product.price, wa.currency);
  const enquiry = enquiryHref({
    product,
    number: wa.number,
    businessName: wa.businessName,
    currency: wa.currency,
    color,
    size,
  });

  return (
    <div>
      {product.category && (
        <Link
          href={`/collection?category=${product.category.slug}`}
          className="eyebrow transition-colors hover:text-bronze-dark"
        >
          {product.category.name}
        </Link>
      )}
      <div className="mt-4 flex items-start justify-between gap-5">
        <h1 className="max-w-xl text-[3rem] leading-[0.98] sm:text-[4.25rem]">{product.name}</h1>
        <WishlistButton productId={String(product._id)} className="shrink-0" />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-sand pb-6">
        {product.modelNumber && <p className="text-[0.62rem] uppercase tracking-[0.18em] text-charcoal-soft">Model {product.modelNumber}</p>}
        {product.available === false || (product.stock !== undefined && product.stock <= 0) ? (
          <p className="text-[0.62rem] uppercase tracking-[0.18em] text-red-700">Out of stock</p>
        ) : (
          <p className="text-[0.62rem] uppercase tracking-[0.18em] text-bronze-dark">Available</p>
        )}
      </div>
      {price ? <p className="mt-6 font-serif text-4xl text-bronze">{price}</p> : <p className="mt-6 text-sm text-charcoal-soft">Price on request</p>}

      {product.shortDescription && <p className="mt-5 text-lg leading-relaxed text-charcoal-soft">{product.shortDescription}</p>}

      <div className="mt-8 space-y-6 border-t border-sand pt-8">
        <Chips label="Colour" options={product.colors} value={color} onChange={setColor} />
        <Chips label="Size" options={product.sizes} value={size} onChange={setSize} />
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        {enquiry.external ? (
          <a href={enquiry.href} target="_blank" rel="noopener noreferrer" className="btn-bronze flex-1">
            <MessageCircle size={17} /> Enquire on WhatsApp
          </a>
        ) : (
          <Link href={enquiry.href} className="btn-bronze flex-1">
            <MessageCircle size={17} /> Enquire Now
          </Link>
        )}
        <Link href="/collection" className="btn-outline">
          Continue browsing
        </Link>
      </div>
      {(product.colors?.length > 0 || product.sizes?.length > 0) && (
        <p className="mt-3 text-xs text-charcoal-soft">Pick your preferred options above and we’ll include them in your WhatsApp message.</p>
      )}

      <section aria-labelledby="desc-title" className="mt-10 border-t border-sand pt-8">
        <h2 id="desc-title" className="text-2xl">
          Description
        </h2>
        <p className="mt-4 whitespace-pre-line leading-relaxed text-charcoal-soft">{product.description}</p>
      </section>

      {product.specifications?.length > 0 && (
        <section aria-labelledby="spec-title" className="mt-10 border-t border-sand pt-8">
          <h2 id="spec-title" className="text-2xl">
            Specifications
          </h2>
          <dl className="mt-4 divide-y divide-sand border-y border-sand text-sm">
            {product.specifications.map((s) => (
              <div key={s.label} className="grid grid-cols-3 gap-4 py-3">
                <dt className="text-charcoal-soft">{s.label}</dt>
                <dd className="col-span-2">{s.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}
