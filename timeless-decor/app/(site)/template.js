'use client';

import { motion } from 'framer-motion';

// A template re-mounts on every navigation, which gives a soft fade between pages.
export default function Template({ children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: 'easeOut' }}>
      {children}
    </motion.div>
  );
}
