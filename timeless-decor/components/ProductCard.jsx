'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import ProductImage from '@/components/ProductImage';
import { formatPrice } from '@/lib/format';
import { enquiryHref } from '@/lib/whatsapp';

/** `wa` = { number, businessName, currency } from the site settings */
export default function ProductCard({ product, wa, index = 0 }) {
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
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -40px 0px' }}
      transition={{ duration: 0.6, delay: (index % 4) * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col bg-white transition-shadow duration-500 hover:shadow-[0_18px_40px_-18px_rgba(43,43,43,0.25)]"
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
          <span className="absolute left-3 top-3 bg-ivory/95 px-3 py-1 text-[0.65rem] font-medium uppercase tracking-[0.2em] text-bronze">
            Featured
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {product.category?.name && (
          <p className="text-[0.7rem] font-medium uppercase tracking-[0.22em] text-bronze">{product.category.name}</p>
        )}
        <h3 className="mt-2 text-xl leading-snug">
          <Link href={url} className="transition-colors hover:text-bronze">
            {product.name}
          </Link>
        </h3>
        {price && <p className="mt-2 text-sm text-charcoal-soft">{price}</p>}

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
  );
}
