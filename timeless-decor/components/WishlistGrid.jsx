'use client';

import { useEffect, useState } from 'react';
import ProductCard from '@/components/ProductCard';
import ClockLoader from '@/components/ClockLoader';
import { readWishlist, WISHLIST_KEY } from '@/components/WishlistButton';

export default function WishlistGrid() {
  const [ids, setIds] = useState([]);
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState({ currency: '₹', businessName: 'Time OK', whatsappNumber: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sync = () => setIds(readWishlist());
    sync();
    window.addEventListener('wishlist:update', sync);
    return () => window.removeEventListener('wishlist:update', sync);
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [productsResponse, settingsResponse] = await Promise.all([
          ids.length ? fetch(`/api/products?ids=${ids.join(',')}&limit=100`) : Promise.resolve(null),
          fetch('/api/settings'),
        ]);
        const settingsData = settingsResponse.ok ? await settingsResponse.json() : null;
        const productsData = productsResponse?.ok ? await productsResponse.json() : { products: [] };
        if (!active) return;
        setSettings(settingsData?.settings || settings);
        setProducts(productsData.products || []);
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [ids]);

  if (loading) {
    return <div className="flex justify-center py-20"><ClockLoader /></div>;
  }

  if (!ids.length || products.length === 0) {
    return (
      <div className="mt-10 border border-dashed border-sand bg-white/70 px-6 py-16 text-center">
        <h2 className="text-2xl">No saved products yet</h2>
        <p className="mt-3 text-charcoal-soft">Use the heart button on any product to add it here.</p>
      </div>
    );
  }

  return (
    <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product, index) => (
        <li key={product._id} className="flex">
          <div className="flex w-full">
            <ProductCard product={product} wa={settings} index={index} />
          </div>
        </li>
      ))}
    </ul>
  );
}
