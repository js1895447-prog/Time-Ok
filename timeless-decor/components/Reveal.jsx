'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

/** Fades and lifts its children into view once, as they scroll onto the screen. */
export default function Reveal({ children, delay = 0, y = 22, className = '', as = 'div' }) {
  const [reduceMotion, setReduceMotion] = useState(false);
  const Tag = motion[as] || motion.div;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReduceMotion(preference.matches);

    updatePreference();
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  return (
    <Tag
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  );
}
