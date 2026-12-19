'use client';

import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';

export const WISHLIST_KEY = 'time-ok-wishlist';

export function readWishlist() {
  if (typeof window === 'undefined') return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(WISHLIST_KEY) || '[]');
    return Array.isArray(value) ? value.map(String) : [];
  } catch {
    return [];
  }
}

export function writeWishlist(ids) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(WISHLIST_KEY, JSON.stringify([...new Set(ids.map(String))]));
  window.dispatchEvent(new Event('wishlist:update'));
}

export default function WishlistButton({ productId, className = '' }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(readWishlist().includes(String(productId)));
    sync();
    window.addEventListener('wishlist:update', sync);
    return () => window.removeEventListener('wishlist:update', sync);
  }, [productId]);

  function toggle() {
    const ids = readWishlist();
    const id = String(productId);
    writeWishlist(ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id]);
  }

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        toggle();
      }}
      aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
      aria-pressed={saved}
      className={`inline-flex h-10 w-10 items-center justify-center border border-sand/80 bg-ivory/95 text-charcoal shadow-sm transition-colors hover:border-bronze hover:text-bronze ${className}`}
    >
      <Heart size={18} strokeWidth={1.5} fill={saved ? 'currentColor' : 'none'} />
    </button>
  );
}
