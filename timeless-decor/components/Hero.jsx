'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const ease = [0.22, 1, 0.36, 1];

export default function Hero({ image, heading, description }) {
  const hasImage = Boolean(image?.url);

  return (
    <section
      aria-labelledby="hero-title"
      className={`relative isolate flex min-h-[82vh] items-center overflow-hidden ${hasImage ? 'bg-cocoa' : 'bg-cream'}`}
    >
      {hasImage ? (
        <>
          <Image
            src={image.url}
            alt="Featured Time OK wall decor"
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-cocoa/50" aria-hidden="true" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-cocoa/75 via-cocoa/20 to-transparent" aria-hidden="true" />
        </>
      ) : (
        <svg
          viewBox="0 0 400 400"
          fill="none"
          aria-hidden="true"
          className="absolute -right-24 top-1/2 -z-10 hidden h-[640px] w-[640px] -translate-y-1/2 text-bronze/25 md:block"
        >
          <circle cx="200" cy="200" r="190" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="200" cy="200" r="168" stroke="currentColor" strokeWidth="0.75" />
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={i}
              x1="200"
              y1="26"
              x2="200"
              y2={i % 3 === 0 ? 52 : 42}
              stroke="currentColor"
              strokeWidth={i % 3 === 0 ? 2 : 1}
              transform={`rotate(${i * 30} 200 200)`}
            />
          ))}
          <path d="M200 200V92" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M200 200l72 42" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="200" cy="200" r="6" fill="currentColor" />
        </svg>
      )}

      <div className="container-x py-20 sm:py-28">
        <div className="max-w-[680px]">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease }}
            className={`flex items-center gap-3 ${hasImage ? '!text-champagne' : '!text-bronze'}`}
          >
            <span className="h-px w-9 bg-current" />
            Curated wall decor · Made for your home
          </motion.p>
          <motion.h1
            id="hero-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1, ease }}
            className={`mt-7 font-serif text-[3.6rem] leading-[0.92] sm:text-7xl lg:text-[6.25rem] ${hasImage ? 'text-ivory' : 'text-cocoa'}`}
          >
            {heading || <>Presence,<span className="block italic text-bronze-light">by design.</span></>}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.25, ease }}
            className={`mt-7 max-w-xl text-base leading-7 sm:text-lg ${hasImage ? 'text-ivory/80' : 'text-charcoal-soft'}`}
          >
            {description || 'Discover statement wall clocks and illuminated art selected to give every room a considered sense of character.'}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.4, ease }}
            className="mt-10"
          >
            <Link href="/collection" className={hasImage ? 'btn bg-ivory text-cocoa hover:bg-champagne group' : 'btn-primary group'}>
              Shop the collection
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
