'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import PageHeader, { Notice } from '@/components/admin/PageHeader';
import ImageUploader from '@/components/admin/ImageUploader';
import ClockLoader, { Spinner } from '@/components/ClockLoader';
import { api } from '@/lib/client-api';

const EMPTY = { name: '', group: 'clocks', description: '', order: 0, image: null };

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState(null);
  const [editing, setEditing] = useState(null); // null | 'new' | category
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    try {
      setCategories((await api('/api/categories')).categories);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function startNew() {
    setForm({ ...EMPTY, order: (categories?.length || 0) + 1 });
    setEditing('new');
    setErrors({});
    setFormError('');
  }

  function startEdit(c) {
    setForm({ name: c.name, group: c.group, description: c.description || '', order: c.order ?? 0, image: c.image || null });
    setEditing(c);
    setErrors({});
    setFormError('');
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setFormError('');
    try {
      const body = { ...form, image: form.image || null };
      if (editing === 'new') await api('/api/categories', { method: 'POST', body });
      else await api(`/api/categories/${editing._id}`, { method: 'PUT', body });
      setEditing(null);
      await load();
    } catch (err) {
      setFormError(err.message);
      setErrors(err.fields || {});
    } finally {
      setSaving(false);
    }
  }

  async function remove(c) {
    if (!window.confirm(`Delete the category “${c.name}”?`)) return;
    setBusyId(c._id);
    setError('');
    try {
      await api(`/api/categories/${c._id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  return (
    <>
      <PageHeader title="Categories" description="Categories organise your collection. “Wall Clocks” categories appear under Wall Clocks in the menu, “Wall Decor” ones under Wall Decor.">
        <button type="button" onClick={startNew} className="btn-primary btn-sm gap-2">
          <Plus size={15} /> Add category
        </button>
      </PageHeader>

      {error && <div className="mb-5"><Notice>{error}</Notice></div>}

      {editing && (
        <form onSubmit={save} noValidate className="card-admin mb-8 space-y-5">
          <h2 className="text-2xl">{editing === 'new' ? 'New category' : `Edit ${editing.name}`}</h2>
          {formError && <Notice>{formError}</Notice>}
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="cat-name" className="label">
                Name *
              </label>
              <input id="cat-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              {errors.name && <p className="field-error">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="cat-group" className="label">
                Menu group *
              </label>
              <select id="cat-group" className="input" value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value })}>
                <option value="clocks">Wall Clocks</option>
                <option value="decor">Wall Decor</option>
              </select>
              {errors.group && <p className="field-error">{errors.group}</p>}
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label htmlFor="cat-desc" className="label">
                Description
              </label>
              <input id="cat-desc" className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={300} />
              {errors.description && <p className="field-error">{errors.description}</p>}
            </div>
            <div>
              <label htmlFor="cat-order" className="label">
                Display order
              </label>
              <input id="cat-order" type="number" min="0" className="input" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} />
              {errors.order && <p className="field-error">{errors.order}</p>}
            </div>
          </div>
          <div>
            <p className="label">Cover image (shown on the homepage)</p>
            <ImageUploader single images={form.image ? [form.image] : []} onChange={(imgs) => setForm({ ...form, image: imgs[0] || null })} hint="A portrait or square photo works best." />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setEditing(null)} className="btn-outline btn-sm">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary btn-sm">
              {saving ? (
                <>
                  <Spinner /> Saving…
                </>
              ) : (
                'Save category'
              )}
            </button>
          </div>
        </form>
      )}

      <div className="card-admin !p-0">
        {!categories ? (
          <div className="flex justify-center py-20">
            <ClockLoader />
          </div>
        ) : categories.length === 0 ? (
          <p className="px-6 py-14 text-center text-charcoal-soft">No categories yet. Add your first one to start adding products.</p>
        ) : (
          <ul className="divide-y divide-sand">
            {categories.map((c) => (
              <li key={c._id} className="flex items-center gap-4 p-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden bg-cream">
                  {c.image?.url && <Image src={c.image.url} alt="" fill sizes="64px" className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{c.name}</p>
                  <p className="text-xs text-charcoal-soft">
                    {c.group === 'clocks' ? 'Wall Clocks' : 'Wall Decor'} · {c.productCount} product{c.productCount === 1 ? '' : 's'} · order {c.order}
                  </p>
                </div>
                <button type="button" onClick={() => startEdit(c)} className="p-2 hover:text-bronze" aria-label={`Edit ${c.name}`}>
                  <Pencil size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => remove(c)}
                  disabled={busyId === c._id}
                  className="p-2 hover:text-red-700 disabled:opacity-50"
                  aria-label={`Delete ${c.name}`}
                >
                  {busyId === c._id ? <Spinner /> : <Trash2 size={17} />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
