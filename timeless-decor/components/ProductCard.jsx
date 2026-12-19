'use client';

import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, MessageCircle, X } from 'lucide-react';
import ProductImage from '@/components/ProductImage';
import { formatPrice } from '@/lib/format';
import { enquiryHref } from '@/lib/whatsapp';
import WishlistButton from '@/components/WishlistButton';

/** `wa` = { number, businessName, currency } from the site settings */
export default function ProductCard({ product, wa, index = 0 }) {
  const [quickView, setQuickView] = useState(false);
  const url = `/products/${product.slug}`;
  const price = formatPrice(product.price, wa.currency);
  const enquiry = enquiryHref({
    product,
    number: wa.number,
    businessName: wa.businessName,
    currency: wa.currency,
  });
  const second = product.images?.[1]?.url;

  return (
    <>
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -40px 0px' }}
      transition={{ duration: 0.6, delay: (index % 4) * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex h-full flex-col bg-ivory transition-transform duration-500 hover:-translate-y-1"
    >
      <Link href={url} className="relative block aspect-square overflow-hidden bg-cream" aria-label={`View ${product.name}`}>
        <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.07]">
          <ProductImage src={product.images?.[0]?.url} alt={product.name} />
        </div>
        {second && (
          <div className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
            <ProductImage src={second} alt={`${product.name} – alternate view`} />
          </div>
        )}
        {product.featured && (
          <span className="absolute left-3 top-3 bg-ivory px-3 py-1.5 text-[0.58rem] font-medium uppercase tracking-[0.18em] text-cocoa">
            Curated
          </span>
        )}
        {(product.available === false || (product.stock !== undefined && product.stock <= 0)) && (
          <span className="absolute bottom-3 left-3 bg-cocoa px-3 py-1.5 text-[0.58rem] uppercase tracking-[0.18em] text-ivory">
            Out of stock
          </span>
        )}
      </Link>
      <WishlistButton productId={String(product._id)} className="absolute right-3 top-3 z-10" />

      <div className="flex flex-1 flex-col border-x border-b border-sand/70 p-5">
        <div className="flex items-start justify-between gap-3">
          {product.category?.name && (
            <p className="text-[0.62rem] font-medium uppercase tracking-[0.2em] text-bronze">{product.category.name}</p>
          )}
          <button type="button" onClick={() => setQuickView(true)} className="p-1 text-charcoal-soft transition-colors hover:text-bronze" aria-label={`Quick view ${product.name}`}>
            <Eye size={15} />
          </button>
        </div>
        <h3 className="mt-2 font-serif text-[1.55rem] leading-tight">
          <Link href={url} className="transition-colors hover:text-bronze">
            {product.name}
          </Link>
        </h3>
        {product.modelNumber && <p className="mt-2 text-[0.62rem] uppercase tracking-[0.16em] text-charcoal-soft">Model {product.modelNumber}</p>}
        {price && <p className="mt-3 font-sans text-sm text-cocoa">{price}</p>}

        <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
          <Link href={url} className="btn-outline btn-sm">
            View Details
          </Link>
          {enquiry.external ? (
            <a href={enquiry.href} target="_blank" rel="noopener noreferrer" className="btn-primary btn-sm gap-1.5">
              <MessageCircle size={14} />
              Enquire Now
            </a>
          ) : (
            <Link href={enquiry.href} className="btn-primary btn-sm gap-1.5">
              <MessageCircle size={14} />
              Enquire Now
            </Link>
          )}
        </div>
      </div>
    </motion.article>
    {quickView && (
      <div className="fixed inset-0 z-[70] flex items-center justify-center bg-cocoa/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`Quick view ${product.name}`} onMouseDown={(event) => event.target === event.currentTarget && setQuickView(false)}>
        <div className="grid max-h-[90vh] w-full max-w-4xl overflow-y-auto bg-ivory md:grid-cols-2">
          <div className="relative min-h-[320px] bg-cream md:min-h-[520px]">
            <ProductImage src={product.images?.[0]?.url} alt={product.name} sizes="(min-width: 768px) 50vw, 100vw" />
          </div>
          <div className="relative p-6 sm:p-9">
            <button type="button" onClick={() => setQuickView(false)} className="absolute right-4 top-4 p-2 text-cocoa hover:text-bronze" aria-label="Close quick view">
              <X size={20} />
            </button>
            {product.category?.name && <p className="eyebrow">{product.category.name}</p>}
            <h2 className="mt-3 pr-8 font-serif text-4xl leading-tight">{product.name}</h2>
            {product.modelNumber && <p className="mt-3 text-xs uppercase tracking-[0.16em] text-charcoal-soft">Model {product.modelNumber}</p>}
            {price && <p className="mt-5 font-serif text-3xl text-bronze">{price}</p>}
            {(product.available === false || (product.stock !== undefined && product.stock <= 0)) ? (
              <p className="mt-5 text-xs uppercase tracking-[0.16em] text-red-700">Currently out of stock</p>
            ) : (
              <p className="mt-5 text-xs uppercase tracking-[0.16em] text-bronze-dark">Available</p>
            )}
            {product.shortDescription && <p className="mt-5 leading-relaxed text-charcoal-soft">{product.shortDescription}</p>}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={url} className="btn-primary flex-1" onClick={() => setQuickView(false)}>View details</Link>
              {enquiry.external ? (
                <a href={enquiry.href} target="_blank" rel="noopener noreferrer" className="btn-bronze flex-1"><MessageCircle size={15} /> Enquire</a>
              ) : (
                <Link href={enquiry.href} className="btn-bronze flex-1"><MessageCircle size={15} /> Enquire</Link>
              )}
            </div>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
