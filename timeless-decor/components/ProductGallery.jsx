'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import ProductImage from '@/components/ProductImage';

export default function ProductGallery({ images, name }) {
  const [active, setActive] = useState(0);
  const [origin, setOrigin] = useState('50% 50%');
  const [zoom, setZoom] = useState(false);
  const list = images?.length ? images : [];
  const current = list[active];

  function onMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - rect.left) / rect.width) * 100}% ${((e.clientY - rect.top) / rect.height) * 100}%`);
  }

  return (
    <div>
      <div
        className="relative aspect-square cursor-zoom-in overflow-hidden bg-cream"
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
        onMouseMove={onMove}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={current?.url || 'empty'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 transition-transform duration-300 ease-out"
            style={{ transform: zoom && current ? 'scale(1.8)' : 'scale(1)', transformOrigin: origin }}
          >
            {current ? (
              <Image
                src={current.url}
                alt={`${name} – image ${active + 1}`}
                fill
                priority={active === 0}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            ) : (
              <ProductImage src={null} alt={name} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {list.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-3" aria-label="Product images">
          {list.map((img, i) => (
            <li key={img.url}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === active}
                className={`relative block aspect-square w-full overflow-hidden border bg-cream transition-colors ${
                  i === active ? 'border-bronze' : 'border-transparent hover:border-sand'
                }`}
              >
                <Image src={img.url} alt="" fill sizes="120px" loading="lazy" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
