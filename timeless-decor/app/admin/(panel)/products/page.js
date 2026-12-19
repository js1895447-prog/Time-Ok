'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import PageHeader, { Notice } from '@/components/admin/PageHeader';
import ClockLoader, { Spinner } from '@/components/ClockLoader';
import { api } from '@/lib/client-api';
import { formatPrice } from '@/lib/format';
import { Copy } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

export default function AdminProductsPage() {
  const [data, setData] = useState(null);
  const [currency, setCurrency] = useState('₹');
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const searchParams = useSearchParams();
  const featuredOnly = searchParams.get('view') === 'featured';

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: '15', page: String(page) });
      params.set('admin', 'true');
      if (featuredOnly) params.set('featured', 'true');
      if (query) params.set('q', query);
      setData(await api(`/api/products?${params}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, query, featuredOnly]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api('/api/settings')
      .then((r) => setCurrency(r.settings.currency || '₹'))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setQuery(q.trim());
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  async function toggleFeatured(p) {
    setBusyId(p._id);
    try {
      await api(`/api/products/${p._id}`, { method: 'PUT', body: { featured: !p.featured } });
      setData((d) => ({ ...d, products: d.products.map((x) => (x._id === p._id ? { ...x, featured: !p.featured } : x)) }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function remove(p) {
    if (!window.confirm(`Delete “${p.name}”? This cannot be undone.`)) return;
    setBusyId(p._id);
    try {
      await api(`/api/products/${p._id}`, { method: 'DELETE' });
      if (data.products.length === 1 && page > 1) setPage(page - 1);
      else await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function duplicate(p) {
    setBusyId(p._id);
    try {
      await api(`/api/products/${p._id}/duplicate`, { method: 'POST' });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  return (
    <>
      <PageHeader title={featuredOnly ? 'Featured Products' : 'Products'} description="Manage catalogue details, publishing status, stock and pricing.">
        <Link href="/admin/products/new" className="btn-primary btn-sm gap-2">
          <Plus size={15} /> Add product
        </Link>
      </PageHeader>

      <div className="relative mb-5 max-w-md">
        <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-bronze" />
        <label htmlFor="admin-product-search" className="sr-only">
          Search products
        </label>
        <input id="admin-product-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="input pl-10" />
      </div>

      {error && <div className="mb-5"><Notice>{error}</Notice></div>}

      <div className="card-admin !p-0">
        {loading && !data ? (
          <div className="flex justify-center py-20">
            <ClockLoader />
          </div>
        ) : data?.products.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-charcoal-soft">{query ? 'No products match your search.' : 'You have not added any products yet.'}</p>
            {!query && (
              <Link href="/admin/products/new" className="btn-primary btn-sm mt-6">
                Add your first product
              </Link>
            )}
          </div>
        ) : (
          <div className={`overflow-x-auto ${loading ? 'opacity-60' : ''}`}>
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-sand text-xs uppercase tracking-[0.14em] text-charcoal-soft">
                <tr>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Inventory</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-center font-medium">Featured</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                {data?.products.map((p) => (
                  <tr key={p._id} className="align-middle">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden bg-cream">
                          {p.images?.[0]?.url && <Image src={p.images[0].url} alt="" fill sizes="56px" className="object-cover" />}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{p.name}</p>
                          <p className="text-xs text-charcoal-soft">{p.images?.length || 0} image(s)</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-charcoal-soft">{p.category?.name || '—'}</td>
                    <td className="px-4 py-3">{formatPrice(p.price, currency) || <span className="text-charcoal-soft">On request</span>}</td>
                    <td className="px-4 py-3">
                      {p.available === false ? (
                        <span className="text-xs uppercase tracking-wider text-red-700">Unavailable</span>
                      ) : (p.stock || 0) <= 0 ? (
                        <span className="text-xs uppercase tracking-wider text-red-700">Out of stock</span>
                      ) : (p.stock || 0) <= 5 ? (
                        <span className="text-xs uppercase tracking-wider text-amber-700">Low · {p.stock}</span>
                      ) : (
                        <span className="text-xs text-charcoal-soft">{p.stock} in stock</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-[0.62rem] uppercase tracking-wider ${p.status === 'archived' ? 'bg-stone-100 text-stone-600' : p.status === 'draft' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
                        {p.status || 'active'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        type="button"
                        onClick={() => toggleFeatured(p)}
                        disabled={busyId === p._id}
                        aria-pressed={p.featured}
                        aria-label={p.featured ? `Remove ${p.name} from featured` : `Mark ${p.name} as featured`}
                        className="p-2 text-bronze disabled:opacity-50"
                      >
                        {busyId === p._id ? <Spinner /> : <Star size={18} fill={p.featured ? 'currentColor' : 'none'} />}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button type="button" onClick={() => duplicate(p)} disabled={busyId === p._id} className="p-2 text-charcoal hover:text-bronze disabled:opacity-50" aria-label={`Duplicate ${p.name}`}>
                          <Copy size={16} />
                        </button>
                        <Link href={`/admin/products/${p._id}`} className="p-2 text-charcoal hover:text-bronze" aria-label={`Edit ${p.name}`}>
                          <Pencil size={17} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => remove(p)}
                          disabled={busyId === p._id}
                          className="p-2 text-charcoal hover:text-red-700 disabled:opacity-50"
                          aria-label={`Delete ${p.name}`}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {data && data.pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-outline btn-sm">
            Previous
          </button>
          <span className="text-sm text-charcoal-soft">
            Page {data.page} of {data.pages}
          </span>
          <button type="button" disabled={page >= data.pages} onClick={() => setPage(page + 1)} className="btn-outline btn-sm">
            Next
          </button>
        </div>
      )}
    </>
  );
}
