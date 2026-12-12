'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { Spinner } from '@/components/ClockLoader';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'name-asc', label: 'Name: A to Z' },
];

/** Filters live in the URL, so the server renders results from the database and links are shareable. */
export default function CollectionFilters({ categories }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [q, setQ] = useState(params.get('q') || '');
  const timer = useRef(null);

  const activeCategory = params.get('category') || '';
  const activeGroup = params.get('group') || '';
  const sort = params.get('sort') || 'newest';

  // keep the input in sync when the URL changes elsewhere (e.g. header search)
  useEffect(() => {
    setQ(params.get('q') || '');
  }, [params]);

  function update(changes) {
    const next = new URLSearchParams(params.toString());
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    next.delete('page');
    startTransition(() => router.push(`${pathname}${next.toString() ? `?${next}` : ''}`, { scroll: false }));
  }

  function onSearch(e) {
    const value = e.target.value;
    setQ(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => update({ q: value.trim() }), 400);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  const pill = (active) =>
    `whitespace-nowrap border px-4 py-2 text-xs uppercase tracking-[0.16em] transition-colors ${
      active ? 'border-charcoal bg-charcoal text-ivory' : 'border-sand bg-white text-charcoal hover:border-bronze hover:text-bronze'
    }`;

  const hasFilters = activeCategory || activeGroup || q;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor="collection-search" className="sr-only">
            Search products
          </label>
          <Search size={17} strokeWidth={1.5} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-bronze" />
          <input
            id="collection-search"
            type="search"
            value={q}
            onChange={onSearch}
            placeholder="Search products…"
            className="input pl-11"
          />
          {isPending && (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-bronze">
              <Spinner />
            </span>
          )}
        </div>
        <div className="sm:w-60">
          <label htmlFor="collection-sort" className="sr-only">
            Sort products
          </label>
          <select id="collection-sort" value={sort} onChange={(e) => update({ sort: e.target.value === 'newest' ? '' : e.target.value })} className="input">
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="-mx-5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
        <div className="flex gap-2 sm:flex-wrap" role="group" aria-label="Filter by category">
          <button type="button" onClick={() => update({ category: '', group: '' })} className={pill(!activeCategory && !activeGroup)}>
            All
          </button>
          <button
            type="button"
            onClick={() => update({ category: '', group: activeGroup === 'clocks' ? '' : 'clocks' })}
            className={pill(activeGroup === 'clocks' && !activeCategory)}
          >
            All Wall Clocks
          </button>
          <button
            type="button"
            onClick={() => update({ category: '', group: activeGroup === 'decor' ? '' : 'decor' })}
            className={pill(activeGroup === 'decor' && !activeCategory)}
          >
            All Wall Decor
          </button>
          {categories.map((c) => (
            <button
              key={c._id}
              type="button"
              onClick={() => update({ category: activeCategory === c.slug ? '' : c.slug, group: '' })}
              className={pill(activeCategory === c.slug)}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={() => {
            setQ('');
            startTransition(() => router.push(pathname, { scroll: false }));
          }}
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-bronze hover:text-bronze-dark"
        >
          <X size={14} /> Clear filters
        </button>
      )}
    </div>
  );
}
