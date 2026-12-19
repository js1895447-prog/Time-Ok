'use client';

import { useEffect } from 'react';

export default function ProductViewTracker({ productId }) {
  useEffect(() => {
    if (!productId) return;
    fetch(`/api/products/${productId}/view`, { method: 'POST', keepalive: true }).catch(() => {});
  }, [productId]);
  return null;
}
