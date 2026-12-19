'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import ImageUploader from '@/components/admin/ImageUploader';
import { Notice } from '@/components/admin/PageHeader';
import { Spinner } from '@/components/ClockLoader';
import { api } from '@/lib/client-api';

const csv = (s) =>
  String(s || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);

function toForm(product) {
  return {
    name: product?.name || '',
    modelNumber: product?.modelNumber || '',
    category: product?.category?._id || product?.category || '',
    price: product?.price ?? '',
    cost: product?.cost ?? '',
    stock: product?.stock ?? 0,
    lowStockThreshold: product?.lowStockThreshold ?? 5,
    status: product?.status || 'active',
    seoTitle: product?.seoTitle || '',
    seoDescription: product?.seoDescription || '',
    available: product?.available !== false,
    shortDescription: product?.shortDescription || '',
    description: product?.description || '',
    featured: Boolean(product?.featured),
    bestseller: Boolean(product?.bestseller),
    trending: Boolean(product?.trending),
    colors: (product?.colors || []).join(', '),
    sizes: (product?.sizes || []).join(', '),
    specifications: product?.specifications?.length ? product.specifications.map((s) => ({ ...s })) : [],
    images: product?.images || [],
  };
}

export default function ProductForm({ product = null }) {
  const router = useRouter();
  const editing = Boolean(product);
  const [form, setForm] = useState(() => toForm(product));
  const [categories, setCategories] = useState([]);
  const [catLoading, setCatLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    api('/api/categories')
      .then((r) => setCategories(r.categories))
      .catch((e) => setError(e.message))
      .finally(() => setCatLoading(false));
  }, []);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const setSpec = (i, key, value) =>
    set(
      'specifications',
      form.specifications.map((s, idx) => (idx === i ? { ...s, [key]: value } : s))
    );

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setErrors({});
    const payload = {
      name: form.name,
      modelNumber: form.modelNumber,
      category: form.category,
      price: form.price,
      cost: form.cost,
      stock: form.stock,
      lowStockThreshold: form.lowStockThreshold,
      status: form.status,
      seoTitle: form.seoTitle,
      seoDescription: form.seoDescription,
      available: form.available,
      shortDescription: form.shortDescription,
      description: form.description,
      featured: form.featured,
      bestseller: form.bestseller,
      trending: form.trending,
      colors: csv(form.colors),
      sizes: csv(form.sizes),
      specifications: form.specifications.filter((s) => s.label?.trim() && s.value?.trim()),
      images: form.images,
    };
    try {
      if (editing) await api(`/api/products/${product._id}`, { method: 'PUT', body: payload });
      else await api('/api/products', { method: 'POST', body: payload });
      router.push('/admin/products');
      router.refresh();
    } catch (err) {
      setError(err.message);
      setErrors(err.fields || {});
      setSaving(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  const err = (k) => errors[k] && <p className="field-error">{errors[k]}</p>;
  const noCategories = !catLoading && categories.length === 0;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      {error && <Notice>{error}</Notice>}

      <section className="card-admin space-y-5">
        <h2 className="text-2xl">Basics</h2>
        <div>
          <label htmlFor="name" className="label">
            Product name *
          </label>
          <input id="name" className="input" value={form.name} onChange={(e) => set('name', e.target.value)} maxLength={120} required />
          {err('name')}
        </div>

        <div>
          <label htmlFor="modelNumber" className="label">Model number</label>
          <input id="modelNumber" className="input" value={form.modelNumber} onChange={(e) => set('modelNumber', e.target.value)} maxLength={60} placeholder="e.g. TOK-WC-102" />
          {err('modelNumber')}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="status" className="label">Product status</label>
            <select id="status" className="input" value={form.status} onChange={(e) => set('status', e.target.value)}>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <div>
            <label htmlFor="category" className="label">
              Category *
            </label>
            <select id="category" className="input" value={form.category} onChange={(e) => set('category', e.target.value)} required disabled={catLoading}>
              <option value="">{catLoading ? 'Loading…' : 'Select a category'}</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            {err('category')}
            {noCategories && (
              <p className="mt-1 text-xs text-charcoal-soft">
                No categories yet.{' '}
                <Link href="/admin/categories" className="text-bronze underline">
                  Create one first
                </Link>
                .
              </p>
            )}
          </div>
          <div>
            <label htmlFor="price" className="label">
              Price (leave empty to hide)
            </label>
            <input id="price" type="number" min="0" step="any" inputMode="decimal" className="input" value={form.price} onChange={(e) => set('price', e.target.value)} />
            {err('price')}
          </div>
          <div>
            <label htmlFor="stock" className="label">Stock quantity</label>
            <input id="stock" type="number" min="0" step="1" className="input" value={form.stock} onChange={(e) => set('stock', e.target.value)} />
            {err('stock')}
          </div>
          <div>
            <label htmlFor="cost" className="label">Unit cost (private)</label>
            <input id="cost" type="number" min="0" step="any" className="input" value={form.cost} onChange={(e) => set('cost', e.target.value)} />
            {err('cost')}
          </div>
          <div>
            <label htmlFor="lowStockThreshold" className="label">Low-stock threshold</label>
            <input id="lowStockThreshold" type="number" min="0" step="1" className="input" value={form.lowStockThreshold} onChange={(e) => set('lowStockThreshold', e.target.value)} />
            {err('lowStockThreshold')}
          </div>
        </div>

        <div>
          <label htmlFor="shortDescription" className="label">
            Short description
          </label>
          <input
            id="shortDescription"
            className="input"
            value={form.shortDescription}
            onChange={(e) => set('shortDescription', e.target.value)}
            maxLength={200}
            placeholder="One line shown at the top of the product page"
          />
          {err('shortDescription')}
        </div>

        <div>
          <label htmlFor="description" className="label">
            Full description *
          </label>
          <textarea id="description" rows={7} className="input resize-y" value={form.description} onChange={(e) => set('description', e.target.value)} required />
          {err('description')}
        </div>

        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => set('featured', e.target.checked)}
            className="h-4 w-4 accent-[#A67C52]"
          />
          <span className="text-sm">Feature this product on the homepage</span>
        </label>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" checked={form.available} onChange={(e) => set('available', e.target.checked)} className="h-4 w-4 accent-[#A67C52]" />
            <span className="text-sm">Available</span>
          </label>
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" checked={form.bestseller} onChange={(e) => set('bestseller', e.target.checked)} className="h-4 w-4 accent-[#A67C52]" />
            <span className="text-sm">Best seller</span>
          </label>
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" checked={form.trending} onChange={(e) => set('trending', e.target.checked)} className="h-4 w-4 accent-[#A67C52]" />
            <span className="text-sm">Trending</span>
          </label>
        </div>
      </section>

      <section className="card-admin space-y-4">
        <div>
          <h2 className="text-2xl">Images</h2>
          <p className="mt-1 text-sm text-charcoal-soft">The first image is the cover shown on product cards. Use the star to choose a different cover.</p>
        </div>
        <ImageUploader images={form.images} onChange={(imgs) => set('images', imgs)} max={10} hint="Up to 10 images · JPG, PNG or WebP · large photos are resized automatically" />
        {err('images')}
      </section>

      <section className="card-admin space-y-5">
        <h2 className="text-2xl">Search engine preview</h2>
        <div>
          <label htmlFor="seoTitle" className="label">SEO title</label>
          <input id="seoTitle" className="input" maxLength={120} value={form.seoTitle} onChange={(e) => set('seoTitle', e.target.value)} placeholder="Defaults to product name" />
        </div>
        <div>
          <label htmlFor="seoDescription" className="label">SEO description</label>
          <textarea id="seoDescription" rows={3} className="input resize-y" maxLength={300} value={form.seoDescription} onChange={(e) => set('seoDescription', e.target.value)} placeholder="Defaults to the product description" />
        </div>
      </section>

      <section className="card-admin space-y-5">
        <h2 className="text-2xl">Options</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="colors" className="label">
              Available colours
            </label>
            <input id="colors" className="input" value={form.colors} onChange={(e) => set('colors', e.target.value)} placeholder="Black, Walnut, Gold" />
            <p className="mt-1 text-xs text-charcoal-soft">Separate with commas. Leave empty if not applicable.</p>
          </div>
          <div>
            <label htmlFor="sizes" className="label">
              Available sizes
            </label>
            <input id="sizes" className="input" value={form.sizes} onChange={(e) => set('sizes', e.target.value)} placeholder='12", 16", 24"' />
            <p className="mt-1 text-xs text-charcoal-soft">Separate with commas. Leave empty if not applicable.</p>
          </div>
        </div>
      </section>

      <section className="card-admin space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl">Specifications</h2>
          <button type="button" onClick={() => set('specifications', [...form.specifications, { label: '', value: '' }])} className="btn-outline btn-sm gap-1.5">
            <Plus size={14} /> Add row
          </button>
        </div>
        {form.specifications.length === 0 && <p className="text-sm text-charcoal-soft">e.g. Material · Diameter · Movement · Warranty</p>}
        {form.specifications.map((s, i) => (
          <div key={i} className="grid grid-cols-[1fr_1.5fr_auto] items-center gap-3">
            <input aria-label="Specification name" className="input" placeholder="Material" value={s.label} onChange={(e) => setSpec(i, 'label', e.target.value)} />
            <input aria-label="Specification value" className="input" placeholder="Solid wood" value={s.value} onChange={(e) => setSpec(i, 'value', e.target.value)} />
            <button
              type="button"
              onClick={() => set('specifications', form.specifications.filter((_, idx) => idx !== i))}
              className="p-2 text-charcoal hover:text-red-700"
              aria-label="Remove specification"
            >
              <Trash2 size={17} />
            </button>
          </div>
        ))}
      </section>

      <div className="flex flex-col-reverse gap-3 border-t border-sand bg-ivory px-4 py-4 sm:flex-row sm:justify-end sm:border-0 sm:bg-transparent sm:p-0">
        <Link href="/admin/products" className="btn-outline">
          Cancel
        </Link>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? (
            <>
              <Spinner /> Saving…
            </>
          ) : editing ? (
            'Save changes'
          ) : (
            'Add product'
          )}
        </button>
      </div>
    </form>
  );
}
