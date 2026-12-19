'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import ProductImage from '@/components/ProductImage';

export default function ProductGallery({ images, name }) {
  const [active, setActive] = useState(0);
  const [origin, setOrigin] = useState('50% 50%');
  const [zoom, setZoom] = useState(false);
  const [dragStart, setDragStart] = useState(null);
  const list = images?.length ? images : [];
  const current = list[active];

  function onMove(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - rect.left) / rect.width) * 100}% ${((e.clientY - rect.top) / rect.height) * 100}%`);
  }

  function onPointerDown(event) {
    if (list.length < 3) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDragStart(event.clientX);
  }

  function onPointerUp(event) {
    if (dragStart == null || list.length < 3) return;
    const distance = event.clientX - dragStart;
    if (Math.abs(distance) > 24) {
      const direction = distance < 0 ? 1 : -1;
      setActive((current) => (current + direction + list.length) % list.length);
    }
    setDragStart(null);
  }

  return (
    <div>
      <div
        className="relative aspect-[5/6] cursor-zoom-in overflow-hidden border border-sand/70 bg-cream"
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
        onMouseMove={onMove}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {list.length > 0 && (
          <span className="absolute left-4 top-4 z-10 border border-sand/80 bg-ivory/90 px-3 py-1.5 text-[0.58rem] uppercase tracking-[0.16em] text-cocoa">
            {String(active + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}
          </span>
        )}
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
        <div className="mt-3 flex items-center justify-between gap-3">
          {list.length >= 3 ? (
            <p className="text-xs uppercase tracking-[0.16em] text-charcoal-soft">360 view · drag or use thumbnails</p>
          ) : (
            <p className="text-xs text-charcoal-soft">Multiple product views</p>
          )}
          <button
            type="button"
            onClick={() => setZoom((value) => !value)}
            className="border border-sand px-3 py-2 text-xs uppercase tracking-wider text-charcoal hover:border-bronze"
          >
            {zoom ? 'Zoom out' : 'Zoom in'}
          </button>
        </div>
      )}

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
